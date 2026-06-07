import { KycRequiredField, KycStatus, KycStep } from './types';

export const orderedSteps: KycStep[] = ['personal_info', 'address', 'document', 'review', 'status'];

const transitionMatrix: Readonly<Record<KycStatus, readonly KycStatus[]>> = {
  not_started: ['draft'],
  draft: ['submitted', 'requires_more_info'],
  submitted: ['requires_more_info', 'approved', 'rejected'],
  requires_more_info: ['draft', 'submitted', 'approved', 'rejected'],
  approved: [],
  rejected: ['draft']
};

export function canMoveStatus(from: KycStatus, to: KycStatus): boolean {
  return transitionMatrix[from].includes(to);
}

export function isTerminal(status: KycStatus): boolean {
  return status === 'approved' || status === 'rejected';
}

export function isServiceLocked(status: KycStatus): boolean {
  return status === 'submitted' || status === 'approved' || status === 'rejected';
}

export function nextStep(step: KycStep): KycStep {
  const current = orderedSteps.indexOf(step);
  return orderedSteps[Math.min(current + 1, orderedSteps.length - 1)] ?? 'status';
}

export function previousStep(step: KycStep): KycStep {
  const current = orderedSteps.indexOf(step);
  return orderedSteps[Math.max(current - 1, 0)] ?? 'personal_info';
}

export function stepForField(field: KycRequiredField): KycStep {
  if (field.startsWith('personalInfo.')) return 'personal_info';
  if (field.startsWith('address.')) return 'address';
  if (field.startsWith('document.')) return 'document';
  return 'review';
}

export function firstStepNeedingAttention(fields?: readonly KycRequiredField[]): KycStep {
  return fields?.length ? stepForField(fields[0]) : 'review';
}
