import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Button, Body, Field, InlineNotice } from '../components/Primitives';
import { StepShell } from '../components/StepShell';
import { IdentityDocumentType } from '../domain/types';
import { messageForField } from '../domain/validation';
import { useKyc } from './KycController';

type Props = NativeStackScreenProps<RootStackParamList, 'Document'>;

const options: IdentityDocumentType[] = ['passport', 'national_id', 'drivers_license'];

export function DocumentScreen({ navigation }: Props) {
  const { state, saveAndContinue } = useKyc();
  const [type, setType] = useState<IdentityDocumentType>(state.application.document?.type ?? 'passport');
  const [documentNumber, setDocumentNumber] = useState(state.application.document?.documentNumber ?? '');

  useEffect(() => {
    setType(state.application.document?.type ?? 'passport');
    setDocumentNumber(state.application.document?.documentNumber ?? '');
  }, [state.application.document?.documentNumber, state.application.document?.type]);

  async function continueFlow() {
    const ok = await saveAndContinue({ document: { type, documentNumber } }, 'review');
    if (ok) navigation.navigate('Review');
  }

  return (
    <StepShell step="document" title="Document details" subtitle="No photo upload is required; the fake service uses deterministic document-number scenarios.">
      <InlineNotice tone="warning">Use APPROVE, MOREINFO, REJECT, or NETWORK_ERROR as document number to test outcomes.</InlineNotice>
      <View style={{ gap: 8 }}>
        <Body>Document type</Body>
        {options.map((item) => (
          <Pressable key={item} onPress={() => setType(item)} style={{ padding: 12, borderRadius: 12, borderWidth: 1, borderColor: item === type ? '#0F766E' : '#E5E7EB' }}>
            <Text>{item.replace('_', ' ')}</Text>
          </Pressable>
        ))}
      </View>
      <Field label="Document number" value={documentNumber} onChangeText={setDocumentNumber} autoCapitalize="characters" error={messageForField(state.lastValidation ?? { ok: true, issues: [] }, 'document.documentNumber')} />
      <Button variant="secondary" onPress={() => navigation.goBack()}>Back</Button>
      <Button disabled={state.saving} onPress={continueFlow}>{state.saving ? 'Saving...' : 'Review application'}</Button>
    </StepShell>
  );
}
