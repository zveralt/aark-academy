/**
 * Student testimonials shown on the homepage.
 *
 * TODO: add REAL testimonials only — the section stays hidden while this array is empty.
 * Each entry needs written consent from the student (or a parent if under 18) on file.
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
};

export const testimonials: Testimonial[] = [];
