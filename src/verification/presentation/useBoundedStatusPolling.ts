import { useEffect, useRef } from 'react';
import { KycApplication } from '../domain/types';
import { isTerminal } from '../domain/workflow';

export const MAX_STATUS_POLLS = 5;
export const STATUS_POLL_INTERVAL_MS = 800;

type Args = {
  application: KycApplication;
  enabled: boolean;
  onPoll: () => Promise<KycApplication>;
  onResult: (application: KycApplication) => void;
  onError: (message: string) => void;
};

export function useBoundedStatusPolling({ application, enabled, onPoll, onResult, onError }: Args): void {
  const attempts = useRef(0);

  useEffect(() => {
    if (!enabled || application.status !== 'submitted') return;

    let cancelled = false;
    attempts.current = 0;

    const timer = setInterval(async () => {
      if (cancelled) return;
      attempts.current += 1;

      try {
        const next = await onPoll();
        if (cancelled) return;
        onResult(next);

        if (next.status === 'requires_more_info' || isTerminal(next.status) || attempts.current >= MAX_STATUS_POLLS) {
          clearInterval(timer);
        }
      } catch (error) {
        clearInterval(timer);
        onError(error instanceof Error ? error.message : 'POLLING_FAILED');
      }
    }, STATUS_POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [application.status, enabled, onError, onPoll, onResult]);
}
