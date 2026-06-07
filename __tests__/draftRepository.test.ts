import AsyncStorage from '@react-native-async-storage/async-storage';
import { readDraft, removeDraft, saveDraft } from '../src/verification/infrastructure/draftRepository';
import { makeApplication } from '../src/test-support/builders';

describe('local draft repository', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('resumes from the last known step', async () => {
    await saveDraft(makeApplication({ currentStep: 'document' }));
    await expect(readDraft()).resolves.toMatchObject({ currentStep: 'document' });
  });

  it('clears recoverable draft data after terminal state cleanup', async () => {
    await saveDraft(makeApplication());
    await removeDraft();
    await expect(readDraft()).resolves.toBeNull();
  });
});
