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
export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  /** True until replaced by a real, consented testimonial. */
  placeholder?: boolean;
};

const placeholderEntry: Testimonial = {
  quote: '[Student’s own words about their result and teacher]',
  name: '[Student name or initials]',
  role: '[O Level · Subject · A* · 2026]',
  placeholder: true,
};

export const testimonials: Testimonial[] = [placeholderEntry, { ...placeholderEntry }, { ...placeholderEntry }];
