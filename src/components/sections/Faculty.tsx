import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { featuredFaculty } from '@/data/faculty';

function FacultyPreviewCard({
  name,
  subject,
  image,
  objectPosition,
}: {
  name: string;
  subject: string | null;
  image: string;
  objectPosition?: string;
}) {
  return (
    <article className="group rounded-[1.1rem] border border-charcoal-900/10 bg-white/80 p-3 shadow-[0_20px_50px_-42px_rgba(16,20,24,0.45)] transition-[transform,border-color,box-shadow] duration-500 ease-premium motion-safe:hover:-translate-y-1.5 motion-safe:hover:border-crimson/35 motion-safe:hover:shadow-[0_24px_70px_-42px_rgba(237,41,71,0.28)] dark:border-white/10 dark:bg-charcoal-900/80">
      <div className="relative overflow-hidden rounded-[0.8rem] bg-charcoal-900/5 dark:bg-charcoal-800">
        <img
          src={image}
          alt={`Portrait of ${name}`}
          className="aspect-[3/4] w-full object-cover transition-transform duration-700 ease-premium motion-safe:group-hover:scale-[1.035]"
          style={objectPosition ? { objectPosition } : undefined}
          loading="lazy"
          decoding="async"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal-950/35 via-transparent to-transparent opacity-70" />
        <span className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-crimson transition-transform duration-500 ease-premium group-hover:scale-x-100" />
      </div>
      <div className="px-1 pb-2 pt-4">
        <h3 className="font-display text-[1.05rem] font-semibold tracking-[-0.02em] text-charcoal-900 dark:text-white sm:text-[1.2rem]">
          {name}
        </h3>
        <p className="mt-1 text-[0.82rem] text-charcoal-500 dark:text-charcoal-300">
          {subject || 'Subject specialisation to be published'}
        </p>
      </div>
    </article>
  );
}

export function Faculty() {
  const members = featuredFaculty();

  return (
    <section id="faculty" className="section-y">
      <div className="container-x">
        <Reveal className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <span className="eyebrow">MEET THE EDUCATORS</span>
            <h2 className="h-section mt-6">
              The People Behind Your{' '}
              <span className="accent-serif text-crimson">Progress.</span>
            </h2>
          </div>
          <div className="space-y-6 lg:col-span-5 lg:justify-self-end">
            <p className="lede max-w-md">
              Meet the educators bringing subject expertise, academic guidance and
              a commitment to student development to Aark Academy.
            </p>
            <Button href="/faculty" variant="outline" className="!h-11">
              Meet Our Faculty
            </Button>
          </div>
        </Reveal>

        <div className="mt-14 grid grid-cols-2 gap-4 sm:gap-6 lg:mt-20 lg:grid-cols-4">
          {members.map((member, i) => (
            <Reveal key={member.id} delay={i * 70}>
              <FacultyPreviewCard
                name={member.name}
                subject={member.subject}
                image={member.image}
                objectPosition={member.objectPosition}
              />
            </Reveal>
          ))}
        </div>

        <Reveal delay={220} className="mt-10 flex justify-center lg:mt-12">
          <Link
            to="/faculty"
            className="group inline-flex items-center gap-2 text-[0.9rem] font-medium text-charcoal-700 transition-colors hover:text-crimson dark:text-charcoal-200 dark:hover:text-crimson-300"
          >
            View full faculty directory
            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-premium group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
