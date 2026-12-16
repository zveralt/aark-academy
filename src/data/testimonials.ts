/**
 * Student testimonials shown on the homepage.
 *
 * TODO(owner): replace the placeholders with REAL testimonials only. The section renders while it has
 * entries; `placeholder: true` cards show the PLACEHOLDER chip.
 * Each REAL entry needs written consent from the student (or a parent if under 18) on file.
 *
 * Fields:
 * - quote: the student's own words, lightly edited for spelling only.
 * - name:  how the student agreed to be credited (e.g. "Ayesha K." — initials are fine).
 * - role:  qualification and city, e.g. "O Level student · Lahore".
 *
 * Never invent quotes, names or grades here.
 */
import { TAG_SAMPLES, USE_SAMPLES, demoTestimonials } from './demoContent';
export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  /** Grade achieved, e.g. "A*" (verified only). */
  grade?: string;
  /** Who wrote it: drives the Parent / Student tabs. Defaults to student. */
  audience?: 'student' | 'parent';
  /** Overall rating out of 5 the reviewer gave (verified only). */
  rating?: number;
  /** Optional per-area ratings out of 5, shown under the quote. */
  scores?: { label: string; value: number }[];
  /** True until replaced by a real, consented testimonial. */
  placeholder?: boolean;
  /** Invented sample review: rendered with a visible "Sample" tag. */
  sample?: boolean;
};

const placeholderEntry: Testimonial = {
  quote: '[Student’s own words about their result and teacher]',
  name: '[Student name or initials]',
  role: '[O Level · Subject · A* · 2026]',
  placeholder: true,
};

/** Sample reviews (tagged "Sample" on the live site) until real ones are added; see demoContent.ts. */
export const testimonials: Testimonial[] = USE_SAMPLES
  ? demoTestimonials.map((t) => ({ ...t, sample: TAG_SAMPLES }))
  : [placeholderEntry, { ...placeholderEntry }, { ...placeholderEntry }];
