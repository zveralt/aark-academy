/**
 * Parent dashboard preview (homepage #parents).
 *
 * HONESTY: only claim features Aark actually offers.
 * TODO: confirm each feature with the academic team and set `enabled: true`.
 * - The section only renders features with `enabled: true` (in development too), and hides
 *   entirely while none are enabled.
 *
 * The mockup uses SAMPLE data for a fictional student and is always labelled "Demo".
 */

export type FeatureId = 'weekly-tests' | 'attendance' | 'monthly-report' | 'ptm';

export type ParentFeature = {
  id: FeatureId;
  title: string;
  body: string;
  icon: 'chart' | 'bell' | 'report' | 'meeting';
  enabled: boolean;
};

export const parentDashboard = {
  eyebrow: 'For parents',
  title: 'Know exactly how',
  titleAccent: 'your child is doing.',
  lede: 'A clear, regular view of your child’s marks and progress — so you can step in early, without waiting for the end of term.',
  ctaLabel: 'Register your child',
  ctaHref: '/?who=parent#register',

  features: [
    {
      id: 'weekly-tests',
      title: 'Weekly test marks',
      body: 'See each weekly test score as it’s marked, and how it compares with recent weeks.',
      icon: 'chart',
      enabled: true,
    },
    {
      id: 'attendance',
      title: 'Attendance alerts',
      body: 'Get a heads-up when a live class is missed, so nothing slips through.',
      icon: 'bell',
      enabled: false, // TODO: confirm attendance alerts are sent to parents (and how)
    },
    {
      id: 'monthly-report',
      title: 'Monthly report',
      body: 'A short summary each month covering marks, homework and what to focus on next.',
      icon: 'report',
      enabled: true,
    },
    {
      id: 'ptm',
      title: 'Parent–teacher meetings',
      body: 'Book time with your child’s teacher to talk through progress and next steps.',
      icon: 'meeting',
      enabled: false, // TODO: confirm parent–teacher meetings are offered
    },
  ] satisfies ParentFeature[],

  /** SAMPLE data only — fictional students. The first entry is shown by default. */
  demoStudents: [
    {
      id: 'sample-a',
      studentName: 'Areeba S.',
      level: 'O Level Maths',
      batch: 'Batch B',
      attendancePercent: 94,
      homework: { done: 18, set: 20 },
      /** 8 weekly test scores (%), oldest first. */
      weeklyScores: [58, 63, 60, 67, 71, 69, 76, 81],
      teacher: {
        name: 'Ms. Sana (sample)',
        initials: 'SA',
        when: '2 days ago',
        note: 'Sample note: strong on simultaneous equations this week. Vectors need more full working — I’ve sent two extra worksheets.',
      },
      nextClass: { day: 'Thu', time: '5:00 pm', location: 'Online · Zoom', topic: 'Vectors in two dimensions' },
    },
    {
      id: 'sample-b',
      studentName: 'Bilal K.',
      level: 'A Level Physics',
      batch: 'Batch A',
      attendancePercent: 88,
      homework: { done: 15, set: 18 },
      weeklyScores: [72, 70, 74, 73, 77, 75, 79, 78],
      teacher: {
        name: 'Mr. Imran (sample)',
        initials: 'IM',
        when: '2 days ago',
        note: 'Sample note: confident with kinematics graphs. Circular motion is the weak spot — extra worksheets sent for the weekend.',
      },
      nextClass: { day: 'Sat', time: '11:00 am', location: 'Online · Zoom', topic: 'Centripetal force' },
    },
  ] satisfies DemoStudent[],

  /** Which feature each mockup widget depends on — hidden when that feature is hidden. */
  widgets: {
    attendance: 'attendance',
    testAverage: 'weekly-tests',
    homework: 'monthly-report',
    chart: 'weekly-tests',
    teacherNote: 'monthly-report',
    nextClass: 'attendance',
  } satisfies Record<string, FeatureId>,
};

export type DemoStudent = {
  id: string;
  studentName: string;
  level: string;
  batch: string;
  attendancePercent: number;
  homework: { done: number; set: number };
  weeklyScores: number[];
  teacher: { name: string; initials: string; when: string; note: string };
  nextClass: { day: string; time: string; location: string; topic: string };
};
