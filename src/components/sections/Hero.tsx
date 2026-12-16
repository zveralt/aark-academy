import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PlaceholderChip, SampleChip } from '@/components/ui/Placeholder';
import { ProofStrip } from '@/components/sections/ProofStrip';
import { whatsappHref } from '@/data/contact';
import type { FacultyMember } from '@/data/faculty';
import { heroBatchLine, heroFaculty, teacherCountLabel } from '@/data/hero';

/** "/faculty/A B.webp?v=1" -> "/faculty/A%20B-360.webp?v=1" (the 360w cutout). */
function cutout360(src: string) {
  const m = src.match(/^(.*)\.webp(\?.*)?$/);
  return m ? `${encodeURI(m[1])}-360.webp${m[2] ?? ''}` : encodeURI(src);
}

/** Profile link: the teacher's own profile route. */
const profileHref = (member: FacultyMember) => `/faculty/teacher/${member.slug}`;

export function Hero() {
  const batch = heroBatchLine();

  return (
    <section id="home" className="relative overflow-hidden pb-16 pt-28 sm:pt-36 lg:pb-24 lg:pt-40">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute right-[-10%] top-[-20%] h-[38rem] w-[38rem] rounded-full bg-crimson/[0.07] blur-[120px] dark:bg-crimson/[0.12]" />
      </div>

      <div className="container-x">
        <div className="animate-fade-up flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-2">
          <span className="eyebrow">Online academy · Karachi</span>
          <a
            href="#fees"
            className="-my-2 inline-flex min-h-11 items-center gap-2.5 text-[0.8125rem] font-medium text-charcoal-700 dark:text-charcoal-200"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-crimson opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-crimson" />
            </span>
            {batch.placeholder ? (
              <span className="inline-flex flex-wrap items-center gap-1.5 rounded-md border border-dashed border-crimson-600/70 px-1.5 py-0.5">
                May/June 2027 batches start {batch.date} · {batch.seats}
                <PlaceholderChip />
              </span>
            ) : (
              <span className="link-underline">
                May/June 2027 batches start {batch.date}
                {batch.seats ? ` · ${batch.seats}` : ''}
              </span>
            )}
            {!batch.placeholder && batch.sample && (
              <SampleChip />
            )}
          </a>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-10 sm:mt-12 lg:grid-cols-12 lg:items-center lg:gap-x-12 lg:gap-y-10">
          {/* 1. Headline, lede, CTAs */}
          <div className="lg:col-span-7 lg:col-start-1 lg:row-start-1">
            <h1
              className="animate-fade-up font-display text-[clamp(2.6rem,6.2vw,5.75rem)] font-extrabold leading-[0.98] tracking-[-0.02em] text-charcoal-900 dark:text-white"
              style={{ animationDelay: '80ms' }}
            >
              {/* Fixed line breaks so "Karachi’s" never crowds "top" (read as "Karachi stop"). */}
              <span className="block">
                <span className="mr-[0.12em]">Karachi’s</span> top
              </span>{' '}
              <span className="block">O &amp; A Level</span> <span className="block">teachers.</span>{' '}
              <span className="block accent-serif text-[1.04em] tracking-[-0.01em] text-crimson">Live online.</span>
            </h1>
            <p className="animate-fade-up lede mt-6 max-w-xl sm:mt-8" style={{ animationDelay: '180ms' }}>
              Sir Khurram Hussain, Zain Merchant, Saeed Surti and {teacherCountLabel} Cambridge subject specialists, teaching live
              classes you can join from anywhere in Pakistan.
            </p>
            <div className="animate-fade-up mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap" style={{ animationDelay: '220ms' }}>
              <Button href="/contact?topic=admissions">Apply now</Button>
              <Button
                href={whatsappHref('Hi Aark, I want to know about classes and fees.')}
                variant="outline"
                target="_blank"
                rel="noopener noreferrer"
                icon={<MessageCircle aria-hidden className="h-4 w-4" />}
              >
                WhatsApp us
              </Button>
            </div>
          </div>

          {/* 2. Faces (right column on lg) */}
          <div className="animate-fade-up lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1" style={{ animationDelay: '260ms' }}>
            <ul className="grid grid-cols-3 gap-2 sm:gap-3">
              {heroFaculty.map((member, i) => (
                <li key={member.id}>
                  <Link
                    to={profileHref(member)}
                    className="faculty-portrait-stage group block rounded-xl ring-1 ring-charcoal-900/5 transition-transform duration-500 ease-premium motion-safe:hover:-translate-y-0.5 dark:ring-white/10 sm:rounded-2xl"
                  >
                    {member.image && (
                      <img
                        src={cutout360(member.image)}
                        alt=""
                        width={360}
                        height={480}
                        loading="eager"
                        decoding="async"
                        {...({ fetchpriority: i < 3 ? 'high' : 'auto' } as Record<string, string>)}
                        className="faculty-portrait-img"
                        style={
                          {
                            '--img-scale': member.frame.scale,
                            '--img-x': member.frame.x,
                            '--img-y': member.frame.y,
                          } as CSSProperties
                        }
                      />
                    )}
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#07101f] via-[#07101f]/80 to-transparent px-2 pb-2 pt-8 sm:px-3 sm:pb-3">
                      <span className="block text-[0.6875rem] font-semibold leading-tight text-white sm:text-[0.875rem]">{member.name}</span>
                      <span className="mt-0.5 block text-[0.5625rem] leading-tight text-white/75 sm:text-[0.75rem]">{member.subjects.join(' · ')}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to="/faculty"
              className="group mt-4 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-charcoal-900 transition-colors hover:text-crimson dark:text-white dark:hover:text-crimson-300"
            >
              Meet all {teacherCountLabel} teachers
              <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
            </Link>
          </div>

          {/* 3. Proof */}
          <div className="animate-fade-up lg:col-span-7 lg:col-start-1 lg:row-start-2" style={{ animationDelay: '320ms' }}>
            <ProofStrip />
          </div>
        </div>
      </div>
    </section>
  );
}
