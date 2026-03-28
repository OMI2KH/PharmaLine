import { NativeWindStyleSheet } from 'nativewind';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from './src/screens/LoginScreen';
import VerifyScreen from './src/screens/VerifyScreen';
import DrugSearchScreen from './src/screens/DrugSearchScreen';
import PharmacyListScreen from './src/screens/PharmacyListScreen';
import SubscribeScreen from './src/screens/SubscribeScreen';
import ProvenanceScreen from './src/screens/ProvenanceScreen';

NativeWindStyleSheet.setOutput({ default: 'native' });

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Verify" component={VerifyScreen} />
        <Stack.Screen name="Subscribe" component={SubscribeScreen} />
        <Stack.Screen name="DrugSearch" component={DrugSearchScreen} />
        <Stack.Screen name="PharmacyList" component={PharmacyListScreen} />
        <Stack.Screen name="Provenance" component={ProvenanceScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}