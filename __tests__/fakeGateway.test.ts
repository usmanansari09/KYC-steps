import { __resetFakeGateway, pollKycStatus, saveKycDraft, submitKycApplication } from '../src/verification/infrastructure/fakeKycGateway';
import { APPLICATION_ID } from '../src/verification/domain/appFactory';
import { makeApplication } from '../src/test-support/builders';

describe('fake KYC gateway', () => {
  beforeEach(() => __resetFakeGateway());

  it('approves deterministic happy-path submissions', async () => {
    await saveKycDraft(makeApplication({ document: { type: 'passport', documentNumber: 'APPROVE' } }));
    await submitKycApplication(APPLICATION_ID);
    await pollKycStatus();
    await expect(pollKycStatus()).resolves.toMatchObject({ status: 'approved' });
  });

  it('rejects deterministic rejection submissions', async () => {
    await saveKycDraft(makeApplication({ document: { type: 'passport', documentNumber: 'REJECT' } }));
    await submitKycApplication(APPLICATION_ID);
    await pollKycStatus();
    await expect(pollKycStatus()).resolves.toMatchObject({ status: 'rejected' });
  });

  it('routes more-info submissions to address first', async () => {
    await saveKycDraft(makeApplication({ document: { type: 'passport', documentNumber: 'MOREINFO' } }));
    await submitKycApplication(APPLICATION_ID);
    await pollKycStatus();
    const app = await pollKycStatus();
    expect(app.status).toBe('requires_more_info');
    expect(app.currentStep).toBe('address');
  });

  it('exposes a retryable fake service failure', async () => {
    await saveKycDraft(makeApplication({ document: { type: 'passport', documentNumber: 'NETWORK_ERROR' } }));
    await expect(submitKycApplication(APPLICATION_ID)).rejects.toThrow('NETWORK_ERROR');
    await expect(submitKycApplication(APPLICATION_ID)).resolves.toMatchObject({ status: 'submitted' });
  });
});
