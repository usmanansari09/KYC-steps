import { canMoveStatus, firstStepNeedingAttention, isServiceLocked } from '../src/verification/domain/workflow';

describe('KYC workflow rules', () => {
  it('allows only expected business transitions', () => {
    expect(canMoveStatus('not_started', 'draft')).toBe(true);
    expect(canMoveStatus('draft', 'submitted')).toBe(true);
    expect(canMoveStatus('submitted', 'approved')).toBe(true);
    expect(canMoveStatus('submitted', 'rejected')).toBe(true);
    expect(canMoveStatus('approved', 'draft')).toBe(false);
  });

  it('treats submitted and terminal statuses as service locked', () => {
    expect(isServiceLocked('submitted')).toBe(true);
    expect(isServiceLocked('approved')).toBe(true);
    expect(isServiceLocked('rejected')).toBe(true);
    expect(isServiceLocked('draft')).toBe(false);
  });

  it('routes requires_more_info to the first relevant step', () => {
    expect(firstStepNeedingAttention(['address.line1', 'document.documentNumber'])).toBe('address');
    expect(firstStepNeedingAttention(['document.documentNumber'])).toBe('document');
  });
});
