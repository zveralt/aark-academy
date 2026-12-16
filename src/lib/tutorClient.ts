import type { StartCallConfig } from 'retell-client-js-sdk';

/** Shared client for /api/tutor (used by the AI Tutor page and the homepage demo). */
export type Topic = { id: string; name: string; summary: string };
export type Qualification = {
  id: string;
  name: string;
  shortName: string;
  syllabusCode: string;
  chat: boolean;
  voice: boolean;
  knowledgeBase: boolean;
  topics: Topic[];
};

export async function tutorRequest(body?: Record<string, unknown>, method: 'GET' | 'POST' = 'POST', signal?: AbortSignal) {
  const response = await fetch('/api/tutor', {
    method,
    signal,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = (await response.json().catch(() => null)) as {
    error?: string;
    configured?: boolean;
    qualifications?: Qualification[];
    session?: string;
    qualification?: string;
    topic?: string;
    messages?: { role: 'tutor' | 'student'; content: string }[];
    callId?: string;
    callToken?: string;
    ended?: boolean;
    transcript?: { role: 'agent' | 'user'; content: string }[];
    tools?: { id: string; name: string; arguments: string }[];
    accessToken?: string;
    transport?: 'gateway' | 'livekit';
    iceServers?: StartCallConfig['iceServers'];
  } | null;
  if (!response.ok) throw new Error(data?.error || 'The tutor request failed.');
  return data;
}
