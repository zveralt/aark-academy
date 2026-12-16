/**
 * Live voice transcript → chat turns.
 *
 * Retell's web-call `update` event carries a transcript that may be the whole call or only
 * the latest few utterances, and the newest utterance keeps growing (and can be revised by
 * speech recognition) until its turn ends. `mergeTranscript` folds each update into the full
 * list of turns we have kept so far, keeping ids stable so React does not remount bubbles.
 */
export type VoiceTurn = { id: string; role: 'tutor' | 'student'; content: string; final: boolean };
export type RawUtterance = { role?: unknown; content?: unknown };

const ROLE: Record<string, VoiceTurn['role']> = { agent: 'tutor', user: 'student' };

const squash = (text: string) => text.replace(/\s+/g, ' ').trim();
function compatible(kept: string, incoming: string) {
  const a = squash(kept);
  const b = squash(incoming);
  return a === b || b.startsWith(a) || a.startsWith(b);
}

/** Agent and user utterances only, in order, with text. */
export function speechOnly(transcript: unknown): { role: VoiceTurn['role']; content: string }[] {
  if (!Array.isArray(transcript)) return [];
  return transcript.flatMap((item: RawUtterance) => {
    const role = typeof item?.role === 'string' ? ROLE[item.role] : undefined;
    const content = typeof item?.content === 'string' ? item.content : '';
    return role && content.trim() ? [{ role, content }] : [];
  });
}

export function mergeTranscript(turns: VoiceTurn[], transcript: unknown, newId: () => string): VoiceTurn[] {
  const window = speechOnly(transcript);
  if (window.length === 0) return turns;

  // Where does the window start inside what we already have? Every overlapping turn must have
  // the same speaker, and all but the last overlapping one must agree on the text.
  let anchor = turns.length;
  for (let start = Math.max(0, turns.length - window.length); start <= turns.length; start += 1) {
    const overlap = Math.min(window.length, turns.length - start);
    let ok = true;
    for (let j = 0; j < overlap && ok; j += 1) {
      const kept = turns[start + j]!;
      if (kept.role !== window[j]!.role) ok = false;
      else if (j < overlap - 1 && !compatible(kept.content, window[j]!.content)) ok = false;
    }
    if (ok) {
      anchor = start;
      break;
    }
  }

  const head = turns.slice(0, anchor).map((turn) => (turn.final ? turn : { ...turn, final: true }));
  const tail = window.map((utterance, j) => ({
    id: turns[anchor + j]?.id ?? newId(),
    role: utterance.role,
    content: utterance.content,
    final: j < window.length - 1,
  }));
  return [...head, ...tail];
}

/** The call ended: every turn is final. */
export const finaliseTurns = (turns: VoiceTurn[]) =>
  turns.map((turn) => (turn.final ? turn : { ...turn, final: true }));

/**
 * Diagrams and worked steps the voice agent pushes with its `show_diagram` / `show_working`
 * tools (they arrive as tool-call invocations in the update event). Returns Markdown the chat
 * renders like any tutor message: Mermaid and SVG as fenced blocks, LaTeX as display maths.
 */
export function visualFromToolCall(name: unknown, rawArguments: unknown): string | null {
  if (name !== 'show_diagram' && name !== 'show_working') return null;
  let args: Record<string, unknown> = {};
  try {
    args = typeof rawArguments === 'string' ? JSON.parse(rawArguments) : (rawArguments as Record<string, unknown>) ?? {};
  } catch {
    return null;
  }
  const text = (key: string) => (typeof args[key] === 'string' ? (args[key] as string).trim() : '');
  const parts: string[] = [];
  if (text('title')) parts.push(`**${text('title')}**`);
  if (name === 'show_working') {
    const steps = Array.isArray(args.steps) ? args.steps.filter((s): s is string => typeof s === 'string' && !!s.trim()) : [];
    if (steps.length) parts.push(steps.map((step, i) => `${i + 1}. ${step.trim()}`).join('\n'));
    if (text('answer')) parts.push(`**Answer:** ${text('answer')}`);
  } else {
    if (text('mermaid')) parts.push('```mermaid\n' + text('mermaid') + '\n```');
    if (text('svg')) parts.push('```svg\n' + text('svg') + '\n```');
  }
  if (text('latex')) parts.push(`$$\n${text('latex')}\n$$`);
  return parts.length > (text('title') ? 1 : 0) ? parts.join('\n\n') : null;
}

/** One utterance from Retell's live monitor stream (speech or tool call), updated in place by id. */
export type LiveItem = {
  id: string;
  role?: unknown;
  content?: unknown;
  name?: unknown;
  arguments?: unknown;
  time_sec?: unknown;
  seq: number;
};

/** Upsert monitor-stream utterances by id, keeping first-seen order for ties. */
export function upsertLive(store: Map<string, LiveItem>, incoming: unknown, nextSeq: () => number) {
  if (!Array.isArray(incoming)) return;
  for (const raw of incoming as Record<string, unknown>[]) {
    if (!raw || typeof raw.id !== 'string') continue;
    const seq = store.get(raw.id)?.seq ?? nextSeq();
    store.set(raw.id, { ...(raw as Omit<LiveItem, 'seq'>), id: raw.id, seq });
  }
}

/** The live store as chat turns (stable ids) plus the diagrams pushed between them. */
export function liveToTurns(store: Map<string, LiveItem>, ended: boolean) {
  const items = [...store.values()].sort(
    (a, b) => (Number(a.time_sec) || 0) - (Number(b.time_sec) || 0) || a.seq - b.seq
  );
  const turns: VoiceTurn[] = [];
  const visuals: { id: string; afterTurn: number; content: string }[] = [];
  for (const item of items) {
    const role = typeof item.role === 'string' ? ROLE[item.role] : undefined;
    if (role && typeof item.content === 'string' && item.content.trim()) {
      turns.push({ id: item.id, role, content: item.content, final: true });
    } else if (item.role === 'tool_call_invocation') {
      const content = visualFromToolCall(item.name, item.arguments);
      if (content) visuals.push({ id: item.id, afterTurn: turns.length, content });
    }
  }
  if (!ended && turns.length) turns[turns.length - 1] = { ...turns[turns.length - 1]!, final: false };
  return { turns, visuals };
}
