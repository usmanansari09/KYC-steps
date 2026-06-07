import { MAX_STATUS_POLLS, STATUS_POLL_INTERVAL_MS } from '../src/verification/presentation/useBoundedStatusPolling';

describe('bounded polling policy', () => {
  it('uses finite polling limits', () => {
    expect(MAX_STATUS_POLLS).toBeGreaterThan(0);
    expect(MAX_STATUS_POLLS).toBeLessThanOrEqual(5);
    expect(STATUS_POLL_INTERVAL_MS).toBeGreaterThan(0);
  });
});
