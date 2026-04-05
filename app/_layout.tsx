import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

export default function RootLayout() {
  return (
    <>
      <Stack
        initialRouteName="login"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#0F1225',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: '#0A0E21' },
        }}>
        <Stack.Screen
          name="login"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="(tabs)"
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="edit-product"
          options={{
            presentation: 'modal',
            title: 'Sửa Sản Phẩm',
            headerStyle: { backgroundColor: '#0F1225' },
            headerTintColor: '#FFFFFF',
          }}
        />
        <Stack.Screen
          name="product-detail"
          options={{
            title: 'Chi Tiết',
            headerStyle: { backgroundColor: '#0F1225' },
            headerTintColor: '#FFFFFF',
            headerTransparent: true,
          }}
        />
        <Stack.Screen
          name="modal"
          options={{ presentation: 'modal', title: 'Modal' }}
        />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}
