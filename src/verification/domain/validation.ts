import { KycApplication, KycRequiredField, KycStep, ValidationIssue, ValidationResult } from './types';

const required = (value?: string) => Boolean(value?.trim());

const messages: Record<KycRequiredField, string> = {
  'personalInfo.legalName': 'Enter the legal name exactly as it appears on the identity document.',
  'personalInfo.dateOfBirth': 'Enter date of birth.',
  'personalInfo.nationality': 'Enter nationality.',
  'address.country': 'Enter country of residence.',
  'address.city': 'Enter city.',
  'address.line1': 'Enter address line 1.',
  'document.type': 'Choose a document type.',
  'document.documentNumber': 'Enter document number.'
};

function issue(field: KycRequiredField): ValidationIssue {
  return { field, message: messages[field] };
}

export function validateStep(step: KycStep, app: KycApplication): ValidationResult {
  const issues: ValidationIssue[] = [];

  if (step === 'personal_info') {
    if (!required(app.personalInfo?.legalName)) issues.push(issue('personalInfo.legalName'));
    if (!required(app.personalInfo?.dateOfBirth)) issues.push(issue('personalInfo.dateOfBirth'));
    if (!required(app.personalInfo?.nationality)) issues.push(issue('personalInfo.nationality'));
  }

  if (step === 'address') {
    if (!required(app.address?.country)) issues.push(issue('address.country'));
    if (!required(app.address?.city)) issues.push(issue('address.city'));
    if (!required(app.address?.line1)) issues.push(issue('address.line1'));
  }

  if (step === 'document') {
    if (!required(app.document?.type)) issues.push(issue('document.type'));
    if (!required(app.document?.documentNumber)) issues.push(issue('document.documentNumber'));
  }

  if (step === 'review') {
    issues.push(
      ...validateStep('personal_info', app).issues,
      ...validateStep('address', app).issues,
      ...validateStep('document', app).issues
    );
  }

  return { ok: issues.length === 0, issues };
}

export function messageForField(result: ValidationResult, field: KycRequiredField): string | undefined {
  return result.issues.find((item) => item.field === field)?.message;
}
