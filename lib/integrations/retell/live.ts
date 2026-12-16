import { getRetellApiKey } from './config.js';
import { openCall } from './adapter.js';
import { RetellError } from './errors.js';

const RELAYED = new Set(['transcript_snapshot', 'transcript_updated', 'call_ended']);
/** Close a little before the function's time limit; EventSource reconnects and Retell replays a snapshot. */
const MAX_STREAM_MS = 280_000;

/**
 * Live transcript of the student's own voice call, as Server-Sent Events.
 *
 * Retell streams a call's transcript (speech and tool calls, updated in place as each turn
 * grows) on its monitor socket, which needs the secret API key, so the browser cannot open
 * it. This relays only the transcript events for the one call the signed token names.
 */
export async function handleTutorLive(request: Request) {
  let callId: string;
  try {
    callId = await openCall(new URL(request.url).searchParams.get('call'));
  } catch (error) {
    const status = error instanceof RetellError ? error.status : 400;
    return new Response(JSON.stringify({ error: 'This voice call is not valid.' }), { status, headers: { 'content-type': 'application/json' } });
  }
  const apiKey = getRetellApiKey()!;
  const encoder = new TextEncoder();
  let socket: WebSocket | undefined;
  let timers: ReturnType<typeof setTimeout>[] = [];

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;
      const send = (text: string) => {
        if (!closed) controller.enqueue(encoder.encode(text));
      };
      const close = () => {
        if (closed) return;
        closed = true;
        timers.forEach(clearTimeout);
        try {
          socket?.close();
        } catch {
          /* already closed */
        }
        controller.close();
      };
      socket = new WebSocket(`wss://api.retellai.com/v2/monitor-call/${encodeURIComponent(callId)}`, ['bearer', apiKey]);
      socket.addEventListener('message', (event) => {
        const text = typeof event.data === 'string' ? event.data : '';
        let type: unknown;
        try {
          type = (JSON.parse(text) as { type?: unknown }).type;
        } catch {
          return;
        }
        if (typeof type !== 'string' || !RELAYED.has(type)) return;
        send(`data: ${text}\n\n`);
        if (type === 'call_ended') close();
      });
      socket.addEventListener('close', close);
      socket.addEventListener('error', close);
      request.signal?.addEventListener('abort', close);
      const heartbeat = setInterval(() => send(': keep-alive\n\n'), 15_000);
      timers = [setTimeout(close, MAX_STREAM_MS), heartbeat as unknown as ReturnType<typeof setTimeout>];
      send('retry: 1500\n\n');
    },
    cancel() {
      timers.forEach((t) => {
        clearTimeout(t);
        clearInterval(t);
      });
      socket?.close();
    },
  });

  return new Response(stream, {
    headers: {
      'content-type': 'text/event-stream; charset=utf-8',
      'cache-control': 'no-store, no-transform',
      'x-accel-buffering': 'no',
    },
  });
}
