export type FacultyMember = {
  id: string;
  slug: string;
  name: string;
  image: string;
  sourceImage?: string;
  /** Verified subject only; omitted when not confidently identified. */
  subject: string | null;
  /** Verified level labels only; omitted where not confirmed. */
  levels?: string[];
  /** Art direction hint for portrait framing. */
  objectPosition?: string;
  /** Optional profile introduction where explicitly provided. */
  introduction?: string;
  /** Optional teaching approach where explicitly provided. */
  teachingApproach?: string;
  /** Whether this member appears in the homepage preview set. */
  featured?: boolean;
};

/**
 * Faculty data mapped from IT-provided filenames in /public/faculty.
 * Subject fields are filled only where we have a confident match.
 */
export const facultyMembers: FacultyMember[] = [
  // Framed 3:4 display copies keep eye-lines consistent. Originals remain in /public/faculty.
  { id: 'abid-ali-umang', slug: 'abid-ali-umang', name: 'Abid Ali Umang', image: '/faculty/framed/Abid-Ali-Umang-framed.png?v=15', sourceImage: '/faculty/Abid-Ali-Umang.png', subject: 'Urdu', objectPosition: '50% 50%', featured: true },
  { id: 'adeel-jatoi', slug: 'adeel-jatoi', name: 'Adeel Jatoi', image: '/faculty/framed/Adeel-Jatoi-framed.png?v=15', sourceImage: '/faculty/Adeel Jatoi.png', subject: 'Mathematics', objectPosition: '50% 50%', featured: true },
  { id: 'adeel-paperwala', slug: 'adeel-paperwala', name: 'Adeel Paperwala', image: '/faculty/framed/Adeel-Paperwala-framed.png?v=15', sourceImage: '/faculty/Adeel Paperwala.png', subject: 'Accounting', objectPosition: '50% 50%', featured: true },
  { id: 'ahmed-bawany', slug: 'ahmed-bawany', name: 'Ahmed Bawany', image: '/faculty/framed/Ahmed-Bawany-framed.png?v=15', sourceImage: '/faculty/Ahmed Bawany.png', subject: 'Accounting', objectPosition: '50% 50%' },
  { id: 'ali-hassan', slug: 'ali-hassan', name: 'Ali Hassan', image: '/faculty/framed/Ali-Hassan-framed.png?v=15', sourceImage: '/faculty/Ali Hassan.png', subject: 'Business Studies', objectPosition: '50% 50%', featured: true },
  { id: 'anees-masood', slug: 'anees-masood', name: 'Anees Masood', image: '/faculty/framed/Anees-Masood-framed.png?v=15', sourceImage: '/faculty/Anees-Masood.png', subject: 'English', objectPosition: '50% 50%', featured: true },
  { id: 'asif-farooq', slug: 'asif-farooq', name: 'Asif Farooq', image: '/faculty/framed/Asif-Farooq-framed.png?v=15', sourceImage: '/faculty/Asif Farooq.png', subject: 'Economics', objectPosition: '50% 50%' },
  { id: 'babar-hussain', slug: 'babar-hussain', name: 'Babar Hussain', image: '/faculty/framed/Babar-Hussain-framed.png?v=15', sourceImage: '/faculty/Babar Hussain.png', subject: 'Physics', objectPosition: '50% 50%', featured: true },
  { id: 'fahad-asif', slug: 'fahad-asif', name: 'Fahad Asif', image: '/faculty/framed/Fahad-Asif-framed.png?v=15', sourceImage: '/faculty/Fahad Asif.png', subject: 'Urdu', objectPosition: '50% 50%' },
  {
    id: 'faizan-ahmed-faiz',
    slug: 'faizan-ahmed-faiz',
    name: 'Faizan Ahmed Faiz',
    image: '/faculty/framed/Faizan-Ahmed-Faiz-mirrored-framed.png?v=15',
    sourceImage: '/faculty/Faizan Ahmed Faiz.png',
    subject: null,
    objectPosition: '50% 50%',
  },
  { id: 'faizan-fazal', slug: 'faizan-fazal', name: 'Faizan Fazal', image: '/faculty/framed/Faizan-Fazal-framed.png?v=15', sourceImage: '/faculty/Faizan-Fazal.png', subject: 'Pakistan Studies', objectPosition: '50% 50%' },
  { id: 'ghazi-hassan', slug: 'ghazi-hassan', name: 'Ghazi Hassan', image: '/faculty/framed/Ghazi-Hassan-framed.png?v=15', sourceImage: '/faculty/Ghazi Hassan.png', subject: 'Chemistry', objectPosition: '50% 50%', featured: true },
  {
    id: 'haisam-javed',
    slug: 'haisam-javed',
    name: 'Haisam Javed',
    image: '/faculty/framed/Haisam-Javed-mirrored-framed.png?v=15',
    sourceImage: '/faculty/Haisam Javed.png',
    subject: null,
    objectPosition: '50% 50%',
  },
  {
    id: 'jalal-azam',
    slug: 'jalal-azam',
    name: 'Jalal Azam',
    image: '/faculty/framed/Jalal-Azam-mirrored-framed.png?v=15',
    sourceImage: '/faculty/Jalal Azam.png',
    subject: 'English',
    objectPosition: '50% 50%',
    featured: true,
  },
  {
    id: 'kamran-ghulam',
    slug: 'kamran-ghulam',
    name: 'Kamran Ghulam',
    image: '/faculty/framed/Kamran-Ghulam-framed.png?v=15',
    sourceImage: '/faculty/Kamran Ghulam.png',
    subject: null,
    objectPosition: '50% 50%',
  },
  { id: 'kashif-ismail', slug: 'kashif-ismail', name: 'Kashif Ismail', image: '/faculty/framed/Kashif-Ismail-framed.png?v=15', sourceImage: '/faculty/Kashif Ismail.png', subject: 'Chemistry', objectPosition: '50% 50%' },
  { id: 'khurram-ghazali', slug: 'khurram-ghazali', name: 'Khurram Ghazali', image: '/faculty/framed/Khurram-Ghazali-framed.png?v=15', sourceImage: '/faculty/Khurram Ghazali.png', subject: null, objectPosition: '50% 50%' },
  {
    id: 'm-ali-khan',
    slug: 'm-ali-khan',
    name: 'M. Ali Khan',
    image: '/faculty/framed/M-Ali-Khan-mirrored-framed.png?v=15',
    sourceImage: '/faculty/M Ali Khan.png',
    subject: 'Mathematics',
    objectPosition: '50% 50%',
  },
  {
    id: 'rehan-rehman',
    slug: 'rehan-rehman',
    name: 'Rehan Rehman',
    image: '/faculty/framed/Rehan-Rehman-mirrored-framed.png?v=15',
    sourceImage: '/faculty/Rehan Rehman.png',
    subject: null,
    objectPosition: '50% 50%',
  },
  { id: 'rohail-ahmed', slug: 'rohail-ahmed', name: 'Rohail Ahmed', image: '/faculty/framed/Rohail-Ahmed-framed.png?v=15', sourceImage: '/faculty/Rohail Ahmed.png', subject: null, objectPosition: '50% 50%' },
  { id: 'saad-pancha', slug: 'saad-pancha', name: 'Saad Pancha', image: '/faculty/framed/Saad-Pancha-framed.png?v=15', sourceImage: '/faculty/Saad Pancha.png', subject: 'Additional Mathematics', objectPosition: '50% 50%' },
  { id: 'saeed-surti', slug: 'saeed-surti', name: 'Saeed Surti', image: '/faculty/framed/Saeed-Surti-framed.png?v=15', sourceImage: '/faculty/Saeed Surti.png', subject: 'Business Studies', objectPosition: '50% 50%' },
  { id: 'sami-khatri', slug: 'sami-khatri', name: 'Sami Khatri', image: '/faculty/framed/Sami-Khatri-framed.png?v=15', sourceImage: '/faculty/Sami Khatri.png', subject: 'Computer Science', objectPosition: '50% 50%', featured: true },
  { id: 'samiullah-pathan', slug: 'samiullah-pathan', name: 'Samiullah Pathan', image: '/faculty/framed/Samiullah-Pathan-framed.png?v=15', sourceImage: '/faculty/Samiullah Pathan.png', subject: 'Sociology', objectPosition: '50% 50%' },
  { id: 'umer-soni', slug: 'umer-soni', name: 'Umer Soni', image: '/faculty/framed/Umer-Soni-framed.png?v=15', sourceImage: '/faculty/Umer Soni.png', subject: 'Biology', objectPosition: '50% 50%', featured: true },
  { id: 'usama-rasheed', slug: 'usama-rasheed', name: 'Usama Rasheed', image: '/faculty/framed/Usama-Rasheed-framed.png?v=15', sourceImage: '/faculty/Usama Rasheed.png', subject: 'Economics', objectPosition: '50% 50%' },
  { id: 'yahya-khan', slug: 'yahya-khan', name: 'Yahya Khan', image: '/faculty/framed/Yahya-Khan-framed.png?v=15', sourceImage: '/faculty/Yahya Khan.png', subject: 'Biology', objectPosition: '50% 50%' },
  { id: 'yousuf-panwala', slug: 'yousuf-panwala', name: 'Yousuf Panwala', image: '/faculty/framed/Yousuf-Panwala-framed.png?v=15', sourceImage: '/faculty/Yousuf Panwala.png', subject: 'Mathematics', objectPosition: '50% 50%', featured: true },
  { id: 'zafar-ali-khan', slug: 'zafar-ali-khan', name: 'Zafar Ali Khan', image: '/faculty/framed/Zafar-Ali-Khan-framed.png?v=15', sourceImage: '/faculty/Zafar Ali Khan.png', subject: 'Computer Science', objectPosition: '50% 50%' },
  { id: 'zain-merchant', slug: 'zain-merchant', name: 'Zain Merchant', image: '/faculty/framed/Zain-Merchant-framed.png?v=15', sourceImage: '/faculty/Zain Merchant.png', subject: 'Computer Science', objectPosition: '50% 50%' },
];

export const FACULTY_PREVIEW_COUNT = 8;

export function featuredFaculty() {
  const featured = facultyMembers.filter((member) => member.featured);
  if (featured.length >= FACULTY_PREVIEW_COUNT) return featured.slice(0, FACULTY_PREVIEW_COUNT);
  const remaining = facultyMembers.filter((member) => !member.featured);
  return [...featured, ...remaining].slice(0, FACULTY_PREVIEW_COUNT);
}

export function facultySubjects() {
  const set = new Set<string>();
  for (const member of facultyMembers) {
    if (member.subject) set.add(member.subject);
  }
  return [...set].sort((a, b) => a.localeCompare(b));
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
export const unmatchedFacultyImages = ['SKH.png'];

/** Filenames that appear to represent alternate versions of the same person. */
export const ambiguousFacultyImages = [
  'Ali Hassan - BS.png',
  'Jalal-Azam.png',
  'Yousuf-Panwala.png',
];

export const mirroredFacultyImages = [
  'Jalal Azam.png',
  'Faizan Ahmed Faiz.png',
  'Haisam Javed.png',
  'Rehan Rehman.png',
  'M Ali Khan.png',
];
