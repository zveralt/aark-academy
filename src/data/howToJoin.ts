/**
 * "How to join" stepper copy (homepage #how-to-join).
 * `art` picks the small inline-SVG animation for each step.
 * TODO: confirm steps 2 and 4 with admissions — who makes first contact, and exactly
 * which resources (notes, past papers, recorded lectures) the Learn360 portal includes.
 */
export type JoinArt = 'form' | 'chat' | 'class' | 'portal';
export type JoinStep = { title: string; body: string; art: JoinArt };

export const howToJoin = {
  eyebrow: 'How to join',
  title: 'Four steps from curious',
  titleAccent: 'to enrolled.',
  ctaHref: '/student-portal',
  ctaLabel: 'Start step 1',
  steps: [
    {
      title: 'Register',
      body: 'Create your Aark student account and choose the Cambridge qualification and subject you want to study.',
      art: 'form',
    },
    {
      title: 'We contact you',
      body: 'Our admissions team reaches out to answer your questions and confirm the batch that suits you.',
      art: 'chat',
    },
    {
      title: 'First class',
      body: 'Step into a live online classroom — ask, discuss and work through problems alongside your teacher.',
      art: 'class',
    },
    {
      title: 'You’re in',
      body: 'Once Learn360 confirms enrolment, your classes, course material and the AI Tutor all live in the Student Portal.',
      art: 'portal',
    },
  ] satisfies JoinStep[],
};
