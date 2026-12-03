export const inquiryTopics = ['admissions', 'programs', 'portal', 'general'] as const;

export type InquiryTopic = (typeof inquiryTopics)[number];

export const admissionLevels = [
  { id: 'o-level', label: 'O Level' },
  { id: 'igcse', label: 'IGCSE' },
  { id: 'a-level', label: 'AS & A Level' },
] as const;

/** @deprecated Use admissionLevels — kept for older maths-only form values during transition. */
export const admissionQualifications = [
  { id: 'o-level', label: 'O Level' },
  { id: 'igcse', label: 'IGCSE' },
  { id: 'a-level', label: 'AS & A Level' },
] as const;

export const admissionSessions = [
  { id: 'mj-2027', label: 'May/June 2027' },
  { id: 'on-2027', label: 'October/November 2027' },
  { id: 'undecided', label: 'Not decided yet' },
] as const;

export type AdmissionLevelId = (typeof admissionLevels)[number]['id'];
export type AdmissionQualificationId = AdmissionLevelId;
export type AdmissionSessionId = (typeof admissionSessions)[number]['id'];

export type InquiryInput = {
  name: string;
  email: string;
  phone: string;
  topic: InquiryTopic;
  program: string;
  message: string;
  qualification: string;
  session: string;
  subject: string;
  subjectOther: string;
  /** Where the enquiry came from: the contact/enquiry forms, or the homepage signup. */
  source: InquirySource;
  /** Learn360 username, set when the enquiry comes with a new account. */
  lmsUsername: string;
};

export const inquirySources = ['website_form', 'website_signup'] as const;
export type InquirySource = (typeof inquirySources)[number];

export type InquiryResult = { ok: true; value: InquiryInput } | { ok: false; error: string };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const admissionLevelIds = new Set(admissionLevels.map((item) => item.id));
const admissionSessionIds = new Set(admissionSessions.map((item) => item.id));
const legacyQualificationMap: Record<string, AdmissionLevelId> = {
  'o-level-4024': 'o-level',
  'igcse-0580': 'igcse',
  'a-level-9709': 'a-level',
};

function clean(value: unknown, max: number) {
  if (typeof value !== 'string') return '';
  const printable = [...value].filter((char) => {
    const code = char.charCodeAt(0);
    return code > 31 && code !== 127;
  }).join('');
  return printable.trim().slice(0, max);
}

function normalizeLevel(value: string): AdmissionLevelId | '' {
  if (admissionLevelIds.has(value as AdmissionLevelId)) return value as AdmissionLevelId;
  return legacyQualificationMap[value] || '';
}

function labelForLevel(id: string) {
  return admissionLevels.find((item) => item.id === id)?.label || id;
}

function labelForSession(id: string) {
  return admissionSessions.find((item) => item.id === id)?.label || id;
}

export function isAdmissionQualificationId(value: string): value is AdmissionQualificationId {
  return Boolean(normalizeLevel(value));
}

export function validateInquiry(body: unknown): InquiryResult {
  if (!body || typeof body !== 'object') return { ok: false, error: 'Enter the inquiry details.' };
  const input = body as Record<string, unknown>;
  const name = clean(input.name, 80);
  const email = clean(input.email, 120).toLowerCase();
  const phone = clean(input.phone, 30);
  const topic = clean(input.topic, 20);
  const program = clean(input.program, 80);
  let message = clean(input.message, 2000);
  const qualificationRaw = clean(input.qualification, 40);
  const qualification = normalizeLevel(qualificationRaw);
  const session = clean(input.session, 40);
  let subject = clean(input.subject, 80);
  const subjectOther = clean(input.subjectOther, 80);
  const sourceRaw = clean(input.source, 30);
  const source: InquirySource = (inquirySources as readonly string[]).includes(sourceRaw) ? (sourceRaw as InquirySource) : 'website_form';
  const lmsUsername = clean(input.lmsUsername, 80);

  if (name.length < 2) return { ok: false, error: 'Enter the student’s full name.' };
  if (!emailPattern.test(email)) return { ok: false, error: 'Enter a valid email address.' };
  if (!inquiryTopics.includes(topic as InquiryTopic)) {
    return { ok: false, error: 'Choose what the inquiry is about.' };
  }

  if (phone && !/^[0-9+().\-\s]{7,30}$/.test(phone)) {
    return { ok: false, error: 'Enter a valid phone number, or leave it blank.' };
  }

  // Structured admissions modal: level + session are required together.
  if (qualificationRaw || session || subject || subjectOther) {
    if (!phone) return { ok: false, error: 'Enter a valid WhatsApp or contact number.' };
    if (!qualification) return { ok: false, error: 'Choose a qualification level.' };
    if (!session || !admissionSessionIds.has(session as AdmissionSessionId)) {
      return { ok: false, error: 'Choose a preferred examination session.' };
    }
    if (!subject) return { ok: false, error: 'Choose a subject of interest.' };
    if (subject.toLowerCase() === 'other' || subject.toLowerCase() === 'other subject') {
      if (subjectOther.length < 2) return { ok: false, error: 'Please specify the other subject.' };
      subject = subjectOther;
    }
    if (!message) {
      message = [
        'Admissions enquiry from the website.',
        `Qualification level: ${labelForLevel(qualification)}.`,
        `Subject of interest: ${subject}.`,
        `Preferred session: ${labelForSession(session)}.`,
      ].join(' ');
    }
  } else if (message.length < 20) {
    return { ok: false, error: 'Write a message of at least 20 characters.' };
  }

  if (message.length < 12) return { ok: false, error: 'Add a short message, or complete the required fields.' };

  return {
    ok: true,
    value: {
      name,
      email,
      phone,
      topic: topic as InquiryTopic,
      program: program || subject || qualification,
      message,
      qualification,
      session,
      subject,
      subjectOther,
      source,
      lmsUsername,
    },
  };
}
