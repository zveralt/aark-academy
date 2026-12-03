import { readEnv } from './env';
import { agentsFor, hasRetellApiKey } from './integrations/retell/config';
import { hasAdminAccess } from './lms/admin';
import { getLmsConfig } from './lms/client';
import { publicPortalUrl } from './lms/portal';
import { qualifications } from './tutor/syllabus';

function sameText(left: string, right: string) {
  if (left.length !== right.length) return false;
  let difference = 0;
  for (let index = 0; index < left.length; index += 1) {
    difference |= left.charCodeAt(index) ^ right.charCodeAt(index);
  }
  return difference === 0;
}

export function readinessReport() {
  const agents = qualifications.map((qualification) => {
    const configured = agentsFor(qualification.id);
    return {
      id: qualification.id,
      syllabusCode: qualification.syllabusCode,
      chat: Boolean(configured.chatAgentId),
      voice: Boolean(configured.voiceAgentId),
      knowledgeBase: configured.knowledgeBaseConfigured,
    };
  });
  const missing = [
    ['RETELL_API_KEY', hasRetellApiKey()],
    ...qualifications.flatMap((qualification) => [
      [qualification.chatEnv, Boolean(agentsFor(qualification.id).chatAgentId)],
      [qualification.voiceEnv, Boolean(agentsFor(qualification.id).voiceAgentId)],
      [qualification.knowledgeBaseEnv, agentsFor(qualification.id).knowledgeBaseConfigured],
    ]),
    ['LEARN360_API_BASE_URL', Boolean(readEnv('LEARN360_API_BASE_URL'))],
    ['LEARN360_AUTH_TOKEN', Boolean(readEnv('LEARN360_AUTH_TOKEN'))],
    ['LEARN360_PORTAL_URL', Boolean(publicPortalUrl())],
    ['LEARN360_ADMIN_USERNAME + LEARN360_ADMIN_PASSWORD', hasAdminAccess()],
    ['SUPABASE_URL', Boolean(readEnv('SUPABASE_URL'))],
    ['SUPABASE_SERVICE_ROLE_KEY', Boolean(readEnv('SUPABASE_SERVICE_ROLE_KEY'))],
  ].filter(([, present]) => !present).map(([name]) => name);

  return {
    retell: hasRetellApiKey(),
    agents,
    learn360: Boolean(getLmsConfig()),
    learn360Portal: Boolean(publicPortalUrl()),
    learn360Admin: hasAdminAccess(),
    supabase: Boolean(readEnv('SUPABASE_URL') && readEnv('SUPABASE_SERVICE_ROLE_KEY')),
    missing,
  };
}

export function handleReadiness(request: Request) {
  const configuredKey = readEnv('AARK_READINESS_KEY');
  const provided = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ?? '';
  if (!configuredKey || !sameText(provided, configuredKey)) {
    return new Response(JSON.stringify({ error: 'Not found.' }), {
      status: 404,
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
    });
  }
  return new Response(JSON.stringify(readinessReport()), {
    status: 200,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}
