import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { AppNavigator, navigationRef } from './src/navigation/AppNavigator';

export default function App() {
  return (
    <NavigationContainer ref={navigationRef}>
      <StatusBar style="dark" />
      <AppNavigator />
    </NavigationContainer>
  );
}
