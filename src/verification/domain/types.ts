export type KycStatus =
  | 'not_started'
  | 'draft'
  | 'submitted'
  | 'requires_more_info'
  | 'approved'
  | 'rejected';

export type KycStep = 'personal_info' | 'address' | 'document' | 'review' | 'status';

export type KycRequiredField =
  | 'personalInfo.legalName'
  | 'personalInfo.dateOfBirth'
  | 'personalInfo.nationality'
  | 'address.country'
  | 'address.city'
  | 'address.line1'
  | 'document.type'
  | 'document.documentNumber';

export type IdentityDocumentType = 'passport' | 'national_id' | 'drivers_license';

export interface KycApplication {
  id: string;
  status: KycStatus;
  currentStep: KycStep;
  personalInfo?: {
    legalName: string;
    dateOfBirth: string;
    nationality: string;
  };
  address?: {
    country: string;
    city: string;
    line1: string;
  };
  document?: {
    type: IdentityDocumentType;
    documentNumber: string;
  };
  rejectionReason?: string;
  requiredFields?: KycRequiredField[];
  updatedAt: string;
}

export type ValidationIssue = {
  field: KycRequiredField;
  message: string;
};

export type ValidationResult = {
  ok: boolean;
  issues: ValidationIssue[];
};

export type ReconciliationDecision = {
  application: KycApplication;
  decision:
    | 'service_authoritative'
    | 'local_draft_authoritative'
    | 'service_requested_more_info'
    | 'service_newer_draft'
    | 'no_local_draft';
  reason: string;
};

export type ServiceScenario = 'happy_path' | 'more_info' | 'rejection' | 'transient_failure';
