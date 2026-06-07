import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { RootStackParamList } from '../../navigation/AppNavigator';
import { messageForField } from '../domain/validation';
import { Button, Field } from '../components/Primitives';
import { StepShell } from '../components/StepShell';
import { useKyc } from './KycController';

type Props = NativeStackScreenProps<RootStackParamList, 'PersonalInfo'>;

export function PersonalInfoScreen({ navigation }: Props) {
  const { state, saveAndContinue } = useKyc();
  const [legalName, setLegalName] = useState(state.application.personalInfo?.legalName ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(state.application.personalInfo?.dateOfBirth ?? '');
  const [nationality, setNationality] = useState(state.application.personalInfo?.nationality ?? '');

  useEffect(() => {
    setLegalName(state.application.personalInfo?.legalName ?? '');
    setDateOfBirth(state.application.personalInfo?.dateOfBirth ?? '');
    setNationality(state.application.personalInfo?.nationality ?? '');
  }, [state.application.personalInfo?.dateOfBirth, state.application.personalInfo?.legalName, state.application.personalInfo?.nationality]);

  async function continueFlow() {
    const ok = await saveAndContinue({ personalInfo: { legalName, dateOfBirth, nationality } }, 'address');
    if (ok) navigation.navigate('Address');
  }

  return (
    <StepShell step="personal_info" title="Confirm identity details" subtitle="Keep the form minimal and avoid collecting anything not required for this assessment." notice={state.reconciliation?.reason}>
      <Field label="Legal name" value={legalName} onChangeText={setLegalName} error={messageForField(state.lastValidation ?? { ok: true, issues: [] }, 'personalInfo.legalName')} />
      <Field label="Date of birth" value={dateOfBirth} onChangeText={setDateOfBirth} placeholder="YYYY-MM-DD" error={messageForField(state.lastValidation ?? { ok: true, issues: [] }, 'personalInfo.dateOfBirth')} />
      <Field label="Nationality" value={nationality} onChangeText={setNationality} error={messageForField(state.lastValidation ?? { ok: true, issues: [] }, 'personalInfo.nationality')} />
      <Button disabled={state.saving} onPress={continueFlow}>{state.saving ? 'Saving...' : 'Save and continue'}</Button>
    </StepShell>
  );
}
