/**
 * Learn360 is Aark's LMS. Students, parents, teachers and admins all sign in on Learn360's own
 * login page (it routes each account type to the right dashboard). Same tab, no handoff:
 * Learn360 keeps its session in its own browser storage, so the website cannot sign anyone in.
 * Accounts are created on the website (home Register form → /api/lms/register).
 * Visible text always calls it "Aark Portal".
 */
export const LMS_URL = 'https://aark-academy.learn360lms.com';
export const LMS_LOGIN = `${LMS_URL}/account/login`;
export const LMS_FORGOT_PASSWORD = `${LMS_URL}/account/forgot-password`;
/** Where "Apply now" buttons send people: the lead form on /contact. */
export const SIGNUP_HREF = '/contact?topic=programs#inquiry';
