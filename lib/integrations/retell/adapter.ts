import { agentsFor, getRetellApiKey } from './config.js';
import { retellRequest } from './client.js';
import { RetellError } from './errors.js';
import type { TutorMessage, VoiceConnection } from './types.js';
import { getQualification, getTopic, type QualificationId, type TutorQualification, type TutorTopic } from '../../tutor/syllabus.js';

function sameHex(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

function bytesToHex(bytes: ArrayBuffer) {
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hmac(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value));
  return bytesToHex(signature);
}

type SealedChat = { chatId: string; qualificationId: QualificationId; topicId: string };

function encodePayload(value: SealedChat) {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function decodePayload(value: string): SealedChat | null {
  try {
    const base64 = value.replaceAll('-', '+').replaceAll('_', '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<SealedChat>;
    if (!parsed.chatId || !parsed.qualificationId || !parsed.topicId) return null;
    if (!getQualification(parsed.qualificationId) || !getTopic(parsed.qualificationId, parsed.topicId)) return null;
    return parsed as SealedChat;
  } catch {
    return null;
  }
}

export async function sealChat(chat: SealedChat) {
  const apiKey = getRetellApiKey();
  if (!apiKey) throw new RetellError('Retell is not configured.', 503);
  const payload = encodePayload(chat);
  return `${payload}.${await hmac(payload, apiKey)}`;
}

export async function openChat(token: string) {
  const apiKey = getRetellApiKey();
  if (!apiKey) throw new RetellError('Retell is not configured.', 503);
  const dot = token.lastIndexOf('.');
  if (dot < 8) throw new RetellError('This tutoring session is not valid.', 403);
  const payload = token.slice(0, dot);
  const signature = token.slice(dot + 1);
  const expected = await hmac(payload, apiKey);
  if (!sameHex(signature, expected)) {
    throw new RetellError('This tutoring session is not valid.', 403);
  }
  const chat = decodePayload(payload);
  if (!chat) throw new RetellError('This tutoring session is not valid.', 403);
  return chat;
}

export function reviewStudentText(value: unknown) {
  if (typeof value !== 'string') throw new RetellError('Enter a message.', 400);
  const text = [...value]
    .filter((char) => {
      const code = char.charCodeAt(0);
      return code === 9 || code === 10 || code === 13 || (code > 31 && code !== 127);
    })
    .join('')
    .trim();
  if (text.length < 1) throw new RetellError('Enter a message.', 400);
  if (text.length > 2000) throw new RetellError('Messages are limited to 2000 characters.', 400);
  return text;
}

/** Optional recap of a voice call the text session continues from (last ~4000 characters). */
export function reviewRecap(value: unknown) {
  if (value === undefined || value === null || value === '') return undefined;
  if (typeof value !== 'string') throw new RetellError('The call recap could not be read.', 400);
  const text = [...value]
    .filter((char) => {
      const code = char.charCodeAt(0);
      return code === 10 || (code > 31 && code !== 127);
    })
    .join('')
    .trim();
  return text ? text.slice(-4000) : undefined;
}

export function requireSelection(qualificationId: unknown, topicId: unknown) {
  if (typeof qualificationId !== 'string' || !getQualification(qualificationId)) {
    throw new RetellError('Choose one of the listed mathematics qualifications.', 400);
  }
  const topic = typeof topicId === 'string' ? getTopic(qualificationId, topicId) : undefined;
  if (!topic) throw new RetellError('Choose a topic from the selected qualification.', 400);
  return { qualification: getQualification(qualificationId)!, topic };
}

function sessionContext(qualification: TutorQualification, topic: TutorTopic) {
  return [
    `[Continue this conversation. Do not restart or repeat a welcome.`,
    `Qualification: ${qualification.name} (${qualification.syllabusCode}). Topic: ${topic.name}. ${qualification.distinction}`,
    qualification.syllabusBoundary,
    `If the student message is not mathematics, do not answer the factual question. Say you only help with this qualification's mathematics and ask for a mathematics question.`,
    `A different mathematics topic inside this same qualification is allowed.]`,
  ].join(' ');
}

function dynamicVariables(qualification: TutorQualification, topic: TutorTopic) {
  return {
    qualification_name: qualification.name,
    syllabus_code: qualification.syllabusCode,
    collection: qualification.collection,
    topic_name: topic.name,
    topic_id: topic.id,
    syllabus_boundary: qualification.syllabusBoundary.slice(0, 1800),
    teaching_brief: sessionContext(qualification, topic).slice(0, 1800),
  };
}

export async function startChat(qualificationId: unknown, topicId: unknown) {
  const { qualification, topic } = requireSelection(qualificationId, topicId);
  const apiKey = getRetellApiKey();
  const agents = agentsFor(qualification.id);
  if (!apiKey) throw new RetellError('Retell is not configured.', 503);
  if (!agents.chatAgentId) throw new RetellError(`The ${qualification.shortName} chat agent is not configured.`, 503);
  const data = (await retellRequest('/create-chat', {
    method: 'POST',
    body: JSON.stringify({
      agent_id: agents.chatAgentId,
      metadata: {
        qualificationId: qualification.id,
        syllabusCode: qualification.syllabusCode,
        collection: qualification.collection,
        topicId: topic.id,
      },
      retell_llm_dynamic_variables: dynamicVariables(qualification, topic),
    }),
  })) as { chat_id?: unknown } | null;
  if (!data || typeof data.chat_id !== 'string' || !data.chat_id) {
    throw new RetellError('Retell did not start a chat session.', 502);
  }
  return {
    session: await sealChat({ chatId: data.chat_id, qualificationId: qualification.id, topicId: topic.id }),
    qualification: qualification.shortName,
    topic: topic.name,
  };
}

export async function completeChat(token: string, content: string, recap?: string): Promise<TutorMessage[]> {
  const chat = await openChat(token);
  const qualification = getQualification(chat.qualificationId)!;
  const topic = getTopic(chat.qualificationId, chat.topicId)!;
  const data = (await retellRequest('/create-chat-completion', {
    method: 'POST',
    body: JSON.stringify({
      chat_id: chat.chatId,
      content: [
        sessionContext(qualification, topic),
        recap
          ? `[The student just had a voice call with you on this topic. Transcript of that call (for context only, do not repeat it):\n${recap}]`
          : '',
        `Student message:\n${content}`,
      ]
        .filter(Boolean)
        .join('\n\n'),
    }),
  })) as { messages?: unknown } | null;
  if (!data || !Array.isArray(data.messages)) {
    throw new RetellError('Retell did not return a tutor response.', 502);
  }
  const replies = data.messages.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const message = item as { role?: unknown; content?: unknown };
    if (message.role !== 'agent' || typeof message.content !== 'string') return [];
    const text = message.content.trim();
    return text ? [{ role: 'tutor' as const, content: text }] : [];
  });
  if (replies.length === 0) throw new RetellError('The tutor returned an empty response.', 502);
  return replies;
}

export async function endChat(token: string) {
  const chat = await openChat(token);
  await retellRequest(`/end-chat/${encodeURIComponent(chat.chatId)}`, { method: 'PATCH' });
}

function iceServers(value: unknown): VoiceConnection['iceServers'] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== 'object') return [];
    const record = item as { urls?: unknown; username?: unknown; credential?: unknown };
    const urls = record.urls;
    const validUrls =
      typeof urls === 'string' || (Array.isArray(urls) && urls.every((url) => typeof url === 'string'));
    if (!validUrls) return [];
    return [
      {
        urls: urls as string | string[],
        ...(typeof record.username === 'string' ? { username: record.username } : {}),
        ...(typeof record.credential === 'string' ? { credential: record.credential } : {}),
      },
    ];
  });
}

/** Signed call id: the browser can read the transcript of the call it started, and no other. */
async function sealCall(callId: string) {
  const apiKey = getRetellApiKey();
  if (!apiKey) throw new RetellError('Retell is not configured.', 503);
  return `${callId}.${await hmac(`call:${callId}`, apiKey)}`;
}

export async function openCall(token: unknown) {
  const apiKey = getRetellApiKey();
  if (!apiKey) throw new RetellError('Retell is not configured.', 503);
  if (typeof token !== 'string') throw new RetellError('There is no voice call to read.', 400);
  const dot = token.lastIndexOf('.');
  const callId = token.slice(0, dot);
  if (dot < 8 || !/^call_[a-zA-Z0-9]+$/.test(callId) || !sameHex(token.slice(dot + 1), await hmac(`call:${callId}`, apiKey))) {
    throw new RetellError('This voice call is not valid.', 403);
  }
  return callId;
}

export type CallTranscript = {
  ended: boolean;
  transcript: { role: 'agent' | 'user'; content: string }[];
  tools: { id: string; name: string; arguments: string }[];
};

/** The live (or finished) transcript of the student's own call, plus diagram tool calls. */
export async function voiceTranscript(token: unknown): Promise<CallTranscript> {
  const callId = await openCall(token);
  const data = (await retellRequest(`/v2/get-call/${encodeURIComponent(callId)}`, { method: 'GET' })) as {
    call_status?: unknown;
    transcript_object?: unknown;
    transcript_with_tool_calls?: unknown;
  } | null;
  const items = (value: unknown) => (Array.isArray(value) ? (value as Record<string, unknown>[]) : []);
  const transcript = items(data?.transcript_object).flatMap((u) =>
    (u.role === 'agent' || u.role === 'user') && typeof u.content === 'string' && u.content.trim()
      ? [{ role: u.role as 'agent' | 'user', content: u.content }]
      : []
  );
  const tools = items(data?.transcript_with_tool_calls).flatMap((u) =>
    u.role === 'tool_call_invocation' && typeof u.tool_call_id === 'string' && typeof u.name === 'string'
      ? [{ id: u.tool_call_id, name: u.name, arguments: typeof u.arguments === 'string' ? u.arguments : '{}' }]
      : []
  );
  return { ended: data?.call_status === 'ended' || data?.call_status === 'error', transcript, tools };
}

export async function startVoice(qualificationId: unknown, topicId: unknown): Promise<VoiceConnection> {
  const { qualification, topic } = requireSelection(qualificationId, topicId);
  const agents = agentsFor(qualification.id);
  if (!getRetellApiKey()) throw new RetellError('Retell is not configured.', 503);
  if (!agents.voiceAgentId) throw new RetellError(`The ${qualification.shortName} voice agent is not configured.`, 503);
  const data = (await retellRequest('/v3/create-web-call', {
    method: 'POST',
    body: JSON.stringify({
      agent_id: agents.voiceAgentId,
      metadata: {
        qualificationId: qualification.id,
        syllabusCode: qualification.syllabusCode,
        collection: qualification.collection,
        topicId: topic.id,
      },
      retell_llm_dynamic_variables: dynamicVariables(qualification, topic),
    }),
  })) as {
    call_id?: unknown;
    access_token?: unknown;
    transport?: unknown;
    ice_servers?: unknown;
    expires_at?: unknown;
  } | null;
  if (!data || typeof data.call_id !== 'string' || typeof data.access_token !== 'string') {
    throw new RetellError('Retell did not start a voice session.', 502);
  }
  const transport = data.transport === 'gateway' || data.transport === 'livekit' ? data.transport : undefined;
  return {
    callId: data.call_id,
    callToken: await sealCall(data.call_id),
    accessToken: data.access_token,
    transport,
    iceServers: iceServers(data.ice_servers),
    expiresAt: typeof data.expires_at === 'number' ? data.expires_at : null,
  };
}
