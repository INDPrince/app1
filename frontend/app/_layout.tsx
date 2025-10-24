import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="customers" />
        <Stack.Screen name="add-customer" />
        <Stack.Screen name="edit-customer" />
        <Stack.Screen name="passbook-preview" />
        <Stack.Screen name="banks" />
        <Stack.Screen name="add-bank" />
        <Stack.Screen name="settings" />
      </Stack>
    </GestureHandlerRootView>
  );
}