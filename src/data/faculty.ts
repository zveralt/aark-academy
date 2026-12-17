/**
 * Shared faculty roster + portrait art-direction.
 *
 * Display assets are transparent WebP cutouts under /public/faculty (masters remain PNG).
 * Regenerate with: npm run optimize:faculty
 * The navy stage is CSS on .faculty-portrait-stage — never baked into the photo.
 * Mirrored subjects use /public/faculty/mirrored/* cutouts (Kamran stays original).
 * frame { scale, x, y } keeps heads aligned; regenerate via scripts/measure-faculty.mjs.
 */

export type PortraitCrop = {
  /** Cover scale multiplier used when framing (>1 zooms in). */
  scale: number;
  /** Horizontal shift in frame-generation pixels (positive = right). */
  offsetX: number;
  /** Vertical shift in frame-generation pixels (positive = down). */
  offsetY: number;
  /** True when the source was mirrored/flipped before framing. */
  mirrored: boolean;
};

/** CSS display-frame tweaks — bottom-anchored via --img-scale / --img-x. */
export type PortraitFrame = {
  /** Cover zoom — baseline×0.95; never raised to hide edges. */
  scale: number;
  /** Horizontal nudge, e.g. '0%' or '2%'. */
  x: string;
  /** Vertical nudge after scale so eyes sit on the shared eye line. */
  y: string;
};

export type FacultyLevel = 'O' | 'A';

export type FacultyMember = {
  id: string;
  slug: string;
  name: string;
  /** Display asset — transparent cutout; stage navy is CSS behind it. Null until a photo is supplied. */
  image: string | null;
  sourceImage?: string;
  /** Verified subjects only; empty when not confidently identified. */
  subjects: string[];
  /** Levels taught: 'O' (O Level / IGCSE) and/or 'A' (AS & A Level). */
  levels: FacultyLevel[];
  /** Per-subject level override, when a subject is taught at fewer levels than `levels`. */
  subjectLevels?: Partial<Record<string, FacultyLevel[]>>;
  /** object-position for the framed asset (usually 50% 50% — crop is baked in). */
  objectPosition?: string;
  portrait: PortraitCrop;
  /** Per-teacher CSS framing so heads/shoulders align across the roster. */
  frame: PortraitFrame;
  /** Optional profile introduction where explicitly provided. */
  introduction?: string;
  /** Optional teaching approach where explicitly provided. */
  teachingApproach?: string;
};

const ASSET_V = '33';

/** Transparent subject cutout (WebP) — stage navy is CSS, not baked into the photo. */
function cutout(file: string) {
  const webp = file.replace(/\.png$/i, '.webp');
  return `/faculty/${webp}?v=${ASSET_V}`;
}

/** A flyer teacher with no photo yet: the card shows initials via PortraitPlaceholder. */
function placeholder(slug: string, name: string, subjects: string[], levels: FacultyLevel[]): FacultyMember {
  return {
    id: slug,
    slug,
    name,
    image: null,
    subjects,
    levels,
    objectPosition: '50% 50%',
    portrait: { scale: 1, offsetX: 0, offsetY: 0, mirrored: false },
    frame: { scale: 1.25, x: '0%', y: '25%' },
  };
}

const roster: FacultyMember[] = [
  {
    id: 'abid-ali-umang',
    slug: 'abid-ali-umang',
    name: 'Abid Ali Umang',
    image: cutout('Abid-Ali-Umang.png'),
    sourceImage: '/faculty/Abid-Ali-Umang.png',
    subjects: ['Urdu'],
    levels: ['O'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.05, offsetX: 0, offsetY: 28, mirrored: false },
    frame: { scale: 1.335, x: '-1.5%', y: '34.2%' },
  },
  {
    id: 'adeel-jatoi',
    slug: 'adeel-jatoi',
    name: 'Adeel Jatoi',
    image: cutout('Adeel Jatoi.png'),
    sourceImage: '/faculty/Adeel Jatoi.png',
    subjects: ['Mathematics'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 0.94, offsetX: 0, offsetY: 55, mirrored: false },
    frame: { scale: 1.401, x: '-1.1%', y: '40.9%' },
  },
  {
    id: 'adeel-paperwala',
    slug: 'adeel-paperwala',
    name: 'Adeel Paperwala',
    image: cutout('Adeel Paperwala.png'),
    sourceImage: '/faculty/Adeel Paperwala.png',
    subjects: ['Accounting'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 0.92, offsetX: 0, offsetY: 78, mirrored: false },
    frame: { scale: 1.165, x: '-2.5%', y: '16.2%' },
  },
  {
    id: 'ahmed-bawany',
    slug: 'ahmed-bawany',
    name: 'Ahmed Bawany',
    image: cutout('Ahmed Bawany.png'),
    sourceImage: '/faculty/Ahmed Bawany.png',
    subjects: ['Accounting'],
    levels: ['A'],
    objectPosition: '50% 50%',
    portrait: { scale: 0.96, offsetX: 0, offsetY: 48, mirrored: false },
    frame: { scale: 1.248, x: '-0.4%', y: '29.4%' },
  },
  {
    id: 'ali-hassan',
    slug: 'ali-hassan',
    name: 'Ali Hassan',
    image: cutout('Ali Hassan - BS.png'),
    sourceImage: '/faculty/Ali Hassan - BS.png',
    subjects: ['Business Studies'],
    levels: ['A'],
    objectPosition: '50% 50%',
    portrait: { scale: 0.94, offsetX: 4, offsetY: 68, mirrored: false },
    frame: { scale: 1.344, x: '5.4%', y: '36.2%' },
  },
  {
    id: 'anees-masood',
    slug: 'anees-masood',
    name: 'Anees Masood',
    image: cutout('Anees-Masood.png'),
    sourceImage: '/faculty/Anees-Masood.png',
    subjects: ['English'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.0, offsetX: 0, offsetY: 22, mirrored: false },
    frame: { scale: 1.111, x: '0.8%', y: '13.2%' },
  },
  {
    id: 'asif-farooq',
    slug: 'asif-farooq',
    name: 'Asif Farooq',
    image: cutout('Asif Farooq.png'),
    sourceImage: '/faculty/Asif Farooq.png',
    subjects: ['Economics'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.05, offsetX: 0, offsetY: -15, mirrored: false },
    frame: { scale: 1.307, x: '1.8%', y: '25.0%' },
  },
  {
    id: 'babar-hussain',
    slug: 'babar-hussain',
    name: 'Babar Hussain',
    image: cutout('Babar Hussain.png'),
    sourceImage: '/faculty/Babar Hussain.png',
    subjects: ['Physics'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 0.98, offsetX: 0, offsetY: 38, mirrored: false },
    frame: { scale: 1.340, x: '-1.6%', y: '34.3%' },
  },
  {
    id: 'fahad-asif',
    slug: 'fahad-asif',
    name: 'Fahad Asif',
    image: cutout('Fahad Asif.png'),
    sourceImage: '/faculty/Fahad Asif.png',
    subjects: ['Urdu'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.04, offsetX: 0, offsetY: -10, mirrored: false },
    frame: { scale: 1.393, x: '0.7%', y: '39.8%' },
  },
  {
    id: 'faizan-ahmed-faiz',
    slug: 'faizan-ahmed-faiz',
    name: 'Faizan Ahmed Faiz',
    image: cutout('mirrored/Faizan Ahmed Faiz-mirrored.png'),
    sourceImage: '/faculty/Faizan Ahmed Faiz.png',
    subjects: ['Mathematics'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.06, offsetX: 0, offsetY: -25, mirrored: true },
    frame: { scale: 1.249, x: '6.9%', y: '28.9%' },
  },
  {
    id: 'faizan-fazal',
    slug: 'faizan-fazal',
    name: 'Faizan Fazal',
    image: cutout('Faizan-Fazal.png'),
    sourceImage: '/faculty/Faizan-Fazal.png',
    subjects: ['Pakistan Studies'],
    levels: ['O'],
    objectPosition: '50% 50%',
    portrait: { scale: 0.95, offsetX: 0, offsetY: 20, mirrored: false },
    frame: { scale: 1.298, x: '-1.7%', y: '20.7%' },
  },
  {
    id: 'ghazi-hassan',
    slug: 'ghazi-hassan',
    name: 'Ghazi Hassan',
    image: cutout('Ghazi Hassan-34.png'),
    sourceImage: '/faculty/Ghazi Hassan.png',
    subjects: ['Chemistry'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 0.9, offsetX: 0, offsetY: 135, mirrored: false },
    frame: { scale: 1.441, x: '0.6%', y: '45.7%' },
  },
  {
    id: 'haisam-javed',
    slug: 'haisam-javed',
    name: 'Haisam Javed',
    image: cutout('mirrored/Haisam Javed-mirrored.png'),
    sourceImage: '/faculty/Haisam Javed.png',
    subjects: ['Pakistan Studies'],
    levels: ['O'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.05, offsetX: 0, offsetY: -10, mirrored: true },
    frame: { scale: 1.456, x: '-0.4%', y: '47.8%' },
  },
  {
    id: 'jalal-azam',
    slug: 'jalal-azam',
    name: 'Jalal Azam',
    image: cutout('mirrored/Jalal Azam-mirrored.png'),
    sourceImage: '/faculty/Jalal Azam.png',
    subjects: ['English'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.0, offsetX: -6, offsetY: -15, mirrored: true },
    frame: { scale: 1.238, x: '-0.6%', y: '18.4%' },
  },
  {
    id: 'kamran-ghulam',
    slug: 'kamran-ghulam',
    name: 'Kamran Ghulam',
    image: cutout('Kamran Ghulam.png'),
    sourceImage: '/faculty/Kamran Ghulam.png',
    subjects: [],
    levels: [],
    objectPosition: '50% 50%',
    portrait: { scale: 1.08, offsetX: 0, offsetY: -35, mirrored: false },
    frame: { scale: 1.204, x: '3.1%', y: '20.4%' },
  },
  {
    id: 'kashif-ismail',
    slug: 'kashif-ismail',
    name: 'Kashif Ismail',
    image: cutout('Kashif Ismail.png'),
    sourceImage: '/faculty/Kashif Ismail.png',
    subjects: ['Chemistry'],
    levels: ['A'],
    objectPosition: '50% 50%',
    portrait: { scale: 0.96, offsetX: 0, offsetY: 10, mirrored: false },
    frame: { scale: 1.073, x: '-2.4%', y: '16.1%' },
  },
  {
    id: 'khurram-ghazali',
    slug: 'khurram-ghazali',
    name: 'Khurram Ghazali',
    image: cutout('Khurram Ghazali.png'),
    sourceImage: '/faculty/Khurram Ghazali.png',
    subjects: ['Urdu'],
    levels: ['O'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.02, offsetX: 0, offsetY: 10, mirrored: false },
    frame: { scale: 1.221, x: '-2.6%', y: '23.2%' },
  },
  {
    id: 'khurram-hussain',
    slug: 'khurram-hussain',
    name: 'Khurram Hussain',
    image: cutout('SKH.png'),
    sourceImage: '/faculty/SKH.png',
    subjects: ['Islamiyat'],
    levels: ['O'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.05, offsetX: 0, offsetY: -10, mirrored: false },
    frame: { scale: 1.366, x: '0.8%', y: '27.5%' },
  },
  {
    // Photo to follow: the card shows his initials until `image` is set.
    id: 'mahad-aamir',
    slug: 'mahad-aamir',
    name: 'Mahad Aamir',
    image: null,
    subjects: ['Physics'],
    levels: ['A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1, offsetX: 0, offsetY: 0, mirrored: false },
    frame: { scale: 1.25, x: '0%', y: '25%' },
  },
  {
    id: 'm-ali-khan',
    slug: 'm-ali-khan',
    name: 'M. Ali Khan',
    image: cutout('mirrored/M Ali Khan-mirrored.png'),
    sourceImage: '/faculty/M Ali Khan.png',
    subjects: ['Mathematics'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.1, offsetX: 0, offsetY: -25, mirrored: true },
    frame: { scale: 1.375, x: '-8.6%', y: '37.5%' },
  },
  {
    id: 'rehan-rehman',
    slug: 'rehan-rehman',
    name: 'Rehan Rehman',
    image: cutout('mirrored/Rehan Rehman-mirrored.png'),
    sourceImage: '/faculty/Rehan Rehman.png',
    subjects: ['Psychology'],
    levels: ['A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.08, offsetX: 0, offsetY: -20, mirrored: true },
    frame: { scale: 1.262, x: '2.8%', y: '25.6%' },
  },
  {
    id: 'rohail-ahmed',
    slug: 'rohail-ahmed',
    name: 'Rohail Ahmed',
    image: cutout('Rohail Ahmed.png'),
    sourceImage: '/faculty/Rohail Ahmed.png',
    subjects: ['Accounting'],
    levels: ['O'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.1, offsetX: 0, offsetY: -30, mirrored: false },
    frame: { scale: 1.362, x: '-4.4%', y: '37.7%' },
  },
  {
    id: 'saad-pancha',
    slug: 'saad-pancha',
    name: 'Saad Pancha',
    image: cutout('Saad Pancha.png'),
    sourceImage: '/faculty/Saad Pancha.png',
    subjects: ['Additional Mathematics'],
    levels: ['O'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.0, offsetX: 0, offsetY: 0, mirrored: false },
    frame: { scale: 1.219, x: '1.1%', y: '21.2%' },
  },
  {
    id: 'saeed-surti',
    slug: 'saeed-surti',
    name: 'Saeed Surti',
    image: cutout('Saeed Surti.png'),
    sourceImage: '/faculty/Saeed Surti.png',
    subjects: ['Business Studies'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.04, offsetX: 0, offsetY: -10, mirrored: false },
    frame: { scale: 1.198, x: '3.6%', y: '20.4%' },
  },
  {
    id: 'sami-khatri',
    slug: 'sami-khatri',
    name: 'Sami Khatri',
    image: cutout('Sami Khatri.png'),
    sourceImage: '/faculty/Sami Khatri.png',
    subjects: ['Computer Science'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.06, offsetX: 0, offsetY: -20, mirrored: false },
    frame: { scale: 1.330, x: '2.2%', y: '34.3%' },
  },
  {
    id: 'samiullah-pathan',
    slug: 'samiullah-pathan',
    name: 'Samiullah Pathan',
    image: cutout('Samiullah Pathan.png'),
    sourceImage: '/faculty/Samiullah Pathan.png',
    subjects: ['Sociology'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.08, offsetX: 0, offsetY: -30, mirrored: false },
    frame: { scale: 1.277, x: '-3.4%', y: '29.1%' },
  },
  {
    id: 'umer-soni',
    slug: 'umer-soni',
    name: 'Umer Soni',
    image: cutout('Umer Soni.png'),
    sourceImage: '/faculty/Umer Soni.png',
    subjects: ['Biology'],
    levels: ['O'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.05, offsetX: 0, offsetY: -15, mirrored: false },
    frame: { scale: 1.224, x: '-1.7%', y: '24.7%' },
  },
  {
    id: 'usama-rasheed',
    slug: 'usama-rasheed',
    name: 'Usama Rasheed',
    image: cutout('Usama Rasheed.png'),
    sourceImage: '/faculty/Usama Rasheed.png',
    subjects: ['Economics'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.05, offsetX: 0, offsetY: -15, mirrored: false },
    frame: { scale: 1.188, x: '-0.7%', y: '20.3%' },
  },
  {
    id: 'yahya-khan',
    slug: 'yahya-khan',
    name: 'Dr. Yahya Khan',
    image: cutout('Yahya Khan.png'),
    sourceImage: '/faculty/Yahya Khan.png',
    subjects: ['Biology'],
    levels: ['A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.05, offsetX: 0, offsetY: -15, mirrored: false },
    frame: { scale: 1.290, x: '-0.9%', y: '31.0%' },
  },
  {
    id: 'yousuf-panwala',
    slug: 'yousuf-panwala',
    name: 'Yousuf Panwala',
    image: cutout('Yousuf Panwala.png'),
    sourceImage: '/faculty/Yousuf Panwala.png',
    subjects: ['Mathematics'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.08, offsetX: 0, offsetY: -25, mirrored: false },
    frame: { scale: 1.139, x: '-0.4%', y: '13.0%' },
  },
  {
    id: 'zafar-ali-khan',
    slug: 'zafar-ali-khan',
    name: 'Zafar Ali Khan',
    image: cutout('Zafar Ali Khan.png'),
    sourceImage: '/faculty/Zafar Ali Khan.png',
    subjects: ['Computer Science'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.04, offsetX: 0, offsetY: -10, mirrored: false },
    frame: { scale: 1.309, x: '2.2%', y: '32.2%' },
  },
  {
    id: 'zain-merchant',
    slug: 'zain-merchant',
    name: 'Zain Merchant',
    image: cutout('Zain Merchant.png'),
    sourceImage: '/faculty/Zain Merchant.png',
    subjects: ['Computer Science'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1.06, offsetX: 0, offsetY: -20, mirrored: false },
    frame: { scale: 1.261, x: '-0.1%', y: '25.5%' },
  },
  // Added from the March 2026 flyer; photo to follow.
  placeholder('saad-rafique', 'Saad Rafique', ['Islamiyat'], ['O']),
  // Added from the March 2026 flyer; photo to follow.
  placeholder('nusrat-sarfaraz', 'Nusrat Sarfaraz', ['Urdu'], ['O', 'A']),
  // Added from the March 2026 flyer; photo to follow.
  placeholder('beenish-ramzan', 'Beenish Ramzan', ['English'], ['O', 'A']),
  // Added from the March 2026 flyer; photo to follow.
  placeholder('usman-panwala', 'Usman Panwala', ['Computer Science'], ['O', 'A']),
  // Added from the March 2026 flyer; photo to follow.
  placeholder('amir-anjum', 'Amir Anjum', ['Physics'], ['A']),
  // Added from the March 2026 flyer; photo to follow.
  placeholder('kashif-anees', 'Kashif Anees', ['Physics'], ['A']),
  // Added from the March 2026 flyer; photo to follow.
  placeholder('anila-chaudhary', 'Anila Chaudhary', ['Chemistry'], ['O', 'A']),
  {
    id: 'ali-siddiqui',
    slug: 'ali-siddiqui',
    name: 'Ali Siddiqui',
    image: cutout('Ali Siddiqui-34.png'),
    sourceImage: '/faculty/Ali Siddiqui.png',
    subjects: ['Chemistry'],
    levels: ['O', 'A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1, offsetX: 0, offsetY: 0, mirrored: false },
    frame: { scale: 1.475, x: '6.4%', y: '48.6%' },
  },
  // Added from the March 2026 flyer; photo to follow.
  placeholder('ghulam-nabi', 'Ghulam Nabi', ['Accounting'], ['O', 'A']),
  // Added from the March 2026 flyer; photo to follow.
  placeholder('ameer-hamza', 'Ameer Hamza', ['Accounting'], ['O', 'A']),
  // Added from the March 2026 flyer; photo to follow.
  placeholder('kamran-abdul-salam', 'Kamran Abdul Salam', ['Business Studies'], ['O', 'A']),
  // Added from the March 2026 flyer; photo to follow.
  placeholder('nafay-wasti', 'Nafay Wasti', ['Business Studies'], ['O', 'A']),
  // Added from the March 2026 flyer; photo to follow.
  placeholder('muhammad-haseeb-arif', 'Muhammad Haseeb Arif', ['Economics'], ['O', 'A']),
  // Added from the March 2026 flyer; photo to follow.
  placeholder('farooq-parekh', 'Farooq Parekh', ['Sociology'], ['O', 'A']),
  // Added from the March 2026 flyer; photo to follow.
  {
    ...placeholder('sahar-jabeen', 'Sahar Jabeen', ['Sociology', 'Environmental Management'], ['O', 'A']),
    subjectLevels: { 'Environmental Management': ['O'] },
  },
  // Added from the March 2026 flyer; photo to follow.
  placeholder('bilal-hassan', 'Bilal Hassan', ['Psychology'], ['A']),
  {
    id: 'bilal-zindani',
    slug: 'bilal-zindani',
    name: 'Bilal Zindani',
    image: cutout('Bilal Zindani.png'),
    sourceImage: '/faculty/Bilal Zindani.png',
    subjects: ['Law'],
    levels: ['A'],
    objectPosition: '50% 50%',
    portrait: { scale: 1, offsetX: 0, offsetY: 0, mirrored: false },
    frame: { scale: 1.198, x: '1.4%', y: '17.7%' },
  },
];

/** Display order of subjects on /faculty, /courses and the lead form. */
export const SUBJECT_ORDER = [
  'Islamiyat',
  'Pakistan Studies',
  'Urdu',
  'English',
  'Mathematics',
  'Additional Mathematics',
  'Computer Science',
  'Physics',
  'Chemistry',
  'Biology',
  'Accounting',
  'Business Studies',
  'Economics',
  'Sociology',
  'Psychology',
  'Law',
  'Environmental Management',
] as const;

export const LEVEL_LABEL: Record<FacultyLevel, string> = { O: 'O Level', A: 'A Level' };
export const LEVEL_SLUG: Record<FacultyLevel, 'o-level' | 'a-level'> = { O: 'o-level', A: 'a-level' };

export function levelFromSlug(slug: string | null | undefined): FacultyLevel | null {
  if (slug === 'o-level') return 'O';
  if (slug === 'a-level') return 'A';
  return null;
}

export function subjectRank(subject: string | undefined) {
  const i = SUBJECT_ORDER.indexOf(subject as (typeof SUBJECT_ORDER)[number]);
  return i === -1 ? SUBJECT_ORDER.length : i;
}

/** Levels at which this teacher teaches `subject`. */
export function levelsFor(member: FacultyMember, subject: string): FacultyLevel[] {
  if (!member.subjects.includes(subject)) return [];
  return member.subjectLevels?.[subject] ?? member.levels;
}

/** Subjects this teacher teaches at `level`, in subject order. */
export function subjectsAt(member: FacultyMember, level: FacultyLevel) {
  return member.subjects.filter((subject) => levelsFor(member, subject).includes(level));
}

/** Roster in subject order (first subject decides), stable within a subject. */
const ordered = roster
  .map((member, index) => ({ member, index }))
  .sort((a, b) => subjectRank(a.member.subjects[0]) - subjectRank(b.member.subjects[0]) || a.index - b.index)
  .map(({ member }) => member);

export type FacultyGroup = {
  id: 'o-level' | 'a-level' | 'more';
  /** Heading shown above the group on /faculty; null renders the group without a heading. */
  heading: string | null;
  members: FacultyMember[];
};

/**
 * /faculty groups: O Level, A Level, then the untitled group for teachers with no
 * subject recorded. A teacher who teaches both levels appears in both groups.
 */
export const facultyGroups: FacultyGroup[] = [
  { id: 'o-level', heading: 'O Level', members: ordered.filter((m) => m.levels.includes('O') && m.subjects.length) },
  { id: 'a-level', heading: 'A Level', members: ordered.filter((m) => m.levels.includes('A') && m.subjects.length) },
  { id: 'more', heading: null, members: ordered.filter((m) => !m.subjects.length) },
];

/** Every teacher once, in display order. */
export const facultyMembers: FacultyMember[] = [...new Set(facultyGroups.flatMap((group) => group.members))];

const bySlug = new Map(roster.map((member) => [member.slug, member]));
export function facultyBySlug(slug: string | null | undefined) {
  return slug ? bySlug.get(slug) ?? null : null;
}

/** "/faculty/teacher/<slug>" -> slug; "/faculty/o-level" -> level. */
export function parseFacultyPath(pathname: string) {
  const parts = pathname.replace(/\/+$/, '').split('/').filter(Boolean);
  if (parts[1] === 'teacher') return { teacher: parts[2] ?? null, level: null };
  return { teacher: null, level: levelFromSlug(parts[1]) };
}

export const teacherPath = (member: FacultyMember) => `/faculty/teacher/${member.slug}`;

export const FACULTY_PREVIEW_COUNT = 8;

/** Homepage strip: the first teachers of the faculty page order. */
export function featuredFaculty() {
  return facultyMembers.slice(0, FACULTY_PREVIEW_COUNT);
}

/** Subject chip that matches teachers with no subject recorded. */
export const OTHER_SUBJECTS_LABEL = 'Other verified subjects';

/**
 * Faculty groups narrowed to a level page, a subject chip and a search query, keeping
 * display order. Groups left with no teachers are dropped, so their headings disappear too.
 */
export function filterFacultyGroups(subject: string, query: string, level: FacultyLevel | null = null) {
  return facultyGroups
    .filter((group) => !level || group.id === LEVEL_SLUG[level])
    .map((group) => ({
      ...group,
      members: group.members.filter((member) => {
        if (subject === OTHER_SUBJECTS_LABEL && member.subjects.length) return false;
        if (subject && subject !== OTHER_SUBJECTS_LABEL) {
          const groupLevel = levelFromSlug(group.id);
          if (!(groupLevel ? subjectsAt(member, groupLevel) : member.subjects).includes(subject)) return false;
        }
        if (query && !matchesFacultyQuery(member, query)) return false;
        return true;
      }),
    }))
    .filter((group) => group.members.length > 0)
    // Teachers with no subject recorded (Kamran Ghulam) continue the grid above them,
    // right after its last card (Bilal Zindani), instead of starting a row of their own.
    .reduce<FacultyGroup[]>((out, group) => {
      const prev = out[out.length - 1];
      if (!group.heading && prev) out[out.length - 1] = { ...prev, members: [...prev.members, ...group.members] };
      else out.push(group);
      return out;
    }, []);
}

/** Subject chips in subject order. */
export function facultySubjects(level: FacultyLevel | null = null) {
  const set = new Set<string>();
  for (const member of roster) {
    for (const subject of level ? subjectsAt(member, level) : member.subjects) set.add(subject);
  }
  return [...set].sort((a, b) => subjectRank(a) - subjectRank(b));
}

/** Short subject line for cards: "Sociology · Environmental Management". */
export function subjectLabel(member: FacultyMember) {
  return member.subjects.join(' · ') || 'Subject to be published';
}

/** Every (level, subject) this teacher teaches, O Level first. */
export function teacherCourses(member: FacultyMember) {
  return (['O', 'A'] as const).flatMap((level) => subjectsAt(member, level).map((subject) => ({ level, subject })));
}

export function searchableFacultyText(member: FacultyMember) {
  return `${member.name} ${member.subjects.join(' ')} ${member.levels.map((l) => `${l} level`).join(' ')}`.toLowerCase();
}

const QUERY_ALIASES: Record<string, string[]> = {
  math: ['mathematics', 'additional mathematics', 'maths'],
  maths: ['mathematics', 'additional mathematics', 'math'],
  mathematics: ['math', 'maths', 'additional mathematics'],
  cs: ['computer science'],
  comp: ['computer science'],
  phy: ['physics'],
  chem: ['chemistry'],
  bio: ['biology'],
  eco: ['economics'],
  pak: ['pakistan studies'],
  eng: ['english'],
  islam: ['islamiyat'],
  islamiyat: ['islam'],
};

function tokenizeSearch(value: string) {
  return value
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

export function matchesFacultyQuery(member: FacultyMember, query: string) {
  const tokens = tokenizeSearch(query);
  if (!tokens.length) return true;

  const haystack = searchableFacultyText(member);

  return tokens.every((token) => {
    const relatedTerms = QUERY_ALIASES[token] || [];
    return [token, ...relatedTerms].some((term) => haystack.includes(term));
  });
}

/** Files in the provided folder that were not used as confident faculty profiles. */
export const unmatchedFacultyImages: string[] = [];

/** Filenames that appear to represent alternate versions of the same person. */
export const ambiguousFacultyImages = [
  'Ali Hassan - BS.png',
  'Jalal-Azam.png',
  'Yousuf-Panwala.png',
];

/** Source filenames that use a mirrored/flipped orientation in framed assets. */
export const mirroredFacultyImages = [
  'Jalal Azam.png',
  'Faizan Ahmed Faiz.png',
  'Haisam Javed.png',
  'Rehan Rehman.png',
  'M Ali Khan.png',
];
