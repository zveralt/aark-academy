import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { StartCallConfig } from 'retell-client-js-sdk';
import { TutorMessage } from '@/components/tutor/TutorMessage';

type Topic = { id: string; name: string; summary: string };
type Qualification = {
  id: string;
  name: string;
  shortName: string;
  syllabusCode: string;
  chat: boolean;
  voice: boolean;
  knowledgeBase: boolean;
  topics: Topic[];
};
type ChatMessage = { id: string; role: 'tutor' | 'student'; content: string };
type VoicePhase = 'idle' | 'connecting' | 'listening' | 'speaking' | 'disconnected' | 'error';

async function tutorRequest(body?: Record<string, unknown>, method: 'GET' | 'POST' = 'POST') {
  const response = await fetch('/api/tutor', {
    method,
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
    accessToken?: string;
    transport?: 'gateway' | 'livekit';
    iceServers?: StartCallConfig['iceServers'];
  } | null;
  if (!response.ok) throw new Error(data?.error || 'The tutor request failed.');
  return data;
}

export function AiTutorPage() {
  const [qualifications, setQualifications] = useState<Qualification[]>([]);
  const [ready, setReady] = useState(false);
  const [qualificationId, setQualificationId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [session, setSession] = useState<string | null>(null);
  const [sessionLabel, setSessionLabel] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [thinking, setThinking] = useState(false);
  const [error, setError] = useState('');
  const [voice, setVoice] = useState<VoicePhase>('idle');
  const threadRef = useRef<HTMLDivElement>(null);
  const stickToLatest = useRef(true);
  const voiceClient = useRef<{ stopCall: () => void } | null>(null);
  const sessionRef = useRef<string | null>(null);

  const qualification = qualifications.find((item) => item.id === qualificationId);
  const topic = qualification?.topics.find((item) => item.id === topicId);

  useEffect(() => {
    document.title = 'AI Tutor — Aark Academy';
    tutorRequest(undefined, 'GET')
      .then((data) => {
        setQualifications(data?.qualifications ?? []);
        setReady(true);
      })
      .catch(() => {
        setError('The tutor status could not be loaded.');
        setReady(true);
      });
  }, []);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    const endOnLeave = () => {
      const current = sessionRef.current;
      if (!current) return;
      navigator.sendBeacon(
        '/api/tutor',
        new Blob([JSON.stringify({ action: 'end', session: current })], { type: 'application/json' })
      );
    };
    window.addEventListener('pagehide', endOnLeave);
    return () => window.removeEventListener('pagehide', endOnLeave);
  }, []);

  useEffect(() => {
    const thread = threadRef.current;
    if (!thread || !stickToLatest.current) return;
    thread.scrollTo({ top: thread.scrollHeight, behavior: 'smooth' });
  }, [messages, thinking]);

  function chooseQualification(id: string) {
    if (session) return;
    setQualificationId(id);
    setTopicId('');
    setError('');
  }

  async function startSession() {
    setError('');
    setThinking(true);
    try {
      const data = await tutorRequest({ action: 'start', qualificationId, topicId });
      if (!data?.session) throw new Error('The tutor did not start a session.');
      setSession(data.session);
      setSessionLabel(`${data.qualification ?? qualification?.shortName} · ${data.topic ?? topic?.name}`);
      setMessages([]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The tutor session could not be started.');
    } finally {
      setThinking(false);
    }
  }

  async function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!session || thinking) return;
    const content = draft.trim();
    if (!content) return;
    setMessages((current) => [...current, { id: crypto.randomUUID(), role: 'student', content }]);
    setDraft('');
    setError('');
    setThinking(true);
    try {
      const data = await tutorRequest({ action: 'message', session, content });
      const replies = data?.messages ?? [];
      if (replies.length === 0) throw new Error('The tutor returned an empty response.');
      setMessages((current) => [
        ...current,
        ...replies.map((reply) => ({ id: crypto.randomUUID(), role: reply.role, content: reply.content })),
      ]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The message could not be sent.');
    } finally {
      setThinking(false);
    }
  }

  async function endSession() {
    const current = session;
    setSession(null);
    setMessages([]);
    setSessionLabel('');
    setError('');
    if (!current) return;
    try {
      await tutorRequest({ action: 'end', session: current });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The session could not be closed.');
    }
  }

  async function startVoice() {
    setError('');
    setVoice('connecting');
    try {
      const data = await tutorRequest({ action: 'voice', qualificationId, topicId });
      if (!data?.accessToken || !data.callId) throw new Error('The voice session did not start.');
      const { RetellWebClient } = await import('retell-client-js-sdk');
      const client = new RetellWebClient();
      voiceClient.current = client;
      client.on('error', () => setVoice('error'));
      client.on('call_ended', () => setVoice('disconnected'));
      client.on('call_started', () => setVoice('listening'));
      client.on('agent_start_talking', () => setVoice('speaking'));
      client.on('agent_stop_talking', () => setVoice('listening'));
      await client.startCall({
        accessToken: data.accessToken,
        callId: data.callId,
        transport: data.transport,
        iceServers: data.iceServers,
      });
    } catch (reason) {
      setVoice('error');
      setError(reason instanceof Error ? reason.message : 'The voice session could not start.');
    }
  }

  function stopVoice() {
    voiceClient.current?.stopCall();
    voiceClient.current = null;
    setVoice('disconnected');
  }

  const voiceLabel = {
    idle: 'Not started',
    connecting: 'Connecting',
    listening: 'Listening',
    speaking: 'Speaking',
    disconnected: 'Disconnected',
    error: 'Connection failed',
  }[voice];

  return (
    <div className="container-x pb-16 pt-32 sm:pt-36 lg:pb-24 lg:pt-40">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        <aside className="lg:col-span-4">
          <span className="eyebrow">Mathematics tutor</span>
          <h1 className="mt-6 font-display text-4xl font-semibold tracking-[-0.04em] text-charcoal-900 dark:text-white sm:text-5xl">
            One syllabus <span className="accent-serif text-crimson">at a time.</span>
          </h1>
          <p className="lede mt-5">
            Choose the Cambridge mathematics course, then a topic. Text and voice each use that course’s own tutor.
          </p>

          <p className="label-caps mt-8 text-charcoal-400">Qualification</p>
          <div className="mt-3 grid gap-2">
            {qualifications.map((item) => (
              <button
                key={item.id}
                type="button"
                disabled={Boolean(session)}
                onClick={() => chooseQualification(item.id)}
                className={`rounded-2xl border px-4 py-3 text-left transition-colors disabled:opacity-60 ${
                  qualificationId === item.id
                    ? 'border-crimson bg-crimson/5 text-charcoal-900 dark:text-white'
                    : 'border-charcoal-900/10 text-charcoal-700 hover:border-charcoal-900/30 dark:border-white/10 dark:text-charcoal-200'
                }`}
              >
                <span className="block font-display text-lg font-semibold tracking-[-0.02em]">{item.shortName}</span>
                <span className="mt-1 block text-[0.8125rem] text-charcoal-500 dark:text-charcoal-400">Syllabus {item.syllabusCode}</span>
              </button>
            ))}
          </div>

          <div className="mt-6">
            <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white" htmlFor="tutor-topic">
              Topic
            </label>
            <span className="relative mt-2 block">
              <select
                id="tutor-topic"
                value={topicId}
                disabled={!qualification || Boolean(session)}
                onChange={(event) => setTopicId(event.target.value)}
                className="h-12 w-full appearance-none rounded-xl border border-charcoal-900/15 bg-white pl-4 pr-11 text-[0.9375rem] leading-none outline-none focus:border-crimson disabled:opacity-60 dark:border-white/15 dark:bg-charcoal-900 dark:text-white"
              >
                <option value="">Choose a topic</option>
                {qualification?.topics.map((item) => (
                  <option key={item.id} value={item.id}>{item.name}</option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-0 flex w-11 items-center justify-center text-charcoal-400 dark:text-white/55" aria-hidden>
                <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </span>
          </div>
          {topic && <p className="mt-3 caption text-charcoal-500 dark:text-charcoal-400">{topic.summary}</p>}

          <dl className="mt-6 border-t border-charcoal-900/10 dark:border-white/10">
            <div className="flex items-center justify-between border-b border-charcoal-900/10 py-3 dark:border-white/10">
              <dt className="label-caps text-charcoal-400">Text</dt>
              <dd className="text-[0.875rem] font-medium">{session ? 'In session' : qualification?.chat ? 'Ready' : 'Not configured'}</dd>
            </div>
            <div className="flex items-center justify-between border-b border-charcoal-900/10 py-3 dark:border-white/10">
              <dt className="label-caps text-charcoal-400">Voice</dt>
              <dd className="text-[0.875rem] font-medium">{qualification?.voice ? voiceLabel : 'Not configured'}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-3">
            {!session ? (
              <button type="button" onClick={startSession} disabled={!ready || !qualification?.chat || !topic || thinking} className="h-12 rounded-full bg-crimson px-6 text-[0.875rem] font-medium text-white disabled:opacity-50">
                {thinking ? 'Starting…' : 'Start text session'}
              </button>
            ) : (
              <button type="button" onClick={endSession} className="h-12 rounded-full border border-charcoal-900/15 px-6 text-[0.875rem] font-medium dark:border-white/15">
                End text session
              </button>
            )}
            {qualification?.voice && voice !== 'connecting' && voice !== 'listening' && voice !== 'speaking' && (
              <button type="button" onClick={startVoice} disabled={!topic} className="h-12 rounded-full border border-charcoal-900/15 px-6 text-[0.875rem] font-medium disabled:opacity-50 dark:border-white/15">
                Start voice
              </button>
            )}
            {(voice === 'connecting' || voice === 'listening' || voice === 'speaking') && (
              <button type="button" onClick={stopVoice} className="h-12 rounded-full border border-crimson/40 px-6 text-[0.875rem] font-medium text-crimson">
                End voice
              </button>
            )}
          </div>
          {session && <p className="mt-4 caption text-charcoal-500">End the text session before changing syllabus or topic.</p>}
        </aside>

        <section className="flex min-h-[32rem] flex-col rounded-[1.5rem] border border-charcoal-900/10 bg-white dark:border-white/10 dark:bg-charcoal-800/50 lg:col-span-8">
          <div className="border-b border-charcoal-900/10 px-5 py-4 dark:border-white/10 sm:px-8">
            <p className="label-caps text-charcoal-400">This session</p>
            <p className="mt-1 font-display text-lg font-semibold text-charcoal-900 dark:text-white">
              {sessionLabel || 'No session yet'}
            </p>
          </div>
          <div
            ref={threadRef}
            onScroll={() => {
              const thread = threadRef.current;
              if (!thread) return;
              stickToLatest.current = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 96;
            }}
            className="flex-1 space-y-5 overflow-y-auto px-4 py-6 sm:px-8"
            aria-live="polite"
          >
            {messages.length === 0 && (
              <p className="max-w-md text-[0.9375rem] leading-relaxed text-charcoal-500 dark:text-charcoal-300">
                {session
                  ? 'The session is open on this syllabus and topic. The first reply comes from the tutor, not from a saved sample.'
                  : 'Select a qualification and a topic, then start. Each course uses its own tutor.'}
              </p>
            )}
            {messages.map((message) => (
              <div key={message.id} className={`flex min-w-0 ${message.role === 'student' ? 'justify-end' : 'justify-start'}`}>
                <div className={`min-w-0 max-w-[42rem] rounded-2xl px-4 py-3 sm:px-5 ${
                  message.role === 'student'
                    ? 'max-w-[36rem] whitespace-pre-wrap break-words rounded-br-md bg-charcoal-900 text-[0.9375rem] leading-7 text-white dark:bg-white dark:text-charcoal-900'
                    : 'w-full rounded-bl-md border border-charcoal-900/10 bg-offwhite dark:border-white/10 dark:bg-charcoal-900'
                }`}>
                  {message.role === 'student' ? message.content : <TutorMessage content={message.content} />}
                </div>
              </div>
            ))}
            {thinking && session && (
              <p className="text-[0.8125rem] tracking-wide text-charcoal-400">Thinking</p>
            )}
          </div>
          {error && <p className="px-5 pb-2 text-[0.875rem] text-crimson sm:px-8" role="alert">{error}</p>}
          <form onSubmit={sendMessage} className="border-t border-charcoal-900/10 p-4 dark:border-white/10 sm:p-5">
            <label className="sr-only" htmlFor="tutor-message">Message</label>
            <div className="flex items-end gap-3">
              <textarea
                id="tutor-message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                disabled={!session || thinking}
                rows={2}
                placeholder={session ? 'Ask a question' : 'Start a session to write'}
                className="min-h-14 flex-1 resize-none rounded-2xl border border-charcoal-900/10 bg-offwhite px-4 py-3 text-[0.9375rem] text-charcoal-900 outline-none focus:border-crimson disabled:opacity-60 dark:border-white/10 dark:bg-charcoal-900 dark:text-white"
              />
              <button type="submit" disabled={!session || thinking || !draft.trim()} className="h-12 shrink-0 rounded-full bg-crimson px-5 text-[0.875rem] font-medium text-white disabled:opacity-50">
                Send
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
