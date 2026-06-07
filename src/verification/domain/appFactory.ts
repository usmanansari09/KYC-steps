import { KycApplication } from './types';

export const APPLICATION_ID = 'kyc-local-session-001';

export function nowIso(): string {
  return new Date().toISOString();
}

export function createBlankApplication(): KycApplication {
  return {
    id: APPLICATION_ID,
    status: 'not_started',
    currentStep: 'personal_info',
    updatedAt: nowIso()
  };
}

export function stamp(application: KycApplication): KycApplication {
  return { ...application, updatedAt: nowIso() };
}
