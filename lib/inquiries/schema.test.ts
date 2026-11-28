import { describe, expect, it } from 'vitest';
import { validateInquiry } from './schema';

describe('validateInquiry', () => {
  it('accepts a multi-subject admissions enquiry', () => {
    const result = validateInquiry({
      name: 'Sara Ahmed',
      email: 'sara@example.com',
      phone: '+923001234567',
      topic: 'admissions',
      qualification: 'o-level',
      subject: 'Mathematics',
      session: 'mj-2027',
      message: '',
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.message).toContain('O Level');
    expect(result.value.message).toContain('Mathematics');
    expect(result.value.message).toContain('May/June 2027');
  });

  it('requires a free-text subject when Other subject is chosen', () => {
    const result = validateInquiry({
      name: 'Sara Ahmed',
      email: 'sara@example.com',
      phone: '+923001234567',
      topic: 'admissions',
      qualification: 'igcse',
      subject: 'Other subject',
      subjectOther: '',
      session: 'on-2027',
      message: '',
    });
    expect(result.ok).toBe(false);
  });

  it('still requires a longer message for the contact form path', () => {
    const result = validateInquiry({
      name: 'Sara Ahmed',
      email: 'sara@example.com',
      phone: '',
      topic: 'general',
      message: 'Too short',
    });
    expect(result.ok).toBe(false);
  });
});
