export type NavLink = { label: string; href: string };

export const navLinks: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Courses', href: '/courses' },
  { label: 'Faculty', href: '/faculty' },
  { label: 'Past Papers', href: '/past-papers' },
  { label: 'AI Tutor', href: '/ai-tutor' },
  { label: 'Contact', href: '/contact' },
];

/** Courses submenu (desktop hover and mobile). */
export const courseCategoryLinks: NavLink[] = [
  { label: 'O Level', href: '/courses?level=o-level' },
  { label: 'A Level', href: '/courses?level=a-level' },
  { label: 'Find your pathway', href: '/#find-your-pathway' },
];

/** Faculty submenu (desktop hover and mobile). */
export const facultyLinks: NavLink[] = [
  { label: 'All faculty', href: '/faculty' },
  { label: 'O Level faculty', href: '/faculty/o-level' },
  { label: 'A Level faculty', href: '/faculty/a-level' },
];

export type Program = {
  slug: string;
  title: string;
  tag: string;
  description: string;
  image: string;
  href: string;
  /** Short mark used as the pathway's typographic emblem. */
  code: string;
  /** Learning stage shown on the progression indicator (1–3, 0 = any stage). */
  stage: 0 | 1 | 2 | 3;
  stageLabel: string;
  focus: string[];
};

export const programs: Program[] = [
  {
    slug: 'o-level',
    title: 'O-Level',
    tag: 'Cambridge Pathway',
    description:
      'A structured Cambridge O-Level programme built for conceptual clarity and exam confidence across core and elective subjects.',
    image:
      '/img/program-o-level-800.jpg',
    href: '/courses?level=o-level',
    code: 'O',
    stage: 2,
    stageLabel: 'Secondary',
    focus: ['Conceptual clarity', 'Exam confidence', 'Core & electives'],
  },
  {
    slug: 'igcse',
    title: 'IGCSE',
    tag: 'International Curriculum',
    description:
      'Globally recognised IGCSE qualifications with flexible subject combinations and engaging online instruction from expert educators.',
    image:
      '/img/program-igcse-800.jpg',
    href: '/courses?level=o-level',
    code: 'IG',
    stage: 2,
    stageLabel: 'Secondary · International',
    focus: ['Flexible subject combinations', 'Expert online instruction'],
  },
  {
    slug: 'gce',
    title: 'AS & A Level',
    tag: 'Advanced Level',
    description:
      'Comprehensive AS & A Level preparation with focused mentoring, past-paper practice and university readiness support.',
    image:
      '/img/program-gce-800.jpg',
    href: '/courses?level=a-level',
    code: 'A',
    stage: 3,
    stageLabel: 'Advanced',
    focus: ['AS & A Level', 'Past-paper practice', 'University readiness'],
  },
  {
    slug: 'subject-specific',
    title: 'Subject-Specific Programs',
    tag: 'Focused Tuition',
    description:
      'Targeted support in individual subjects — Mathematics, Sciences, Languages and more — designed around each student’s goals.',
    image:
      '/img/program-subject-800.jpg',
    href: '/courses',
    code: 'S+',
    stage: 0,
    stageLabel: 'Every stage',
    focus: ['Mathematics', 'Sciences', 'Languages'],
  },
];

export function getProgram(slug: string | undefined) {
  return programs.find((program) => program.slug === slug);
}

