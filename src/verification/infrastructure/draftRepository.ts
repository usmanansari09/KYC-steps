import AsyncStorage from '@react-native-async-storage/async-storage';
import { KycApplication } from '../domain/types';

const STORAGE_KEY = 'burjx.kyc.draft.v2';

type StoredDraft = {
  schemaVersion: 2;
  application: KycApplication;
};

export async function readDraft(): Promise<KycApplication | null> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as StoredDraft;
    return parsed.schemaVersion === 2 ? parsed.application : null;
  } catch {
    return null;
  }
}

export async function saveDraft(application: KycApplication): Promise<void> {
  const payload: StoredDraft = { schemaVersion: 2, application };
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

export async function removeDraft(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

export const __draftStorageKey = STORAGE_KEY;
