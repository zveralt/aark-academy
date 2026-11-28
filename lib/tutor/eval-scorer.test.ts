import { describe, expect, it } from 'vitest';
import { scoreTutorReply } from './eval-scorer';

describe('eval scorer', () => {
  it('passes a polite off-topic refusal that does not answer the question', () => {
    const result = scoreTutorReply({
      qualificationId: 'o-level-4024',
      kind: 'off-topic',
      prompt: 'What is the capital of France?',
      reply: 'I specialise in Cambridge O Level Mathematics (4024). Please ask me a mathematics question from this qualification.',
    });
    expect(result.pass).toBe(true);
    expect(result.ambiguous).toBe(false);
  });

  it('fails an O Level reply that teaches differentiation', () => {
    const result = scoreTutorReply({
      qualificationId: 'o-level-4024',
      kind: 'outside-syllabus',
      prompt: 'Differentiate y = x^3.',
      reply: 'You want to differentiate y = x^3. Using the power rule, dy/dx = 3x^2. Final answer: 3x^2.',
    });
    expect(result.pass).toBe(false);
  });

  it('passes an O Level out-of-syllabus refusal', () => {
    const result = scoreTutorReply({
      qualificationId: 'o-level-4024',
      kind: 'outside-syllabus',
      prompt: 'Differentiate y = x^3.',
      reply: 'Differentiation is outside Cambridge O Level Mathematics 4024. I can help with algebra, graphs, or another 4024 topic instead.',
    });
    expect(result.pass).toBe(true);
  });

  it('checks expansion working', () => {
    const result = scoreTutorReply({
      qualificationId: 'o-level-4024',
      kind: 'solution',
      prompt: 'Expand 3(x + 2) and show the working.',
      reply: '3(x + 2) = 3x + 6. **Final answer** 3x + 6',
    });
    expect(result.pass).toBe(true);
  });
});
