import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Text, View } from 'react-native';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { Button, Body, InlineNotice } from '../components/Primitives';
import { StepShell } from '../components/StepShell';
import { useKyc } from './KycController';

type Props = NativeStackScreenProps<RootStackParamList, 'Review'>;

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}>
      <Body>{label}</Body>
      <Text style={{ fontWeight: '700', flexShrink: 1, textAlign: 'right' }}>{value || '—'}</Text>
    </View>
  );
}

export function ReviewScreen({ navigation }: Props) {
  const { state, submit } = useKyc();
  const app = state.application;

  async function submitAndNavigate() {
    await submit();
    navigation.navigate('Status');
  }

  return (
    <StepShell step="review" title="Review before submit" subtitle="After submission, local edits cannot overwrite submitted or terminal fake-service state.">
      {state.lastValidation?.ok === false ? <InlineNotice tone="danger">Some required fields are missing. Go back and complete the highlighted step.</InlineNotice> : null}
      <Row label="Legal name" value={app.personalInfo?.legalName} />
      <Row label="Date of birth" value={app.personalInfo?.dateOfBirth} />
      <Row label="Nationality" value={app.personalInfo?.nationality} />
      <Row label="Country" value={app.address?.country} />
      <Row label="City" value={app.address?.city} />
      <Row label="Address" value={app.address?.line1} />
      <Row label="Document type" value={app.document?.type} />
      <Row label="Document number" value={app.document?.documentNumber} />
      <Button variant="secondary" onPress={() => navigation.goBack()}>Back</Button>
      <Button disabled={state.submitting} onPress={submitAndNavigate}>{state.submitting ? 'Submitting...' : 'Submit KYC'}</Button>
    </StepShell>
  );
}
