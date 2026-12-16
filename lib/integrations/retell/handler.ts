import { allowRequest, clientKey, json } from '../../http/guard';
import { RetellError } from './errors';
import { retellStatus } from './config';
import { completeChat, endChat, reviewRecap, reviewStudentText, startChat, startVoice, voiceTranscript } from './adapter';

async function readBody(request: Request) {
  if (request.method === 'GET') return {};
  try {
    const body = await request.json();
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  } catch {
    throw new RetellError('The request could not be read.', 400);
  }
}

export async function handleTutor(request: Request) {
  if (request.method !== 'GET' && request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);

  try {
    const body = await readBody(request);
    const action = request.method === 'GET' ? 'status' : body.action;
    // Live transcript polling (about every 1.5s during a call) has its own, larger budget.
    const transcriptPoll = action === 'voice-transcript';
    const key = `tutor${transcriptPoll ? '-transcript' : ''}:${clientKey(request)}`;
    if (!allowRequest(key, request.method === 'GET' ? 60 : transcriptPoll ? 90 : 20, 60_000)) {
      return json({ error: 'Too many tutor requests. Wait a moment and try again.' }, 429);
    }
    if (transcriptPoll) return json(await voiceTranscript(body.call), 200);

    if (action === 'status') return json(retellStatus(), 200);
    if (action === 'start') return json(await startChat(body.qualificationId, body.topicId), 201);
    if (action === 'message') {
      if (typeof body.session !== 'string') throw new RetellError('Start a tutoring session first.', 400);
      const replies = await completeChat(body.session, reviewStudentText(body.content), reviewRecap(body.recap));
      return json({ messages: replies }, 200);
    }
    if (action === 'end') {
      if (typeof body.session !== 'string') throw new RetellError('There is no tutoring session to end.', 400);
      await endChat(body.session);
      return json({ ok: true }, 200);
    }
    if (action === 'voice') return json(await startVoice(body.qualificationId, body.topicId), 201);
    return json({ error: 'Unknown tutor action.' }, 400);
  } catch (error) {
    if (error instanceof RetellError) return json({ error: error.message }, error.status);
    return json({ error: 'The tutor request failed.' }, 500);
  }
}
