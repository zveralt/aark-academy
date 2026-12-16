import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { ThinkingIndicator } from '@/components/tutor/ThinkingIndicator';
import { TutorMessage } from '@/components/tutor/TutorMessage';
import { tutorRequest, type Qualification } from '@/lib/tutorClient';
import { finaliseTurns, liveToTurns, mergeTranscript, upsertLive, visualFromToolCall, type LiveItem, type VoiceTurn } from '@/lib/voiceTranscript';

type ChatMessage = {
  id: string;
  role: 'tutor' | 'student';
  content: string;
  /** Spoken in a voice call (live transcript). */
  voice?: boolean;
  /** The tutor is still saying this turn: blinking caret. */
  live?: boolean;
};
type VoicePhase = 'idle' | 'connecting' | 'listening' | 'speaking' | 'disconnected' | 'error';
type Visual = { id: string; afterTurn: number; content: string };

/** A reply that has not arrived after this long is treated as failed (with a Retry button). */
const REPLY_TIMEOUT_MS = 20_000;
const newId = () => crypto.randomUUID();

/** Voice turns plus the diagrams the agent pushed, in the order they happened. */
function callMessages(turns: VoiceTurn[], visuals: Visual[]): ChatMessage[] {
  const out: ChatMessage[] = [];
  const pushVisuals = (at: number) =>
    visuals.filter((v) => v.afterTurn === at).forEach((v) => out.push({ id: v.id, role: 'tutor', content: v.content, voice: true }));
  pushVisuals(0);
  turns.forEach((turn, i) => {
    out.push({ id: turn.id, role: turn.role, content: turn.content, voice: true, live: !turn.final && turn.role === 'tutor' });
    pushVisuals(i + 1);
  });
  return out;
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
  const [starting, setStarting] = useState(false);
  /** A text reply is on its way: the thinking bubble shows. */
  const [waiting, setWaiting] = useState(false);
  /** The last text reply failed or timed out: friendly message plus Retry. */
  const [failed, setFailed] = useState<{ content: string; reason: string } | null>(null);
  const [error, setError] = useState('');
  const [voice, setVoice] = useState<VoicePhase>('idle');
  const [showJump, setShowJump] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const stickToLatest = useRef(true);
  const voiceClient = useRef<{ stopCall: () => void } | null>(null);
  const sessionRef = useRef<string | null>(null);
  /** Live call: where its messages start in the thread, its turns and pushed diagrams. */
  const call = useRef<{
    start: number;
    token: string;
    turns: VoiceTurn[];
    visuals: Visual[];
    seenTools: Set<string>;
    /** Utterances from the live monitor stream, by id (empty if the stream never connected). */
    live: Map<string, LiveItem>;
    stream?: EventSource;
  } | null>(null);
  const liveSeq = useRef(0);
  const quietSince = useRef(0);
  /** Transcript of the last voice call, sent as context when the student carries on by text. */
  const recap = useRef('');

  const qualification = qualifications.find((item) => item.id === qualificationId);
  const topic = qualification?.topics.find((item) => item.id === topicId);
  const inCall = voice === 'connecting' || voice === 'listening' || voice === 'speaking';
  const canContinueByText = !session && Boolean(recap.current) && Boolean(qualification?.chat && topic) && !inCall;
  const canWrite = Boolean(session) || canContinueByText;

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

  useEffect(
    () => () => {
      call.current?.stream?.close();
      voiceClient.current?.stopCall();
    },
    []
  );

  const scrollToLatest = useCallback((behavior: ScrollBehavior = 'smooth') => {
    const thread = threadRef.current;
    if (!thread) return;
    stickToLatest.current = true;
    setShowJump(false);
    thread.scrollTo({ top: thread.scrollHeight, behavior });
  }, []);

  useEffect(() => {
    if (stickToLatest.current) scrollToLatest(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
    else setShowJump(true);
  }, [messages, waiting, failed, scrollToLatest]);

  function chooseQualification(id: string) {
    if (session) return;
    setQualificationId(id);
    setTopicId('');
    setError('');
  }

  async function openSession(keepThread: boolean) {
    const data = await tutorRequest({ action: 'start', qualificationId, topicId });
    if (!data?.session) throw new Error('The tutor did not start a session.');
    setSession(data.session);
    setSessionLabel(`${data.qualification ?? qualification?.shortName} · ${data.topic ?? topic?.name}`);
    if (!keepThread) setMessages([]);
    return data.session;
  }

  async function startSession() {
    setError('');
    setStarting(true);
    try {
      await openSession(Boolean(recap.current));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The tutor session could not be started.');
    } finally {
      setStarting(false);
    }
  }

  /** Ask the tutor; the student's bubble is already in the thread. */
  async function ask(content: string) {
    setFailed(null);
    setError('');
    setWaiting(true);
    stickToLatest.current = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REPLY_TIMEOUT_MS);
    try {
      const firstAfterCall = !session && Boolean(recap.current);
      const current = session ?? (await openSession(true));
      const data = await tutorRequest(
        { action: 'message', session: current, content, ...(firstAfterCall ? { recap: recap.current } : {}) },
        'POST',
        controller.signal
      );
      const replies = data?.messages ?? [];
      if (replies.length === 0) throw new Error('The tutor returned an empty response.');
      setMessages((list) => [...list, ...replies.map((reply) => ({ id: newId(), role: reply.role, content: reply.content }))]);
    } catch (reason) {
      const timedOut = controller.signal.aborted;
      setFailed({
        content,
        reason: timedOut
          ? 'The tutor is taking longer than usual to answer.'
          : reason instanceof Error && reason.message !== 'Failed to fetch'
            ? reason.message
            : 'The tutor could not be reached.',
      });
    } finally {
      window.clearTimeout(timer);
      setWaiting(false);
    }
  }

  function sendMessage(event: FormEvent) {
    event.preventDefault();
    if (!canWrite || waiting) return;
    const content = draft.trim();
    if (!content) return;
    setMessages((list) => [...list, { id: newId(), role: 'student', content }]);
    setDraft('');
    void ask(content);
  }

  async function endSession() {
    const current = session;
    setSession(null);
    setMessages([]);
    setSessionLabel('');
    setError('');
    setFailed(null);
    recap.current = '';
    if (!current) return;
    try {
      await tutorRequest({ action: 'end', session: current });
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The session could not be closed.');
    }
  }

  /** Show the call's turns and pushed diagrams in the thread, after the messages before it. */
  function renderCall(live: NonNullable<typeof call.current>) {
    const shown = callMessages(live.turns, live.visuals);
    setMessages((list) => [...list.slice(0, live.start), ...shown]);
  }

  /** Fold a transcript (whole call or a recent window) plus any tool calls into the thread. */
  function applyTranscript(
    live: NonNullable<typeof call.current>,
    transcript: unknown,
    tools: { id: string; name: unknown; arguments: unknown }[] = []
  ) {
    live.turns = mergeTranscript(live.turns, transcript, newId);
    for (const tool of tools) {
      if (live.seenTools.has(tool.id)) continue;
      const content = visualFromToolCall(tool.name, tool.arguments);
      live.seenTools.add(tool.id);
      if (content) live.visuals.push({ id: newId(), afterTurn: live.turns.length, content });
    }
    renderCall(live);
  }

  /**
   * Live transcript: our server relays Retell's monitor stream for this call (speech and the
   * tutor's diagram tool calls, each updated in place as the turn grows).
   */
  function openLiveTranscript(live: NonNullable<typeof call.current>) {
    const stream = new EventSource(`/api/tutor-live?call=${encodeURIComponent(live.token)}`);
    live.stream = stream;
    stream.onmessage = (event) => {
      if (call.current !== live) return;
      let data: { type?: string; transcripts?: unknown; transcript?: unknown } = {};
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      upsertLive(live.live, data.transcripts ?? data.transcript, () => liveSeq.current++);
      if (!live.live.size) return;
      const shown = liveToTurns(live.live, data.type === 'call_ended');
      live.turns = shown.turns;
      live.visuals = shown.visuals;
      renderCall(live);
    };
  }

  /** After the call: Retell's call record has the finished transcript (also the fallback if the live stream failed). */
  async function readFinishedTranscript(live: NonNullable<typeof call.current>) {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      await new Promise((resolve) => window.setTimeout(resolve, 1500));
      try {
        const data = await tutorRequest({ action: 'voice-transcript', call: live.token });
        if (!data?.ended && attempt < 3) continue;
        if (!live.live.size) applyTranscript(live, data?.transcript, data?.tools);
        return;
      } catch {
        /* try again */
      }
    }
  }

  async function finishCall() {
    const live = call.current;
    if (!live) return;
    call.current = null;
    live.stream?.close();
    await readFinishedTranscript(live);
    live.turns = finaliseTurns(live.turns);
    renderCall(live);
    recap.current = live.turns.map((turn) => `${turn.role === 'tutor' ? 'Tutor' : 'Student'}: ${turn.content}`).join('\n');
  }

  async function startVoice() {
    setError('');
    setVoice('connecting');
    try {
      const data = await tutorRequest({ action: 'voice', qualificationId, topicId });
      if (!data?.accessToken || !data.callId || !data.callToken) throw new Error('The voice session did not start.');
      const token = data.callToken;
      const { RetellWebClient } = await import('retell-client-js-sdk');
      const client = new RetellWebClient();
      voiceClient.current = client;
      setMessages((list) => {
        call.current = { start: list.length, token, turns: [], visuals: [], seenTools: new Set(), live: new Map() };
        return list;
      });
      if (!sessionLabel) setSessionLabel(`${qualification?.shortName} · ${topic?.name} · voice`);
      stickToLatest.current = true;
      client.on('error', () => {
        setVoice('error');
        void finishCall();
      });
      client.on('call_ended', () => {
        setVoice('disconnected');
        void finishCall();
      });
      client.on('call_started', () => {
        setVoice('listening');
        if (call.current) openLiveTranscript(call.current);
      });
      client.on('agent_start_talking', () => setVoice('speaking'));
      client.on('agent_stop_talking', () => setVoice('listening'));
      // If Retell does send transcript updates on this transport, use them too (no waiting for a poll).
      client.on('update', (update: { transcript?: unknown }) => {
        if (call.current && !call.current.live.size) applyTranscript(call.current, update.transcript);
      });
      // Speaking / Listening from the tutor's actual audio level, so the label matches what you hear.
      client.on('audio', (samples: Float32Array) => {
        let sum = 0;
        for (let i = 0; i < samples.length; i += 4) sum += samples[i]! * samples[i]!;
        const loud = Math.sqrt(sum / Math.ceil(samples.length / 4)) > 0.012;
        const now = performance.now();
        if (loud) quietSince.current = 0;
        else if (!quietSince.current) quietSince.current = now;
        const speaking = loud || now - quietSince.current < 450;
        setVoice((phase) => (phase === 'listening' || phase === 'speaking' ? (speaking ? 'speaking' : 'listening') : phase));
      });
      await client.startCall({
        accessToken: data.accessToken,
        callId: data.callId,
        transport: data.transport,
        iceServers: data.iceServers,
        emitRawAudioSamples: true,
      });
    } catch (reason) {
      void finishCall();
      setVoice('error');
      setError(reason instanceof Error ? reason.message : 'The voice session could not start.');
    }
  }

  function stopVoice() {
    voiceClient.current?.stopCall();
    voiceClient.current = null;
    setVoice('disconnected');
    void finishCall();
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

          <p className="label-caps mt-8 text-charcoal-600 dark:text-charcoal-400">Qualification</p>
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
                <span className="mt-1 block text-[0.8125rem] text-charcoal-600 dark:text-charcoal-400">Syllabus {item.syllabusCode}</span>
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
          {topic && <p className="mt-3 caption text-charcoal-600 dark:text-charcoal-400">{topic.summary}</p>}

          <dl className="mt-6 ">
            <div className="flex items-center justify-between py-3 ">
              <dt className="label-caps text-charcoal-600 dark:text-charcoal-400">Text</dt>
              <dd className="text-[0.875rem] font-medium">{session ? 'In session' : qualification?.chat ? 'Ready' : 'Not configured'}</dd>
            </div>
            <div className="flex items-center justify-between py-3 ">
              <dt className="label-caps text-charcoal-600 dark:text-charcoal-400">Voice</dt>
              <dd className="text-[0.875rem] font-medium">{qualification?.voice ? voiceLabel : 'Not configured'}</dd>
            </div>
          </dl>

          <div className="mt-6 flex flex-col gap-3">
            {!session ? (
              <button type="button" onClick={startSession} disabled={!ready || !qualification?.chat || !topic || starting} className="h-12 rounded-full bg-crimson-600 px-6 text-[0.875rem] font-medium text-white disabled:opacity-50">
                {starting ? 'Starting…' : 'Start text session'}
              </button>
            ) : (
              <button type="button" onClick={endSession} className="h-12 rounded-full border border-charcoal-900/15 px-6 text-[0.875rem] font-medium dark:border-white/15">
                End text session
              </button>
            )}
            {qualification?.voice && !inCall && (
              <button type="button" onClick={startVoice} disabled={!topic} className="h-12 rounded-full border border-charcoal-900/15 px-6 text-[0.875rem] font-medium disabled:opacity-50 dark:border-white/15">
                Start voice
              </button>
            )}
            {inCall && (
              <button type="button" onClick={stopVoice} className="h-12 rounded-full border border-crimson/40 px-6 text-[0.875rem] font-medium text-crimson">
                End voice
              </button>
            )}
          </div>
          {session && <p className="mt-4 caption text-charcoal-500">End the text session before changing syllabus or topic.</p>}
        </aside>
        <section className="flex min-h-[32rem] flex-col rounded-[1.5rem] border border-charcoal-900/10 bg-white dark:border-white/10 dark:bg-charcoal-800/50 lg:col-span-8 lg:max-h-[calc(100vh-8rem)] lg:min-h-[36rem]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-charcoal-900/10 px-5 py-4 dark:border-white/10 sm:px-8">
            <div className="min-w-0">
              <p className="label-caps text-charcoal-600 dark:text-charcoal-400">This session</p>
              <p className="mt-1 font-display text-lg font-semibold text-charcoal-900 dark:text-white">
                {sessionLabel || 'No session yet'}
              </p>
            </div>
            {inCall && (
              <div className="tutor-in flex items-center gap-2">
                <span
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-charcoal-900/10 bg-offwhite px-3.5 text-[0.8125rem] font-semibold text-charcoal-800 dark:border-white/10 dark:bg-charcoal-900 dark:text-white"
                  role="status"
                  aria-live="polite"
                >
                  <span className={`tutor-call-dot ${voice === 'speaking' ? 'is-speaking' : voice === 'listening' ? 'is-listening' : ''}`} aria-hidden>
                    <i /><i /><i />
                  </span>
                  {voice === 'speaking' ? 'Speaking…' : voice === 'listening' ? 'Listening…' : 'Connecting…'}
                </span>
                <button
                  type="button"
                  onClick={stopVoice}
                  className="h-9 rounded-full bg-crimson-600 px-4 text-[0.8125rem] font-semibold text-white transition-colors duration-300 hover:bg-crimson-700"
                >
                  End call
                </button>
              </div>
            )}
          </div>
          <div className="relative flex min-h-0 flex-1 flex-col">
            <div
              ref={threadRef}
              onScroll={() => {
                const thread = threadRef.current;
                if (!thread) return;
                const nearBottom = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 96;
                stickToLatest.current = nearBottom;
                if (nearBottom) setShowJump(false);
              }}
              className="max-h-[70vh] min-h-[24rem] flex-1 space-y-5 overflow-y-auto px-4 py-6 sm:px-8 lg:max-h-none"
              aria-live="polite"
            >
              {messages.length === 0 && !waiting && (
                <p className="max-w-md text-[0.9375rem] leading-relaxed text-charcoal-500 dark:text-charcoal-300">
                  {inCall
                    ? 'The call is starting. What you and the tutor say appears here as you speak.'
                    : session
                      ? 'The session is open on this syllabus and topic. The first reply comes from the tutor, not from a saved sample.'
                      : 'Select a qualification and a topic, then start a text session or a voice call. Each course uses its own tutor.'}
                </p>
              )}
              {messages.map((message) => (
                <div key={message.id} className={`tutor-in flex min-w-0 ${message.role === 'student' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`min-w-0 max-w-[42rem] rounded-2xl px-4 py-3 sm:px-5 ${
                    message.role === 'student'
                      ? 'max-w-[36rem] whitespace-pre-wrap break-words rounded-br-md bg-crimson-600 text-[0.9375rem] leading-7 text-white'
                      : 'w-full rounded-bl-md border border-charcoal-900/10 bg-offwhite dark:border-white/10 dark:bg-charcoal-900'
                  }`}>
                    {message.voice && (
                      <span className={`mb-1 block text-[0.6875rem] font-semibold uppercase tracking-[0.14em] ${message.role === 'student' ? 'text-white/70' : 'text-charcoal-500 dark:text-charcoal-400'}`}>
                        {message.role === 'student' ? 'You said' : 'Tutor said'}
                      </span>
                    )}
                    {message.role === 'student' ? message.content : <TutorMessage content={message.content} live={message.live} />}
                  </div>
                </div>
              ))}
              {waiting && (
                <div className="tutor-in flex justify-start">
                  <div className="rounded-2xl rounded-bl-md border border-charcoal-900/10 bg-offwhite px-4 py-3.5 dark:border-white/10 dark:bg-charcoal-900 sm:px-5">
                    <ThinkingIndicator />
                  </div>
                </div>
              )}
              {failed && !waiting && (
                <div className="tutor-in flex justify-start">
                  <div className="max-w-[36rem] rounded-2xl rounded-bl-md border border-crimson/25 bg-crimson/[0.04] px-4 py-3.5 dark:bg-crimson/10 sm:px-5" role="alert">
                    <p className="text-[0.9375rem] leading-relaxed text-charcoal-800 dark:text-charcoal-100">
                      {failed.reason} Your question is saved, so you can try again.
                    </p>
                    <button
                      type="button"
                      onClick={() => void ask(failed.content)}
                      className="mt-3 h-9 rounded-full bg-crimson-600 px-4 text-[0.8125rem] font-semibold text-white transition-colors duration-300 hover:bg-crimson-700"
                    >
                      Retry
                    </button>
                  </div>
                </div>
              )}
            </div>
            {showJump && (
              <button
                type="button"
                onClick={() => scrollToLatest()}
                className="tutor-jump absolute bottom-3 left-1/2 inline-flex h-9 -translate-x-1/2 items-center gap-1.5 rounded-full bg-charcoal-900 px-4 text-[0.8125rem] font-semibold text-white shadow-lg dark:bg-white dark:text-charcoal-900"
              >
                Jump to latest
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M12 5v14m-6-6 6 6 6-6" /></svg>
              </button>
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
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                disabled={!canWrite}
                rows={2}
                placeholder={
                  session ? 'Ask a question' : canContinueByText ? 'Carry on from the call by text' : 'Start a session to write'
                }
                className="min-h-14 flex-1 resize-none rounded-2xl border border-charcoal-900/10 bg-offwhite px-4 py-3 text-[0.9375rem] text-charcoal-900 outline-none focus:border-crimson disabled:opacity-60 dark:border-white/10 dark:bg-charcoal-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={!canWrite || waiting || !draft.trim()}
                aria-label={waiting ? 'Waiting for the tutor' : 'Send'}
                className="h-12 shrink-0 rounded-full bg-crimson-600 px-5 text-[0.875rem] font-medium text-white transition-opacity duration-300 disabled:opacity-50"
              >
                {waiting ? 'Waiting…' : 'Send'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
