import { createBlankApplication } from '../domain/appFactory';
import { KycApplication, ReconciliationDecision, ValidationResult } from '../domain/types';

export type KycScreenState = {
  application: KycApplication;
  loading: boolean;
  saving: boolean;
  submitting: boolean;
  polling: boolean;
  error?: string;
  lastValidation?: ValidationResult;
  reconciliation?: ReconciliationDecision;
};

export const initialKycScreenState: KycScreenState = {
  application: createBlankApplication(),
  loading: false,
  saving: false,
  submitting: false,
  polling: false
};

type Action =
  | { type: 'boot_started' }
  | { type: 'boot_finished'; reconciliation: ReconciliationDecision }
  | { type: 'operation_failed'; error: string }
  | { type: 'save_started' }
  | { type: 'save_finished'; application: KycApplication }
  | { type: 'submit_started' }
  | { type: 'submit_finished'; application: KycApplication }
  | { type: 'poll_started' }
  | { type: 'poll_finished'; application: KycApplication }
  | { type: 'validation_result'; validation: ValidationResult }
  | { type: 'clear_error' };

export function kycReducer(state: KycScreenState, action: Action): KycScreenState {
  switch (action.type) {
    case 'boot_started':
      return { ...state, loading: true, error: undefined };
    case 'boot_finished':
      return {
        ...state,
        loading: false,
        application: action.reconciliation.application,
        reconciliation: action.reconciliation
      };
    case 'save_started':
      return { ...state, saving: true, error: undefined };
    case 'save_finished':
      return { ...state, saving: false, application: action.application };
    case 'submit_started':
      return { ...state, submitting: true, error: undefined };
    case 'submit_finished':
      return { ...state, submitting: false, application: action.application };
    case 'poll_started':
      return { ...state, polling: true, error: undefined };
    case 'poll_finished':
      return { ...state, polling: false, application: action.application };
    case 'validation_result':
      return { ...state, lastValidation: action.validation };
    case 'operation_failed':
      return { ...state, loading: false, saving: false, submitting: false, polling: false, error: action.error };
    case 'clear_error':
      return { ...state, error: undefined };
    default:
      return state;
  }
}
