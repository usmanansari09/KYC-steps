import React, { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { createBlankApplication, stamp } from '../domain/appFactory';
import { KycApplication, KycStep } from '../domain/types';
import { validateStep } from '../domain/validation';
import { nextStep } from '../domain/workflow';
import { reconcileDraftWithService } from '../domain/reconcile';
import { fetchKycApplication, pollKycStatus, saveKycDraft, submitKycApplication } from '../infrastructure/fakeKycGateway';
import { readDraft, removeDraft, saveDraft } from '../infrastructure/draftRepository';
import { initialKycScreenState, kycReducer, KycScreenState } from './kycReducer';
import { useBoundedStatusPolling } from './useBoundedStatusPolling';

type KycContextValue = {
  state: KycScreenState;
  saveAndContinue: (patch: Partial<KycApplication>, next?: KycStep) => Promise<boolean>;
  saveOnly: (patch: Partial<KycApplication>) => Promise<boolean>;
  submit: () => Promise<void>;
  retrySubmit: () => Promise<void>;
  resetToDraftAfterRejection: () => Promise<void>;
};

const KycContext = createContext<KycContextValue | undefined>(undefined);

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'UNEXPECTED_ERROR';
}

export function KycProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(kycReducer, initialKycScreenState);

  const boot = useCallback(async () => {
    dispatch({ type: 'boot_started' });
    try {
      const [local, service] = await Promise.all([readDraft(), fetchKycApplication()]);
      const reconciliation = reconcileDraftWithService(local, service);
      dispatch({ type: 'boot_finished', reconciliation });
    } catch (error) {
      dispatch({ type: 'operation_failed', error: errorMessage(error) });
    }
  }, []);

  useEffect(() => {
    void boot();
  }, [boot]);

  const persistApplication = useCallback(async (application: KycApplication) => {
    await saveDraft(application);
    return saveKycDraft(application);
  }, []);

  const saveOnly = useCallback(async (patch: Partial<KycApplication>) => {
    const merged = stamp({
      ...state.application,
      ...patch,
      status: state.application.status === 'not_started' ? 'draft' : state.application.status
    });

    dispatch({ type: 'save_started' });
    try {
      const saved = await persistApplication(merged);
      dispatch({ type: 'save_finished', application: saved });
      return true;
    } catch (error) {
      dispatch({ type: 'operation_failed', error: errorMessage(error) });
      return false;
    }
  }, [persistApplication, state.application]);

  const saveAndContinue = useCallback(async (patch: Partial<KycApplication>, explicitNextStep?: KycStep) => {
    const candidate = stamp({
      ...state.application,
      ...patch,
      status: state.application.status === 'not_started' ? 'draft' : state.application.status,
      currentStep: explicitNextStep ?? nextStep(state.application.currentStep)
    });
    const validation = validateStep(state.application.currentStep, candidate);
    dispatch({ type: 'validation_result', validation });

    if (!validation.ok) return false;

    dispatch({ type: 'save_started' });
    try {
      const saved = await persistApplication(candidate);
      dispatch({ type: 'save_finished', application: saved });
      return true;
    } catch (error) {
      dispatch({ type: 'operation_failed', error: errorMessage(error) });
      return false;
    }
  }, [persistApplication, state.application]);

  const submit = useCallback(async () => {
    const reviewValidation = validateStep('review', state.application);
    dispatch({ type: 'validation_result', validation: reviewValidation });
    if (!reviewValidation.ok) return;

    dispatch({ type: 'submit_started' });
    try {
      await saveDraft(state.application);
      const submitted = await submitKycApplication(state.application.id);
      dispatch({ type: 'submit_finished', application: submitted });
    } catch (error) {
      dispatch({ type: 'operation_failed', error: errorMessage(error) });
    }
  }, [state.application]);

  const retrySubmit = useCallback(async () => {
    await submit();
  }, [submit]);

  const resetToDraftAfterRejection = useCallback(async () => {
    const freshDraft = stamp({
      ...createBlankApplication(),
      personalInfo: state.application.personalInfo,
      address: state.application.address,
      document: state.application.document,
      status: 'draft'
    });
    await saveDraft(freshDraft);
    const saved = await saveKycDraft(freshDraft);
    dispatch({ type: 'save_finished', application: saved });
  }, [state.application]);

  const onPoll = useCallback(async () => {
    dispatch({ type: 'poll_started' });
    return pollKycStatus();
  }, []);

  const onPollResult = useCallback(async (application: KycApplication) => {
    if (application.status === 'approved' || application.status === 'rejected') {
      await removeDraft();
    }
    dispatch({ type: 'poll_finished', application });
  }, []);

  const onPollError = useCallback((message: string) => {
    dispatch({ type: 'operation_failed', error: message });
  }, []);

  useBoundedStatusPolling({
    application: state.application,
    enabled: true,
    onPoll,
    onResult: onPollResult,
    onError: onPollError
  });

  const value = useMemo<KycContextValue>(() => ({
    state,
    saveAndContinue,
    saveOnly,
    submit,
    retrySubmit,
    resetToDraftAfterRejection
  }), [resetToDraftAfterRejection, retrySubmit, saveAndContinue, saveOnly, state, submit]);

  return <KycContext.Provider value={value}>{children}</KycContext.Provider>;
}

export function useKyc(): KycContextValue {
  const value = useContext(KycContext);
  if (!value) throw new Error('useKyc must be used inside KycProvider');
  return value;
}
