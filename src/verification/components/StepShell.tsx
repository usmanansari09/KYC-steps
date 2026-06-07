import { PropsWithChildren } from 'react';
import { Text, View } from 'react-native';
import { KycStep } from '../domain/types';
import { orderedSteps } from '../domain/workflow';
import { Body, Card, InlineNotice, Page, Title } from './Primitives';

const labels: Record<KycStep, string> = {
  personal_info: 'Personal',
  address: 'Address',
  document: 'Document',
  review: 'Review',
  status: 'Status'
};

export function StepShell({ step, title, subtitle, notice, children }: PropsWithChildren<{ step: KycStep; title: string; subtitle: string; notice?: string }>) {
  const position = orderedSteps.indexOf(step) + 1;

  return (
    <Page>
      <View>
        <Text style={{ color: '#0F766E', fontWeight: '700' }}>Step {position} of {orderedSteps.length}: {labels[step]}</Text>
        <Title>{title}</Title>
        <Body>{subtitle}</Body>
      </View>
      {notice ? <InlineNotice>{notice}</InlineNotice> : null}
      <Card>{children}</Card>
    </Page>
  );
}
