import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';

export function AiTutorBand() {
  return (
    <section className="pb-8">
      <div className="container-x">
        <Reveal className="grid grid-cols-1 items-end gap-10 border-y border-charcoal-900/10 py-16 dark:border-white/10 lg:grid-cols-12 lg:py-24">
          <div className="lg:col-span-7">
            <span className="eyebrow">AI Tutor</span>
            <h2 className="h-section mt-6">
              A tutor that answers from{' '}
              <span className="accent-serif text-crimson">approved material.</span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="lede">
              Mathematics tutoring stays inside the syllabus the student selects:
              O Level, IGCSE, or AS & A Level. Each course has its own tutor.
            </p>
            <div className="mt-8">
              <Button href="/ai-tutor" variant="secondary">
                See the tutor
              </Button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
