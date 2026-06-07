import { validateStep } from '../src/verification/domain/validation';
import { makeApplication } from '../src/test-support/builders';

describe('step validation', () => {
  it('requires each personal information field', () => {
    const result = validateStep('personal_info', makeApplication({ personalInfo: { legalName: '', dateOfBirth: '', nationality: '' } }));
    expect(result.ok).toBe(false);
    expect(result.issues.map((issue) => issue.field)).toEqual([
      'personalInfo.legalName',
      'personalInfo.dateOfBirth',
      'personalInfo.nationality'
    ]);
  });

  it('validates the review step across all editable sections', () => {
    const result = validateStep('review', makeApplication({ address: { country: '', city: 'Dubai', line1: '' } }));
    expect(result.ok).toBe(false);
    expect(result.issues.map((issue) => issue.field)).toContain('address.country');
    expect(result.issues.map((issue) => issue.field)).toContain('address.line1');
  });
});
