import { readEnv } from '../../env.js';
import { getQualification, qualifications, type QualificationId } from '../../tutor/syllabus.js';

export type QualificationAgents = {
  id: QualificationId;
  chatAgentId: string | null;
  voiceAgentId: string | null;
  knowledgeBaseConfigured: boolean;
};

export function hasRetellApiKey() {
  return Boolean(readEnv('RETELL_API_KEY'));
}

export function getRetellApiKey() {
  return readEnv('RETELL_API_KEY');
}

export function agentsFor(id: QualificationId): QualificationAgents {
  const qualification = getQualification(id);
  if (!qualification) {
    throw new Error('Unknown qualification.');
  }
  return {
    id,
    chatAgentId: readEnv(qualification.chatEnv) ?? null,
    voiceAgentId: readEnv(qualification.voiceEnv) ?? null,
    knowledgeBaseConfigured: Boolean(readEnv(qualification.knowledgeBaseEnv)),
  };
}

export function retellStatus() {
  return {
    configured: hasRetellApiKey(),
    qualifications: qualifications.map((qualification) => {
      const agents = agentsFor(qualification.id);
      return {
        id: qualification.id,
        name: qualification.name,
        shortName: qualification.shortName,
        syllabusCode: qualification.syllabusCode,
        chat: Boolean(agents.chatAgentId),
        voice: Boolean(agents.voiceAgentId),
        knowledgeBase: agents.knowledgeBaseConfigured,
        topics: qualification.topics.map((topic) => ({
          id: topic.id,
          name: topic.name,
          summary: topic.summary,
        })),
      };
    }),
  };
}
