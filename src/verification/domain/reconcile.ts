import { firstStepNeedingAttention, isServiceLocked } from './workflow';
import { KycApplication, ReconciliationDecision } from './types';

export function reconcileDraftWithService(
  localDraft: KycApplication | null,
  serviceApp: KycApplication
): ReconciliationDecision {
  if (!localDraft) {
    return {
      application: serviceApp,
      decision: 'no_local_draft',
      reason: 'No local draft exists, so the local fake service state is used.'
    };
  }

  if (isServiceLocked(serviceApp.status)) {
    return {
      application: serviceApp,
      decision: 'service_authoritative',
      reason: 'Submitted and terminal service statuses cannot be overwritten by a local draft.'
    };
  }

  if (serviceApp.status === 'requires_more_info') {
    return {
      application: {
        ...localDraft,
        ...serviceApp,
        currentStep: firstStepNeedingAttention(serviceApp.requiredFields)
      },
      decision: 'service_requested_more_info',
      reason: 'The service requires extra information; preserve editable draft values and route to the first requested field.'
    };
  }

  const localTime = Date.parse(localDraft.updatedAt);
  const serviceTime = Date.parse(serviceApp.updatedAt);

  if (serviceApp.status === 'draft' && localTime > serviceTime) {
    return {
      application: localDraft,
      decision: 'local_draft_authoritative',
      reason: 'Local draft is newer while the service remains in draft.'
    };
  }

  return {
    application: serviceApp,
    decision: 'service_newer_draft',
    reason: 'The service draft is at least as recent as the local draft.'
  };
}
