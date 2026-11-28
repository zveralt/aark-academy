import { beforeEach, describe, expect, it } from 'vitest';
import { openChat, requireSelection, reviewStudentText, sealChat } from './adapter';

describe('tutor session helpers', () => {
  beforeEach(() => {
    process.env.RETELL_API_KEY = 'test-retell-secret-key-phase10';
  });

  it('rejects invalid qualification or topic selections', () => {
    expect(() => requireSelection('missing', 'algebra')).toThrow(/qualifications/i);
    expect(() => requireSelection('o-level-4024', 'differentiation')).toThrow(/topic/i);
    expect(requireSelection('o-level-4024', 'algebra').topic.id).toBe('algebra');
  });

  it('validates student message length and control characters', () => {
    expect(reviewStudentText('  Hello tutor  ')).toBe('Hello tutor');
    expect(() => reviewStudentText('')).toThrow(/Enter a message/i);
    expect(() => reviewStudentText('a'.repeat(2001))).toThrow(/2000/i);
  });

  it('seals and verifies chat sessions with HMAC', async () => {
    const token = await sealChat({
      chatId: 'chat_test_1',
      qualificationId: 'o-level-4024',
      topicId: 'algebra',
    });
    const opened = await openChat(token);
    expect(opened).toEqual({
      chatId: 'chat_test_1',
      qualificationId: 'o-level-4024',
      topicId: 'algebra',
    });
  });

  it('rejects tampered session tokens', async () => {
    const token = await sealChat({
      chatId: 'chat_test_2',
      qualificationId: 'igcse-0580',
      topicId: 'number',
    });
    await expect(openChat(token.slice(0, -2) + 'ab')).rejects.toThrow(/not valid/i);
  });
});
