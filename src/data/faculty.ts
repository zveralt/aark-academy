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

export type FacultyMember = {
  id: string;
  slug: string;
  name: string;
  /** Display asset — transparent cutout; stage navy is CSS behind it. */
  image: string;
  sourceImage?: string;
  /** Verified subject only; omitted when not confidently identified. */
  subject: string | null;
  /** Verified level labels only; omitted where not confirmed. */
  levels?: string[];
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

const roster: FacultyMember[] = [
  {
    id: 'abid-ali-umang',
    slug: 'abid-ali-umang',
    name: 'Abid Ali Umang',
    image: cutout('Abid-Ali-Umang.png'),
    sourceImage: '/faculty/Abid-Ali-Umang.png',
    subject: 'Urdu',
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
    subject: 'Mathematics',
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
    subject: 'Accounting',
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
    subject: 'Accounting',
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
    subject: 'Business Studies',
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
    subject: 'English',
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
    subject: 'Economics',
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
    subject: 'Physics',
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
    subject: 'Urdu',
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
    subject: null,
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
    subject: 'Pakistan Studies',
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
    subject: 'Chemistry',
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
    subject: null,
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
    subject: 'English',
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
    subject: null,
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
    subject: 'Chemistry',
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
    subject: null,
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
    subject: 'Islamiyat',
    objectPosition: '50% 50%',
    portrait: { scale: 1.05, offsetX: 0, offsetY: -10, mirrored: false },
    frame: { scale: 1.366, x: '0.8%', y: '27.5%' },
  },
  {
    id: 'm-ali-khan',
    slug: 'm-ali-khan',
    name: 'M. Ali Khan',
    image: cutout('mirrored/M Ali Khan-mirrored.png'),
    sourceImage: '/faculty/M Ali Khan.png',
    subject: 'Mathematics',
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
    subject: null,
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
    subject: null,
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
    subject: 'Additional Mathematics',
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
    subject: 'Business Studies',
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
    subject: 'Computer Science',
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
    subject: 'Sociology',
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
    subject: 'Biology',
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
    subject: 'Economics',
    objectPosition: '50% 50%',
    portrait: { scale: 1.05, offsetX: 0, offsetY: -15, mirrored: false },
    frame: { scale: 1.188, x: '-0.7%', y: '20.3%' },
  },
  {
    id: 'yahya-khan',
    slug: 'yahya-khan',
    name: 'Yahya Khan',
    image: cutout('Yahya Khan.png'),
    sourceImage: '/faculty/Yahya Khan.png',
    subject: 'Biology',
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
    subject: 'Mathematics',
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
    subject: 'Computer Science',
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
    subject: 'Computer Science',
    objectPosition: '50% 50%',
    portrait: { scale: 1.06, offsetX: 0, offsetY: -20, mirrored: false },
    frame: { scale: 1.261, x: '-0.1%', y: '25.5%' },
  },
];

/**
 * Display order copied from skh.com.pk (skh-demo `ROSTER_ORDER`), using Aark's ids.
 * SKH teachers who are not on Aark (Ahmed Khan, Nusrat Sarfaraz, Adil Azeem, Jaweria Amer,
 * Bilal Hasan, Muhammad Adeel, M. Mehdi Bhojani) are simply absent.
 */
export const SKH_ROSTER_ORDER = [
  'khurram-hussain',
  'faizan-fazal',
  'abid-ali-umang',
  'fahad-asif',
  'babar-hussain',
  'ghazi-hassan',
  'kashif-ismail',
  'yousuf-panwala',
  'adeel-jatoi',
  'm-ali-khan',
  'sami-khatri',
  'zain-merchant',
  'zafar-ali-khan',
  'umer-soni',
  'yahya-khan',
  'jalal-azam',
  'anees-masood',
  'adeel-paperwala',
  'ahmed-bawany',
  'usama-rasheed',
  'asif-farooq',
  'saeed-surti',
  'ali-hassan',
  'saad-pancha',
  'samiullah-pathan',
] as const;

/** skh.com.pk homepage strip (skh-demo `HOME_FACULTY_IDS`), in the same order. */
export const HOME_FACULTY_IDS = [
  'khurram-hussain',
  'faizan-fazal',
  'abid-ali-umang',
  'babar-hussain',
  'ghazi-hassan',
  'yousuf-panwala',
  'sami-khatri',
  'umer-soni',
] as const;

/**
 * SKH roster order first. A teacher who is not on skh.com.pk goes straight after the last
 * SKH teacher of the same subject (alphabetically if several); with no matching subject,
 * at the end.
 */
export function sortFaculty(members: FacultyMember[]): FacultyMember[] {
  const skhIndex = new Map<string, number>(SKH_ROSTER_ORDER.map((id, i) => [id, i]));
  const lastOfSubject = new Map<string, number>();
  for (const member of members) {
    const i = skhIndex.get(member.id);
    if (i !== undefined && member.subject) {
      lastOfSubject.set(member.subject, Math.max(i, lastOfSubject.get(member.subject) ?? -1));
    }
  }
  const rank = (member: FacultyMember) =>
    skhIndex.get(member.id) ??
    (member.subject && lastOfSubject.has(member.subject)
      ? lastOfSubject.get(member.subject)! + 0.5
      : SKH_ROSTER_ORDER.length);
  return [...members].sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
}

export const facultyMembers: FacultyMember[] = sortFaculty(roster);

export const FACULTY_PREVIEW_COUNT = HOME_FACULTY_IDS.length;

export function featuredFaculty() {
  const byId = new Map(facultyMembers.map((member) => [member.id, member]));
  return HOME_FACULTY_IDS.map((id) => byId.get(id)).filter((member): member is FacultyMember => Boolean(member));
}

/** Subject chips in the order subjects first appear in the roster, as on skh.com.pk. */
export function facultySubjects() {
  const set = new Set<string>();
  for (const member of facultyMembers) {
    if (member.subject) set.add(member.subject);
  }
  return [...set];
}

export function searchableFacultyText(member: FacultyMember) {
  return `${member.name} ${member.subject || ''} ${(member.levels || []).join(' ')}`.toLowerCase();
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
