import { afterEach, describe, expect, it } from 'vitest';
import { agentsFor, hasRetellApiKey } from './config';

const original = { ...process.env };

afterEach(() => {
  for (const key of Object.keys(process.env)) {
    if (!(key in original)) delete process.env[key];
  }
  Object.assign(process.env, original);
});

describe('retell config mapping', () => {
  it('detects missing api key', () => {
    delete process.env.RETELL_API_KEY;
    expect(hasRetellApiKey()).toBe(false);
  });

  it('maps agent ids per qualification without mixing them', () => {
    process.env.RETELL_API_KEY = 'key';
    process.env.RETELL_CHAT_AGENT_ID_O_LEVEL_4024 = 'chat-o';
    process.env.RETELL_VOICE_AGENT_ID_O_LEVEL_4024 = 'voice-o';
    process.env.RETELL_KB_O_LEVEL_4024 = 'kb-o';
    process.env.RETELL_CHAT_AGENT_ID_IGCSE_0580 = 'chat-i';
    process.env.RETELL_VOICE_AGENT_ID_IGCSE_0580 = 'voice-i';
    process.env.RETELL_KB_IGCSE_0580 = 'kb-i';

    expect(agentsFor('o-level-4024')).toEqual({
      id: 'o-level-4024',
      chatAgentId: 'chat-o',
      voiceAgentId: 'voice-o',
      knowledgeBaseConfigured: true,
    });
    expect(agentsFor('igcse-0580').chatAgentId).toBe('chat-i');
    expect(agentsFor('igcse-0580').chatAgentId).not.toBe(agentsFor('o-level-4024').chatAgentId);
  });
});
