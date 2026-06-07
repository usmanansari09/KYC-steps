import { APPLICATION_ID } from '../verification/domain/appFactory';
import { KycApplication } from '../verification/domain/types';

export function makeApplication(overrides: Partial<KycApplication> = {}): KycApplication {
  return {
    id: APPLICATION_ID,
    status: 'draft',
    currentStep: 'review',
    personalInfo: {
      legalName: 'Aisha Khan',
      dateOfBirth: '1991-02-03',
      nationality: 'AE'
    },
    address: {
      country: 'UAE',
      city: 'Dubai',
      line1: 'DIFC Gate Avenue'
    },
    document: {
      type: 'passport',
      documentNumber: 'APPROVE'
    },
    updatedAt: '2026-06-01T08:00:00.000Z',
    ...overrides
  };
}
