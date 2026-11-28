export type NavLink = { label: string; href: string };

export const navLinks: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Courses', href: '/courses' },
  { label: 'AI Tutor', href: '/ai-tutor' },
  { label: 'Student Portal', href: '/student-portal' },
  { label: 'Contact', href: '/contact' },
];

/** Qualification-level shortcuts used under Courses discovery surfaces. */
export const courseCategoryLinks: NavLink[] = [
  { label: 'O Level', href: '/courses?level=o-level' },
  { label: 'IGCSE', href: '/courses?level=igcse' },
  { label: 'AS & A Level', href: '/courses?level=a-level' },
  { label: 'May/June 2027', href: '/courses?session=mj2027' },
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
      'https://images.pexels.com/photos/8199151/pexels-photo-8199151.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    href: '/courses/o-level',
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
      'https://images.pexels.com/photos/5234745/pexels-photo-5234745.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    href: '/courses/igcse',
    code: 'IG',
    stage: 2,
    stageLabel: 'Secondary · International',
    focus: ['Flexible subject combinations', 'Expert online instruction'],
  },
  {
    slug: 'gce',
    title: 'GCE',
    tag: 'Advanced Level',
    description:
      'Comprehensive GCE AS & A-Level preparation with focused mentoring, past-paper practice and university readiness support.',
    image:
      'https://images.pexels.com/photos/8199761/pexels-photo-8199761.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    href: '/courses/gce',
    code: 'A',
    stage: 3,
    stageLabel: 'Advanced',
    focus: ['AS & A-Level', 'Past-paper practice', 'University readiness'],
  },
  {
    slug: 'subject-specific',
    title: 'Subject-Specific Programs',
    tag: 'Focused Tuition',
    description:
      'Targeted support in individual subjects — Mathematics, Sciences, Languages and more — designed around each student’s goals.',
    image:
      'https://images.pexels.com/photos/5896681/pexels-photo-5896681.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    href: '/courses/subject-specific',
    code: 'S+',
    stage: 0,
    stageLabel: 'Every stage',
    focus: ['Mathematics', 'Sciences', 'Languages'],
  },
];

export type Faculty = {
  name: string;
  department: string;
  subject: string;
  image: string;
};

export function getProgram(slug: string | undefined) {
  return programs.find((program) => program.slug === slug);
}

export const faculty: Faculty[] = [
  {
    name: 'Dr. Ayesha Khan',
    department: 'Mathematics',
    subject: 'Mathematics · O & A Level',
    image:
      'https://images.pexels.com/photos/5212317/pexels-photo-5212317.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    name: 'Mr. Hamza Tariq',
    department: 'Sciences',
    subject: 'Physics · IGCSE & A Level',
    image:
      'https://images.pexels.com/photos/30494342/pexels-photo-30494342.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    name: 'Ms. Sana Iqbal',
    department: 'Languages',
    subject: 'English Language & Literature',
    image:
      'https://images.pexels.com/photos/6981004/pexels-photo-6981004.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    name: 'Mr. Bilal Ahmed',
    department: 'Sciences',
    subject: 'Chemistry · O & A Level',
    image:
      'https://images.pexels.com/photos/33605540/pexels-photo-33605540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
];

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      'The online classes felt just as engaging as being in a classroom. My teachers always made time for questions, and my grades in Physics improved more than I expected.',
    name: 'Sample Student',
    role: 'A-Level Candidate · Islamabad',
  },
  {
    quote:
      'Aark gave me structure and confidence. The flexible schedule let me balance studies with everything else at home without falling behind.',
    name: 'Placeholder Feedback',
    role: 'O-Level Student · Lahore',
  },
  {
    quote:
      'The faculty genuinely care. My mentor tracked my progress weekly and helped me build a real study plan for my Cambridge exams.',
    name: 'Illustrative Quote',
    role: 'IGCSE Student · Karachi',
  },
];
