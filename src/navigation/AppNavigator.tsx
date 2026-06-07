import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createNavigationContainerRef } from '@react-navigation/native';
import { useEffect, useRef } from 'react';
import { KycProvider, useKyc } from '../verification/presentation/KycController';
import { AddressScreen } from '../verification/presentation/AddressScreen';
import { DocumentScreen } from '../verification/presentation/DocumentScreen';
import { PersonalInfoScreen } from '../verification/presentation/PersonalInfoScreen';
import { ReviewScreen } from '../verification/presentation/ReviewScreen';
import { StatusScreen } from '../verification/presentation/StatusScreen';
import { KycStep } from '../verification/domain/types';

export type RootStackParamList = {
  PersonalInfo: undefined;
  Address: undefined;
  Document: undefined;
  Review: undefined;
  Status: undefined;
};

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

const Stack = createNativeStackNavigator<RootStackParamList>();

function routeForStep(step: KycStep): keyof RootStackParamList {
  switch (step) {
    case 'personal_info':
      return 'PersonalInfo';
    case 'address':
      return 'Address';
    case 'document':
      return 'Document';
    case 'review':
      return 'Review';
    case 'status':
      return 'Status';
    default:
      return 'PersonalInfo';
  }
}

function KycRouteSync() {
  const { state } = useKyc();
  const lastSyncedKey = useRef<string | null>(null);

  useEffect(() => {
    if (state.loading) return;

    const target = routeForStep(state.application.currentStep);
    const syncKey = `${state.application.status}:${state.application.currentStep}:${state.application.updatedAt}`;
    if (lastSyncedKey.current === syncKey) return;

    lastSyncedKey.current = syncKey;
    if (navigationRef.isReady()) {
      navigationRef.navigate(target);
    }
  }, [state.application.currentStep, state.application.status, state.application.updatedAt, state.loading]);

  return null;
}

function KycStack() {
  return (
    <>
      <KycRouteSync />
      <Stack.Navigator initialRouteName="PersonalInfo" screenOptions={{ headerTitle: 'Identity verification' }}>
        <Stack.Screen name="PersonalInfo" component={PersonalInfoScreen} options={{ title: 'Personal info' }} />
        <Stack.Screen name="Address" component={AddressScreen} options={{ title: 'Address' }} />
        <Stack.Screen name="Document" component={DocumentScreen} options={{ title: 'Document' }} />
        <Stack.Screen name="Review" component={ReviewScreen} options={{ title: 'Review' }} />
        <Stack.Screen name="Status" component={StatusScreen} options={{ title: 'Status' }} />
      </Stack.Navigator>
    </>
  );
}

export function AppNavigator() {
  return (
    <KycProvider>
      <KycStack />
    </KycProvider>
  );
}
