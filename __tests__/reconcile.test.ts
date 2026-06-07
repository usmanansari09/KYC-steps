import { reconcileDraftWithService } from '../src/verification/domain/reconcile';
import { makeApplication } from '../src/test-support/builders';

describe('local draft and fake service reconciliation', () => {
  it('keeps a newer local draft while service is still draft', () => {
    const local = makeApplication({ updatedAt: '2026-06-01T12:00:00.000Z', personalInfo: { legalName: 'Local Edit', dateOfBirth: '1991-02-03', nationality: 'AE' } });
    const service = makeApplication({ updatedAt: '2026-06-01T08:00:00.000Z', personalInfo: { legalName: 'Old Service', dateOfBirth: '1991-02-03', nationality: 'AE' } });
    const result = reconcileDraftWithService(local, service);
    expect(result.decision).toBe('local_draft_authoritative');
    expect(result.application.personalInfo?.legalName).toBe('Local Edit');
  });

  it('prevents a local edit from overwriting a submitted service state', () => {
    const local = makeApplication({ updatedAt: '2026-06-01T12:00:00.000Z' });
    const service = makeApplication({ status: 'submitted', updatedAt: '2026-06-01T08:00:00.000Z' });
    const result = reconcileDraftWithService(local, service);
    expect(result.decision).toBe('service_authoritative');
    expect(result.application.status).toBe('submitted');
  });

  it('uses service status but routes editable data to first required field', () => {
    const local = makeApplication();
    const service = makeApplication({ status: 'requires_more_info', requiredFields: ['document.documentNumber'] });
    const result = reconcileDraftWithService(local, service);
    expect(result.decision).toBe('service_requested_more_info');
    expect(result.application.currentStep).toBe('document');
  });
});
