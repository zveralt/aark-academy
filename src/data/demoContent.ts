/**
 * SAMPLE CONTENT: invented values, not real grades, quotes, names, dates or seat counts.
 *
 * - Live site (normal build): shown with a visible "Sample" tag on every item while
 *   LABELLED_SAMPLES is true. Set it to false to show the PLACEHOLDER boxes instead.
 * - Demo build (`npm run build:demo`, VITE_DEMO_CONTENT=true): shown without tags, for client
 *   presentations only. Never set that variable on Vercel.
 *
 * Replace with verified values in proof.ts, testimonials.ts, facultyProfiles.ts and timetable.ts.
 */
import type { ProofStat } from './proof';
import type { Testimonial } from './testimonials';
import type { GroupId } from './groups';

export const DEMO_CONTENT = import.meta.env.VITE_DEMO_CONTENT === 'true';

/** Live site shows the sample content, each item tagged "Sample". false → placeholders. */
export const LABELLED_SAMPLES = true;

/** Use the sample content at all. */
export const USE_SAMPLES = DEMO_CONTENT || LABELLED_SAMPLES;

/** Sample items carry the visible "Sample" tag everywhere except the demo build. */
export const TAG_SAMPLES = !DEMO_CONTENT;

export const demoProofStats: ProofStat[] = [
  { id: 'grades', value: '212', label: 'A* / A grades · May/June 2026', source: 'DEMO' },
  { id: 'students', value: '3,400+', label: 'Students taught since 2014', source: 'DEMO' },
  { id: 'years', value: '120+', label: 'Years of the senior faculty', source: 'DEMO' },
];

const sc = (teaching: number, prep: number, comms: number, overall: number) => [
  { label: 'Teaching', value: teaching },
  { label: 'Exam prep', value: prep },
  { label: 'Support', value: comms },
  { label: 'Overall', value: overall },
];

export const demoTestimonials: Testimonial[] = [
  {
    quote:
      'I was getting Cs in my mocks. The weekly past-paper drills and the way every mark scheme was broken down changed everything. I walked into the exam knowing exactly what the examiner wanted.',
    name: 'Ayesha K.',
    role: 'O Level · Physics · 2026',
    grade: 'A*',
    rating: 5,
    scores: sc(5, 5, 4.8, 5),
  },
  {
    quote: 'Live classes felt like a real classroom. I could ask questions in the middle of a derivation and get an answer straight away.',
    name: 'Hamza R.',
    role: 'A Level · Mathematics · 2026',
    grade: 'A*',
    rating: 5,
    scores: sc(5, 4.9, 4.7, 5),
  },
  {
    quote: 'The notes were short, clear and exactly on the syllabus. I stopped wasting time on things that never come up.',
    name: 'Zainab M.',
    role: 'O Level · Chemistry · 2026',
    grade: 'A',
    rating: 4.9,
    scores: sc(4.9, 5, 4.6, 4.8),
  },
  {
    quote: 'My son finally enjoys Accounting. The teacher kept us updated after every test, so we always knew where he stood.',
    name: 'Mrs. Farah S.',
    role: 'Parent · O Level Accounting',
    audience: 'parent',
    rating: 5,
    scores: sc(5, 4.8, 5, 5),
  },
  {
    quote: 'We live in Hyderabad and still got Karachi’s best teachers every evening. Her Chemistry went from a B in mocks to an A* in the final.',
    name: 'Mr. Imran Q.',
    role: 'Parent · O Level Chemistry',
    audience: 'parent',
    rating: 5,
    scores: sc(5, 5, 4.7, 5),
  },
  {
    quote: 'Regular test reports, teachers who actually reply, and classes that start on time. Exactly what we wanted for A Levels.',
    name: 'Mrs. Sana T.',
    role: 'Parent · A Level student',
    audience: 'parent',
    rating: 4.8,
    scores: sc(4.8, 4.7, 5, 4.8),
  },
  {
    quote: 'Recorded sessions saved me before the exam. I rewatched the hardest topics twice and they finally clicked.',
    name: 'Daniyal A.',
    role: 'AS Level · Business · 2026',
    grade: 'A',
    rating: 4.8,
    scores: sc(4.8, 4.9, 4.5, 4.8),
  },
];

export const demoBatchStarts: Record<GroupId, { date: string; seatsLeft: number }> = {
  o2: { date: '2027-01-12', seatsLeft: 8 },
  o3: { date: '2027-01-14', seatsLeft: 12 },
  as: { date: '2027-01-19', seatsLeft: 10 },
  a2: { date: '2027-01-21', seatsLeft: 6 },
};

/** Generic sample facts (no real schools or counts) for the six hero teachers. */
export const demoTeacherFacts: Record<string, { background: string; results: string }> = {
  'khurram-hussain': { background: '20+ years teaching O & A Level in Karachi', results: '41 A* · May/June 2026' },
  'zain-merchant': { background: '12 years teaching O & A Level Computer Science', results: '28 A* · May/June 2026' },
  'saeed-surti': { background: '15 years teaching Business Studies', results: '33 A* · May/June 2026' },
  'yousuf-panwala': { background: '14 years teaching O Level Mathematics', results: '37 A* · May/June 2026' },
  'adeel-paperwala': { background: '16 years teaching Accounting', results: '30 A* · May/June 2026' },
  'babar-hussain': { background: '13 years teaching O & A Level Physics', results: '26 A* · May/June 2026' },
};
