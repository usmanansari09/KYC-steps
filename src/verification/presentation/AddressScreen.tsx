import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Button, Field } from '../components/Primitives';
import { StepShell } from '../components/StepShell';
import { messageForField } from '../domain/validation';
import { useKyc } from './KycController';

type Props = NativeStackScreenProps<RootStackParamList, 'Address'>;

export function AddressScreen({ navigation }: Props) {
  const { state, saveAndContinue } = useKyc();
  const [country, setCountry] = useState(state.application.address?.country ?? '');
  const [city, setCity] = useState(state.application.address?.city ?? '');
  const [line1, setLine1] = useState(state.application.address?.line1 ?? '');

  useEffect(() => {
    setCountry(state.application.address?.country ?? '');
    setCity(state.application.address?.city ?? '');
    setLine1(state.application.address?.line1 ?? '');
  }, [state.application.address?.city, state.application.address?.country, state.application.address?.line1]);

  async function continueFlow() {
    const ok = await saveAndContinue({ address: { country, city, line1 } }, 'document');
    if (ok) navigation.navigate('Document');
  }

  return (
    <StepShell step="address" title="Residential address" subtitle="Address fields are validated locally and saved as a recoverable draft.">
      <Field label="Country" value={country} onChangeText={setCountry} error={messageForField(state.lastValidation ?? { ok: true, issues: [] }, 'address.country')} />
      <Field label="City" value={city} onChangeText={setCity} error={messageForField(state.lastValidation ?? { ok: true, issues: [] }, 'address.city')} />
      <Field label="Address line 1" value={line1} onChangeText={setLine1} error={messageForField(state.lastValidation ?? { ok: true, issues: [] }, 'address.line1')} />
      <Button variant="secondary" onPress={() => navigation.goBack()}>Back</Button>
      <Button disabled={state.saving} onPress={continueFlow}>{state.saving ? 'Saving...' : 'Save and continue'}</Button>
    </StepShell>
  );
}
