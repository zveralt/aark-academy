import { describe, expect, it } from 'vitest';
import { finaliseTurns, mergeTranscript, visualFromToolCall, type VoiceTurn } from './voiceTranscript';

let n = 0;
const id = () => `t${++n}`;
const agent = (content: string) => ({ role: 'agent', content });
const user = (content: string) => ({ role: 'user', content });
const view = (turns: VoiceTurn[]) => turns.map((t) => `${t.role[0]}${t.final ? '' : '…'}:${t.content}`);

describe('mergeTranscript', () => {
  it('grows the live turn in place and finalises it when the next speaker starts', () => {
    let turns: VoiceTurn[] = [];
    turns = mergeTranscript(turns, [agent('Hello')], id);
    const firstId = turns[0]!.id;
    turns = mergeTranscript(turns, [agent('Hello, what topic')], id);
    expect(view(turns)).toEqual(['t…:Hello, what topic']);
    expect(turns[0]!.id).toBe(firstId);
    turns = mergeTranscript(turns, [agent('Hello, what topic?'), user('Fractions')], id);
    expect(view(turns)).toEqual(['t:Hello, what topic?', 's…:Fractions']);
  });

  it('keeps earlier turns when Retell sends only the latest few utterances', () => {
    let turns: VoiceTurn[] = [];
    turns = mergeTranscript(turns, [agent('A1'), user('U1'), agent('A2'), user('U2')], id);
    turns = mergeTranscript(turns, [agent('A2'), user('U2'), agent('A3 so far')], id);
    turns = mergeTranscript(turns, [user('U2'), agent('A3 so far and more'), user('U3')], id);
    expect(view(turns)).toEqual(['t:A1', 's:U1', 't:A2', 's:U2', 't:A3 so far and more', 's…:U3']);
  });

  it('accepts a speech-recognition revision of the live turn', () => {
    let turns = mergeTranscript([], [agent('Hi'), user('half a pie')], id);
    turns = mergeTranscript(turns, [agent('Hi'), user('half a pi')], id);
    expect(view(turns)).toEqual(['t:Hi', 's…:half a pi']);
  });

  it('ignores tool calls, empty text and unknown roles', () => {
    const turns = mergeTranscript([], [agent(''), { role: 'tool_call_invocation', name: 'x' }, user('Yes')], id);
    expect(view(turns)).toEqual(['s…:Yes']);
  });

  it('finalises everything when the call ends', () => {
    const turns = finaliseTurns(mergeTranscript([], [agent('Bye')], id));
    expect(turns.every((t) => t.final)).toBe(true);
  });
});

describe('visualFromToolCall', () => {
  it('turns show_diagram into a fenced Mermaid block', () => {
    expect(visualFromToolCall('show_diagram', JSON.stringify({ title: 'Plan', mermaid: 'flowchart LR\nA-->B' }))).toBe(
      '**Plan**\n\n```mermaid\nflowchart LR\nA-->B\n```'
    );
  });

  it('turns show_working into numbered steps with maths', () => {
    expect(visualFromToolCall('show_working', { steps: ['$2x = 6$', '$x = 3$'], answer: '$x=3$' })).toBe(
      '1. $2x = 6$\n2. $x = 3$\n\n**Answer:** $x=3$'
    );
  });

  it('ignores other tools, bad JSON and empty payloads', () => {
    expect(visualFromToolCall('end_call', '{}')).toBeNull();
    expect(visualFromToolCall('show_diagram', '{oops')).toBeNull();
    expect(visualFromToolCall('show_diagram', JSON.stringify({ title: 'Only a title' }))).toBeNull();
  });
});

describe('live monitor stream', () => {
  it('updates utterances in place by id, orders by time, and places diagrams between turns', async () => {
    const { upsertLive, liveToTurns } = await import('./voiceTranscript');
    const store = new Map();
    let seq = 0;
    const next = () => seq++;
    upsertLive(store, [{ id: 'a', role: 'agent', content: 'Hello', time_sec: 0 }], next);
    upsertLive(store, [{ id: 'u', role: 'user', content: 'Solve 3x+5=20', time_sec: 3 }], next);
    upsertLive(store, [{ id: 'a2', role: 'agent', content: 'First subtract', time_sec: 6 }, { id: 't', role: 'tool_call_invocation', name: 'show_working', arguments: '{"steps":["$3x=15$","$x=5$"]}', time_sec: 6.5 }], next);
    upsertLive(store, [{ id: 'a2', role: 'agent', content: 'First subtract 5 from both sides', time_sec: 6 }], next);
    const live = liveToTurns(store, false);
    expect(live.turns.map((t) => `${t.id}${t.final ? '' : '…'}:${t.content}`)).toEqual([
      'a:Hello',
      'u:Solve 3x+5=20',
      'a2…:First subtract 5 from both sides',
    ]);
    expect(live.visuals).toEqual([{ id: 't', afterTurn: 3, content: '1. $3x=15$\n2. $x=5$' }]);
    expect(liveToTurns(store, true).turns.every((t) => t.final)).toBe(true);
  });
});
