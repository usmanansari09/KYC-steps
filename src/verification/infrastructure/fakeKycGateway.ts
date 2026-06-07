import { APPLICATION_ID, createBlankApplication, nowIso, stamp } from '../domain/appFactory';
import { firstStepNeedingAttention } from '../domain/workflow';
import { KycApplication, ServiceScenario } from '../domain/types';

let serviceApplication: KycApplication = createBlankApplication();
let scenario: ServiceScenario = 'happy_path';
let pollCount = 0;
let transientFailureConsumed = false;

const delay = (ms = 120) => new Promise((resolve) => setTimeout(resolve, ms));

function sanitizePatch(patch: Partial<KycApplication>): Partial<KycApplication> {
  const { rejectionReason, requiredFields, ...safeEditablePatch } = patch;
  return safeEditablePatch;
}

function scenarioFromDocumentNumber(documentNumber?: string): ServiceScenario {
  const normalized = documentNumber?.trim().toUpperCase();
  if (normalized === 'MOREINFO') return 'more_info';
  if (normalized === 'REJECT') return 'rejection';
  if (normalized === 'NETWORK_ERROR') return 'transient_failure';
  return 'happy_path';
}

export async function fetchKycApplication(): Promise<KycApplication> {
  await delay();
  return serviceApplication;
}

export async function saveKycDraft(patch: Partial<KycApplication>): Promise<KycApplication> {
  await delay();

  if (serviceApplication.status === 'submitted' || serviceApplication.status === 'approved' || serviceApplication.status === 'rejected') {
    return serviceApplication;
  }

  const next: KycApplication = {
    ...serviceApplication,
    ...sanitizePatch(patch),
    id: serviceApplication.id || APPLICATION_ID,
    status: 'draft',
    updatedAt: nowIso()
  };

  serviceApplication = next;
  scenario = scenarioFromDocumentNumber(next.document?.documentNumber);
  return serviceApplication;
}

export async function submitKycApplication(applicationId: string): Promise<KycApplication> {
  await delay();

  if (applicationId !== serviceApplication.id) {
    throw new Error('KYC_APPLICATION_NOT_FOUND');
  }

  if (scenario === 'transient_failure' && !transientFailureConsumed) {
    transientFailureConsumed = true;
    throw new Error('NETWORK_ERROR');
  }

  pollCount = 0;
  serviceApplication = stamp({ ...serviceApplication, status: 'submitted', currentStep: 'status' });
  return serviceApplication;
}

export async function pollKycStatus(): Promise<KycApplication> {
  await delay();

  if (serviceApplication.status !== 'submitted') {
    return serviceApplication;
  }

  pollCount += 1;
  if (pollCount < 2) return serviceApplication;

  if (scenario === 'more_info') {
    serviceApplication = stamp({
      ...serviceApplication,
      status: 'requires_more_info',
      currentStep: firstStepNeedingAttention(['address.line1', 'document.documentNumber']),
      requiredFields: ['address.line1', 'document.documentNumber']
    });
    return serviceApplication;
  }

  if (scenario === 'rejection') {
    serviceApplication = stamp({
      ...serviceApplication,
      status: 'rejected',
      currentStep: 'status',
      rejectionReason: 'Document could not be verified by the simulated reviewer.'
    });
    return serviceApplication;
  }

  serviceApplication = stamp({ ...serviceApplication, status: 'approved', currentStep: 'status' });
  return serviceApplication;
}

export function __resetFakeGateway(seed?: Partial<KycApplication>): void {
  serviceApplication = { ...createBlankApplication(), ...seed };
  scenario = scenarioFromDocumentNumber(serviceApplication.document?.documentNumber);
  pollCount = 0;
  transientFailureConsumed = false;
}
