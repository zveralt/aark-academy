export type TutorMessage = {
  role: 'tutor' | 'student';
  content: string;
};

export type VoiceConnection = {
  callId: string;
  /** Signed call id for reading this call's live transcript. */
  callToken: string;
  accessToken: string;
  transport?: 'gateway' | 'livekit';
  iceServers: Array<{ urls: string | string[]; username?: string; credential?: string }>;
  expiresAt: number | null;
};
