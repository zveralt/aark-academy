import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  ClipboardList,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
type Profile = Record<string, string>;
type Category = { id: string; title: string };
type Batch = {
  id: string;
  title: string;
  summary: string;
  status: string;
  starts: string;
  ends: string;
  courseId: string;
  courseTitle: string;
};
type PortalSection = 'dashboard' | 'qualifications' | 'courses' | 'enrol';

const fieldClass =
  'mt-2 w-full rounded-2xl border border-charcoal-900/10 bg-offwhite px-4 py-3.5 text-[0.9375rem] text-charcoal-900 outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-charcoal-400 focus-visible:border-crimson/50 focus-visible:ring-2 focus-visible:ring-crimson/15 dark:border-white/10 dark:bg-charcoal-900 dark:text-white dark:placeholder:text-charcoal-400';

const navItems: { id: PortalSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'qualifications', label: 'Qualifications', icon: GraduationCap },
  { id: 'courses', label: 'Courses', icon: BookOpen },
  { id: 'enrol', label: 'Enrolment', icon: ClipboardList },
];

function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-charcoal-900/[0.06] dark:bg-white/[0.06] ${className}`} />;
}

function Surface({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-[1.5rem] border border-charcoal-900/10 bg-white p-6 shadow-[0_18px_50px_-36px_rgba(16,20,24,0.45)] dark:border-white/10 dark:bg-charcoal-900 sm:p-8 ${className}`}
    >
      {children}
    </section>
  );
}

export function StudentPortalPage() {
  const [searchParams] = useSearchParams();
  const intentCourseId = searchParams.get('courseId') || '';
  const intentBatchId = searchParams.get('batchId') || '';
  const intentMode = searchParams.get('mode') === 'register' ? 'register' : searchParams.get('mode') === 'login' ? 'login' : '';
  const hasEnrolIntent = searchParams.get('intent') === 'enrol' || Boolean(intentBatchId || intentCourseId);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [profile, setProfile] = useState<Profile>({});
  const [portalUrl, setPortalUrl] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedBatch, setSelectedBatch] = useState(intentBatchId);
  const [catalogError, setCatalogError] = useState('');
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(false);
  const [checked, setChecked] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>(intentMode || 'login');
  const [section, setSection] = useState<PortalSection>(hasEnrolIntent ? 'enrol' : 'dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [registerForm, setRegisterForm] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    mobile: '',
    password: '',
    city: 'Karachi',
  });

  useEffect(() => {
    document.title = 'Student Portal — Aark Academy';
    Promise.all([
      fetch('/api/lms/session').then((response) => response.json()),
      fetch('/api/lms/portal').then((response) => response.json()),
      fetch('/api/lms/categories').then((response) => response.json()),
    ])
      .then(([session, portal, categoryData]) => {
        setPortalUrl(typeof portal?.url === 'string' ? portal.url : null);
        setCategories(Array.isArray(categoryData?.categories) ? categoryData.categories : []);
        if (categoryData?.error) setCatalogError(categoryData.error);
        if (session?.authenticated) {
          setAuthenticated(true);
          setProfile(session.profile ?? {});
          if (hasEnrolIntent) setSection('enrol');
        } else if (intentMode) {
          setMode(intentMode);
        }
      })
      .catch(() => setError('The student portal could not be checked.'))
      .finally(() => setChecked(true));
  }, [hasEnrolIntent, intentMode]);

  useEffect(() => {
    if (intentBatchId) setSelectedBatch(intentBatchId);
  }, [intentBatchId]);

  useEffect(() => {
    let cancelled = false;
    setCatalogLoading(true);
    const query = selectedCategory ? `?categoryId=${encodeURIComponent(selectedCategory)}` : '';
    fetch(`/api/lms/batches${query}`)
      .then((response) => response.json())
      .then((data) => {
        if (cancelled) return;
        setBatches(Array.isArray(data?.batches) ? data.batches : []);
        if (data?.error) setCatalogError(data.error);
        else setCatalogError('');
      })
      .catch(() => {
        if (!cancelled) setCatalogError('Learn360 did not return courses and batches.');
      })
      .finally(() => {
        if (!cancelled) setCatalogLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCategory]);

  useEffect(() => {
    if (!batches.length) return;
    if (intentBatchId && batches.some((batch) => batch.id === intentBatchId)) {
      setSelectedBatch(intentBatchId);
      return;
    }
    if (intentCourseId) {
      const match = batches.find((batch) => batch.courseId === intentCourseId);
      if (match) setSelectedBatch(match.id);
    }
  }, [batches, intentBatchId, intentCourseId]);

  const courses = useMemo(() => {
    const map = new Map<string, { id: string; title: string; batches: Batch[] }>();
    for (const batch of batches) {
      const key = batch.courseId || batch.courseTitle || batch.id;
      const existing = map.get(key);
      if (existing) existing.batches.push(batch);
      else map.set(key, { id: key, title: batch.courseTitle || batch.title, batches: [batch] });
    }
    return [...map.values()];
  }, [batches]);

  const intentBatch = useMemo(
    () => batches.find((batch) => batch.id === (selectedBatch || intentBatchId)),
    [batches, intentBatchId, selectedBatch],
  );

  async function onLogin(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/lms/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Sign-in failed.');
        return;
      }
      setAuthenticated(true);
      setProfile(data?.profile ?? {});
      setPassword('');
      setSection(hasEnrolIntent ? 'enrol' : 'dashboard');
      setNotice(
        hasEnrolIntent
          ? 'Signed in. Review the selected batch below and request enrolment when ready.'
          : 'Signed in. Course delivery continues in the Learn360 learning portal.',
      );
    } catch {
      setError('Learn360 could not be reached.');
    } finally {
      setPending(false);
    }
  }

  async function onRegister(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/lms/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerForm),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Account creation failed.');
        return;
      }
      setNotice(
        hasEnrolIntent
          ? 'Account created in Learn360. Sign in to continue enrolment for your selected course.'
          : 'Account created in Learn360. Sign in with those credentials.',
      );
      setMode('login');
      setUsername(registerForm.username);
    } catch {
      setError('Learn360 could not be reached.');
    } finally {
      setPending(false);
    }
  }

  async function onEnrol(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/lms/enrol', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userID: profile.id,
          productVariantID: selectedBatch,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setError(data?.error || 'Enrolment failed.');
        return;
      }
      setNotice('Learn360 confirmed the enrolment.');
    } catch {
      setError('Learn360 could not be reached.');
    } finally {
      setPending(false);
    }
  }

  async function logout() {
    await fetch('/api/lms/session', { method: 'DELETE' });
    setAuthenticated(false);
    setProfile({});
    setNotice('');
    setError('');
    setSection('dashboard');
    setMobileNavOpen(false);
  }

  function goTo(next: PortalSection) {
    setSection(next);
    setMobileNavOpen(false);
  }

  const name = [profile.firstName, profile.lastName].filter(Boolean).join(' ') || profile.name || profile.username;
  const greeting = name ? `Welcome back, ${name}` : 'Welcome to your student portal';

  if (!checked) {
    return (
      <div className="container-x py-24 sm:py-28">
        <div className="mx-auto max-w-xl space-y-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="relative overflow-hidden pb-24 pt-36 sm:pb-28 sm:pt-40 lg:pt-44">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(30,77,140,0.10),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(237,41,71,0.08),transparent_50%)]" />
        <div className="container-x relative grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <aside className="flex flex-col lg:col-span-5">
            <div>
              <p className="label-caps text-crimson-600 dark:text-crimson-400">Student portal</p>
              <h1 className="mt-4 font-display text-[2.35rem] font-bold leading-[1.05] tracking-[-0.04em] text-charcoal-900 sm:text-5xl dark:text-white">
                Your learning home{' '}
                <span className="accent-serif text-crimson">at Aark.</span>
              </h1>
              <p className="mt-5 max-w-md text-lede text-charcoal-600 dark:text-charcoal-200">
                Sign in with your Learn360 credentials to browse live qualifications and batches, then continue lessons in the Learn360 portal.
              </p>
            </div>
            <div className="mt-10 hidden rounded-[1.5rem] border border-white/10 bg-charcoal-900 p-7 text-white lg:block">
              <p className="label-caps text-crimson-600 dark:text-crimson-400">Also available</p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em]">AI Mathematics Tutor</h2>
              <p className="mt-3 body-copy text-white/80">
                Syllabus-bound tutoring for O Level 4024, IGCSE 0580, and AS & A Level 9709.
              </p>
              <Link
                to="/ai-tutor"
                className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[0.875rem] font-medium text-charcoal-900 transition-transform duration-300 hover:-translate-y-0.5"
              >
                <Sparkles className="h-4 w-4 text-crimson" aria-hidden />
                Open the tutor
              </Link>
            </div>
          </aside>

          <div className="lg:col-span-7">
            <Surface className="mx-auto max-w-xl border-charcoal-900/10 bg-white shadow-[0_24px_60px_-40px_rgba(16,20,24,0.55)] dark:border-white/10 dark:bg-charcoal-900 lg:mx-0 lg:max-w-none">
              <div className="flex gap-2 rounded-full border border-charcoal-900/10 p-1 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => { setMode('login'); setError(''); setNotice(''); }}
                  className={`h-11 flex-1 rounded-full text-[0.8125rem] font-medium transition-colors ${mode === 'login' ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900' : 'text-charcoal-600 hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:text-white'}`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('register'); setError(''); setNotice(''); }}
                  className={`h-11 flex-1 rounded-full text-[0.8125rem] font-medium transition-colors ${mode === 'register' ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900' : 'text-charcoal-600 hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:text-white'}`}
                >
                  Create account
                </button>
              </div>

              {hasEnrolIntent && (
                <div className="mt-6 rounded-2xl border border-azure-500/20 bg-azure-500/[0.06] px-4 py-3 text-[0.875rem] text-charcoal-700 dark:text-charcoal-200">
                  <p className="font-medium text-charcoal-900 dark:text-white">Course selection saved</p>
                  <p className="mt-1">
                    {intentBatch
                      ? `${intentBatch.courseTitle || 'Course'} · ${intentBatch.title}`
                      : intentCourseId
                        ? `Course ${intentCourseId}${intentBatchId ? ` · batch ${intentBatchId}` : ''}`
                        : 'Your selected course will be ready for enrolment after you sign in.'}
                  </p>
                </div>
              )}

              {mode === 'login' ? (
                <form onSubmit={onLogin} className="mt-8 space-y-5">
                  <div>
                    <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">Welcome back</h2>
                    <p className="mt-2 text-[0.875rem] leading-relaxed text-charcoal-600 dark:text-charcoal-200">
                      Use your Learn360 username, email, or mobile number.
                    </p>
                  </div>
                  <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
                    Username, email, or mobile
                    <input
                      className={fieldClass}
                      autoComplete="username"
                      value={username}
                      onChange={(event) => setUsername(event.target.value)}
                      required
                    />
                  </label>
                  <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
                    Password
                    <span className="relative mt-2 block">
                      <input
                        className={`${fieldClass} mt-0 pr-12`}
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        required
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-charcoal-400 hover:text-charcoal-700 dark:hover:text-white"
                        onClick={() => setShowPassword((value) => !value)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </span>
                  </label>
                  {error && <p className="rounded-2xl bg-crimson/8 px-4 py-3 text-[0.875rem] text-crimson" role="alert">{error}</p>}
                  {notice && <p className="rounded-2xl bg-azure-50 px-4 py-3 text-[0.875rem] text-azure-800 dark:bg-azure-900/30 dark:text-azure-100">{notice}</p>}
                  <button
                    type="submit"
                    disabled={pending}
                    className="inline-flex h-12 w-full items-center justify-center rounded-full bg-crimson-600 px-6 text-[0.875rem] font-medium text-white shadow-[0_12px_30px_-14px_rgba(237,41,71,0.7)] transition-[transform,background-color] duration-300 hover:-translate-y-0.5 hover:bg-crimson-600 disabled:opacity-50"
                  >
                    {pending ? 'Signing in…' : 'Sign in to Aark'}
                  </button>
                </form>
              ) : (
                <form onSubmit={onRegister} className="mt-8 space-y-4">
                  <div>
                    <h2 className="font-display text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">Create a student account</h2>
                    <p className="mt-2 text-[0.875rem] leading-relaxed text-charcoal-600 dark:text-charcoal-200">
                      Registration uses Learn360’s admin-authenticated create-user endpoint. The server refuses the request if that token is not configured.
                    </p>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
                      First name
                      <input className={fieldClass} value={registerForm.firstName} onChange={(event) => setRegisterForm((current) => ({ ...current, firstName: event.target.value }))} required />
                    </label>
                    <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
                      Last name
                      <input className={fieldClass} value={registerForm.lastName} onChange={(event) => setRegisterForm((current) => ({ ...current, lastName: event.target.value }))} required />
                    </label>
                  </div>
                  <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
                    Username
                    <input className={fieldClass} value={registerForm.username} onChange={(event) => setRegisterForm((current) => ({ ...current, username: event.target.value }))} required />
                  </label>
                  <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
                    Email
                    <input className={fieldClass} type="email" value={registerForm.email} onChange={(event) => setRegisterForm((current) => ({ ...current, email: event.target.value }))} required />
                  </label>
                  <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
                    Mobile
                    <input className={fieldClass} value={registerForm.mobile} onChange={(event) => setRegisterForm((current) => ({ ...current, mobile: event.target.value }))} required />
                  </label>
                  <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
                    City
                    <input className={fieldClass} value={registerForm.city} onChange={(event) => setRegisterForm((current) => ({ ...current, city: event.target.value }))} />
                  </label>
                  <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
                    Password
                    <span className="relative mt-2 block">
                      <input
                        className={`${fieldClass} mt-0 pr-12`}
                        type={showRegisterPassword ? 'text' : 'password'}
                        value={registerForm.password}
                        onChange={(event) => setRegisterForm((current) => ({ ...current, password: event.target.value }))}
                        required
                        minLength={4}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center text-charcoal-400 hover:text-charcoal-700 dark:hover:text-white"
                        onClick={() => setShowRegisterPassword((value) => !value)}
                        aria-label={showRegisterPassword ? 'Hide password' : 'Show password'}
                      >
                        {showRegisterPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </span>
                  </label>
                  {error && <p className="rounded-2xl bg-crimson/8 px-4 py-3 text-[0.875rem] text-crimson" role="alert">{error}</p>}
                  {notice && <p className="rounded-2xl bg-azure-50 px-4 py-3 text-[0.875rem] text-azure-800 dark:bg-azure-900/30 dark:text-azure-100">{notice}</p>}
                  <button
                    type="submit"
                    disabled={pending}
                    className="inline-flex h-12 w-full items-center justify-center rounded-full bg-crimson-600 px-6 text-[0.875rem] font-medium text-white disabled:opacity-50"
                  >
                    {pending ? 'Creating…' : 'Create student account'}
                  </button>
                </form>
              )}
            </Surface>
            <div className="mt-6 lg:hidden">
              <Link to="/ai-tutor" className="inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-medium text-azure-700 dark:text-azure-300">
                <Sparkles className="h-4 w-4" aria-hidden />
                Open the AI Mathematics Tutor
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative pb-24 pt-36 sm:pb-28 sm:pt-40 lg:pt-44">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(30,77,140,0.08),transparent_45%)]" />
      <div className="container-x relative">
        <div className="mb-6 flex items-center justify-between gap-4 lg:hidden">
          <div>
            <p className="label-caps text-crimson-600 dark:text-crimson-400">Student portal</p>
            <p className="mt-1 font-display text-xl font-semibold text-charcoal-900 dark:text-white">{name || 'Learn360 account'}</p>
          </div>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-charcoal-900/12 dark:border-white/12"
            onClick={() => setMobileNavOpen((value) => !value)}
            aria-expanded={mobileNavOpen}
            aria-label="Toggle student navigation"
          >
            {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-[15.5rem_minmax(0,1fr)] xl:grid-cols-[16.5rem_minmax(0,1fr)]">
          <aside className={`${mobileNavOpen ? 'block' : 'hidden'} lg:block`}>
            <div className="sticky top-28 space-y-4 rounded-[1.5rem] border border-charcoal-900/10 bg-white p-4 shadow-[0_18px_50px_-36px_rgba(16,20,24,0.45)] dark:border-white/10 dark:bg-charcoal-900">
              <div className="hidden px-2 pb-2 pt-1 lg:block">
                <p className="label-caps text-crimson-600 dark:text-crimson-400">Aark Academy</p>
                <p className="mt-2 truncate font-display text-lg font-semibold text-charcoal-900 dark:text-white">{name || 'Student'}</p>
                {profile.email && <p className="mt-1 truncate caption text-charcoal-500">{profile.email}</p>}
              </div>
              <nav className="space-y-1" aria-label="Student portal">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goTo(item.id)}
                      className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left text-[0.875rem] font-medium transition-colors ${
                        active
                          ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                          : 'text-charcoal-600 hover:bg-charcoal-900/[0.04] dark:text-charcoal-300 dark:hover:bg-white/[0.05]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden />
                      {item.label}
                    </button>
                  );
                })}
                <Link
                  to="/ai-tutor"
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-[0.875rem] font-medium text-azure-700 hover:bg-azure-50 dark:text-azure-300 dark:hover:bg-azure-900/20"
                >
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden />
                  AI Mathematics Tutor
                </Link>
                {portalUrl ? (
                  <a
                    href={portalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-[0.875rem] font-medium text-charcoal-600 hover:bg-charcoal-900/[0.04] dark:text-charcoal-300 dark:hover:bg-white/[0.05]"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden />
                    Learning Portal
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-[0.875rem] font-medium text-charcoal-600 hover:bg-charcoal-900/[0.04] dark:text-charcoal-300 dark:hover:bg-white/[0.05]"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden />
                  Log out
                </button>
              </nav>
            </div>
          </aside>

          <div className="min-w-0 space-y-6">
            {(notice || error) && (
              <div className="space-y-3">
                {notice && <p className="rounded-2xl border border-azure-200 bg-azure-50 px-4 py-3 text-[0.875rem] text-azure-900 dark:border-azure-800 dark:bg-azure-900/20 dark:text-azure-100">{notice}</p>}
                {error && <p className="rounded-2xl border border-crimson/20 bg-crimson/8 px-4 py-3 text-[0.875rem] text-crimson" role="alert">{error}</p>}
              </div>
            )}

            {section === 'dashboard' && (
              <>
                <Surface>
                  <p className="label-caps text-crimson-600 dark:text-crimson-400">Dashboard</p>
                  <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.035em] text-charcoal-900 sm:text-4xl dark:text-white">
                    {greeting}
                  </h1>
                  <p className="mt-3 max-w-2xl body-copy text-charcoal-500">
                    Browse qualifications and batches returned by Learn360, request enrolment when authorised, and open the external learning portal for lessons and assessments.
                  </p>
                  {profile.id && <p className="mt-4 caption text-charcoal-400">Learn360 user {profile.id}</p>}
                </Surface>

                <div className="grid gap-6 md:grid-cols-2">
                  <Surface className="bg-gradient-to-br from-azure-600 to-charcoal-900 text-white dark:from-azure-700 dark:to-charcoal-950">
                    <p className="label-caps text-azure-200">AI-powered learning</p>
                    <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em]">AI Mathematics Tutor</h2>
                    <p className="mt-3 body-copy text-white/75">
                      Aark’s syllabus-bound mathematics assistant for O Level, IGCSE, and AS & A Level.
                    </p>
                    <Link
                      to="/ai-tutor"
                      className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[0.875rem] font-medium text-charcoal-900 transition-transform duration-300 hover:-translate-y-0.5"
                    >
                      <Sparkles className="h-4 w-4 text-azure-600" aria-hidden />
                      Start tutoring
                    </Link>
                  </Surface>

                  <Surface>
                    <p className="label-caps text-azure-600 dark:text-azure-300">Learning portal</p>
                    <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">Continue on Learn360</h2>
                    <p className="mt-3 body-copy text-charcoal-500">
                      Lessons, materials, and assessments are delivered in the Learn360 portal. Signing in here does not automatically sign you into Learn360.
                    </p>
                    {portalUrl ? (
                      <a
                        href={portalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-charcoal-900 px-5 text-[0.875rem] font-medium text-white dark:bg-white dark:text-charcoal-900"
                      >
                        Open Learn360
                        <ExternalLink className="h-4 w-4" aria-hidden />
                      </a>
                    ) : (
                      <p className="mt-6 caption text-charcoal-500">Learn360 portal URL is not configured.</p>
                    )}
                  </Surface>
                </div>

                <div className="grid gap-6 sm:grid-cols-3">
                  <Surface className="sm:col-span-1">
                    <p className="caption text-charcoal-500">Qualifications</p>
                    <p className="mt-2 font-display text-3xl font-semibold text-charcoal-900 dark:text-white">{categories.length}</p>
                    <button type="button" onClick={() => goTo('qualifications')} className="mt-4 text-[0.875rem] font-medium text-crimson">
                      View all
                    </button>
                  </Surface>
                  <Surface className="sm:col-span-1">
                    <p className="caption text-charcoal-500">Courses shown</p>
                    <p className="mt-2 font-display text-3xl font-semibold text-charcoal-900 dark:text-white">{courses.length}</p>
                    <button type="button" onClick={() => goTo('courses')} className="mt-4 text-[0.875rem] font-medium text-crimson">
                      Browse courses
                    </button>
                  </Surface>
                  <Surface className="sm:col-span-1">
                    <p className="caption text-charcoal-500">Batches shown</p>
                    <p className="mt-2 font-display text-3xl font-semibold text-charcoal-900 dark:text-white">{batches.length}</p>
                    <button type="button" onClick={() => goTo('enrol')} className="mt-4 text-[0.875rem] font-medium text-crimson">
                      Enrolment
                    </button>
                  </Surface>
                </div>
              </>
            )}

            {section === 'qualifications' && (
              <Surface>
                <p className="label-caps text-crimson-600 dark:text-crimson-400">Qualifications</p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">Live from Learn360</h2>
                <p className="mt-2 body-copy text-charcoal-500">Filter courses by the qualification categories returned by the LMS.</p>
                {catalogError && <p className="mt-4 text-[0.875rem] text-crimson">{catalogError}</p>}
                {!catalogError && categories.length === 0 && (
                  <p className="mt-6 body-copy text-charcoal-500">Learn360 returned no qualifications.</p>
                )}
                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => { setSelectedCategory(''); goTo('courses'); }}
                    className={`rounded-[1.25rem] border p-5 text-left transition-colors ${selectedCategory === '' ? 'border-azure-500 bg-azure-50 dark:bg-azure-900/20' : 'border-charcoal-900/10 hover:border-charcoal-900/25 dark:border-white/10'}`}
                  >
                    <p className="font-display text-xl font-semibold text-charcoal-900 dark:text-white">All qualifications</p>
                    <p className="mt-2 caption text-charcoal-500">Show every batch Learn360 returns.</p>
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => { setSelectedCategory(category.id); goTo('courses'); }}
                      className={`rounded-[1.25rem] border p-5 text-left transition-colors ${selectedCategory === category.id ? 'border-azure-500 bg-azure-50 dark:bg-azure-900/20' : 'border-charcoal-900/10 hover:border-charcoal-900/25 dark:border-white/10'}`}
                    >
                      <p className="font-display text-xl font-semibold text-charcoal-900 dark:text-white">{category.title}</p>
                      <p className="mt-2 caption text-charcoal-500">Open courses in this qualification</p>
                    </button>
                  ))}
                </div>
              </Surface>
            )}

            {section === 'courses' && (
              <Surface>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="label-caps text-crimson-600 dark:text-crimson-400">Courses and batches</p>
                    <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">Course discovery</h2>
                    <p className="mt-2 body-copy text-charcoal-500">Titles, status, and dates come from Learn360. Nothing here is invented.</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('')}
                      className={`rounded-full px-3 py-1.5 text-[0.8125rem] font-medium ${selectedCategory === '' ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900' : 'border border-charcoal-900/10 dark:border-white/10'}`}
                    >
                      All
                    </button>
                    {categories.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => setSelectedCategory(category.id)}
                        className={`rounded-full px-3 py-1.5 text-[0.8125rem] font-medium ${selectedCategory === category.id ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900' : 'border border-charcoal-900/10 dark:border-white/10'}`}
                      >
                        {category.title}
                      </button>
                    ))}
                  </div>
                </div>

                {catalogLoading && (
                  <div className="mt-8 space-y-4">
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                    <Skeleton className="h-28 w-full" />
                  </div>
                )}
                {!catalogLoading && catalogError && <p className="mt-6 text-[0.875rem] text-crimson">{catalogError}</p>}
                {!catalogLoading && !catalogError && courses.length === 0 && (
                  <div className="mt-8 rounded-[1.25rem] border border-dashed border-charcoal-900/15 px-6 py-12 text-center dark:border-white/15">
                    <BookOpen className="mx-auto h-8 w-8 text-charcoal-300" aria-hidden />
                    <p className="mt-4 body-copy text-charcoal-500">No courses or batches matched this filter.</p>
                  </div>
                )}
                {!catalogLoading && courses.length > 0 && (
                  <div className="mt-8 space-y-4">
                    {courses.map((course) => (
                      <article key={course.id} className="rounded-[1.25rem] border border-charcoal-900/10 p-5 dark:border-white/10 sm:p-6">
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h3 className="font-display text-xl font-semibold text-charcoal-900 dark:text-white">{course.title}</h3>
                            <p className="mt-1 caption text-charcoal-500">{course.batches.length} batch{course.batches.length === 1 ? '' : 'es'} available</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedBatch(course.batches[0]?.id ?? '');
                              goTo('enrol');
                            }}
                            className="inline-flex h-10 items-center rounded-full border border-charcoal-900/12 px-4 text-[0.8125rem] font-medium dark:border-white/12"
                          >
                            Enrol options
                          </button>
                        </div>
                        <ul className="mt-5 space-y-3 border-t border-charcoal-900/8 pt-4 dark:border-white/8">
                          {course.batches.map((batch) => (
                            <li key={batch.id} className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                              <div>
                                <p className="text-[0.9375rem] font-medium text-charcoal-900 dark:text-white">{batch.title}</p>
                                {batch.summary ? <p className="caption text-charcoal-500">{batch.summary}</p> : null}
                              </div>
                              <p className="caption text-charcoal-400">
                                {[batch.status, batch.starts && `Starts ${batch.starts.slice(0, 10)}`, batch.ends && `Ends ${batch.ends.slice(0, 10)}`]
                                  .filter(Boolean)
                                  .join(' · ')}
                              </p>
                            </li>
                          ))}
                        </ul>
                      </article>
                    ))}
                  </div>
                )}
              </Surface>
            )}

            {section === 'enrol' && (
              <Surface>
                <p className="label-caps text-crimson-600 dark:text-crimson-400">Enrolment</p>
                <h2 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-charcoal-900 dark:text-white">Request a batch place</h2>
                <p className="mt-2 max-w-2xl body-copy text-charcoal-500">
                  Enrolment uses Learn360’s documented admin endpoint. This site only confirms success when Learn360 accepts the request.
                </p>
                {hasEnrolIntent && (
                  <div className="mt-6 rounded-2xl border border-azure-500/20 bg-azure-500/[0.06] px-4 py-3 text-[0.875rem] text-charcoal-700 dark:text-charcoal-200">
                    <p className="font-medium text-charcoal-900 dark:text-white">Selected from course catalogue</p>
                    <p className="mt-1">
                      {intentBatch
                        ? `${intentBatch.courseTitle || 'Course'} · ${intentBatch.title}`
                        : 'Your course selection is preserved. Choose the matching batch below if it is not pre-selected.'}
                    </p>
                  </div>
                )}
                {error && (
                  <div className="mt-6 rounded-2xl border border-crimson/20 bg-crimson/5 px-4 py-3 text-[0.875rem] text-crimson" role="alert">
                    <p className="font-medium">Registration pending</p>
                    <p className="mt-1 text-charcoal-700 dark:text-charcoal-200">{error}</p>
                  </div>
                )}
                {notice && (
                  <p className="mt-6 rounded-2xl bg-azure-50 px-4 py-3 text-[0.875rem] text-azure-800 dark:bg-azure-900/30 dark:text-azure-100">
                    {notice}
                  </p>
                )}
                {!profile.id && (
                  <p className="mt-6 body-copy text-charcoal-500">
                    Learn360 did not return a user id in the login payload, so enrolment cannot be submitted from this portal.
                  </p>
                )}
                {profile.id && (
                  <form onSubmit={onEnrol} className="mt-8 max-w-xl space-y-5">
                    <label className="block text-[0.875rem] font-medium text-charcoal-900 dark:text-white">
                      Batch / product variant
                      <span className="relative mt-2 block">
                        <select
                          className={`${fieldClass} mt-0 h-12 appearance-none pr-11 leading-none`}
                          value={selectedBatch}
                          onChange={(event) => setSelectedBatch(event.target.value)}
                          required
                        >
                          <option value="">Select a batch</option>
                          {batches.map((batch) => (
                            <option key={batch.id} value={batch.id}>
                              {batch.courseTitle ? `${batch.courseTitle} — ${batch.title}` : batch.title}
                            </option>
                          ))}
                        </select>
                        <span className="pointer-events-none absolute inset-y-0 right-0 flex w-11 items-center justify-center text-charcoal-400 dark:text-white/55" aria-hidden>
                          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </span>
                      </span>
                    </label>
                    <button
                      type="submit"
                      disabled={pending || !selectedBatch}
                      className="inline-flex h-12 items-center justify-center rounded-full bg-crimson-600 px-6 text-[0.875rem] font-medium text-white disabled:opacity-50"
                    >
                      {pending ? 'Submitting…' : 'Request enrolment'}
                    </button>
                  </form>
                )}
                <p className="mt-8 caption text-charcoal-400">
                  Lessons, progress, assessments, certificates, and payment history are not part of the supplied Learn360 API document for this site.
                </p>
              </Surface>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
