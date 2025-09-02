import '../../global.css';
import 'react-native-gesture-handler';
import { Drawer } from 'expo-router/drawer';
import { StatusBar } from 'expo-status-bar';

import { ThemeProvider as NavThemeProvider } from '@react-navigation/native';

import { useColorScheme, useInitialAndroidBarSync } from '~/lib/useColorScheme';
import { NAV_THEME } from '~/theme';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export default function RootLayout() {
  useInitialAndroidBarSync();
  const { colorScheme, isDarkColorScheme } = useColorScheme();

  return (
    <>
      <StatusBar style="auto" />
      <NavThemeProvider value={NAV_THEME[colorScheme]}>
        <Drawer
          screenOptions={{
            headerStyle: {
              backgroundColor: '#3b82f6',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            drawerStyle: {
              backgroundColor: '#f5f5f5',
              width: 240,
            },
            drawerActiveTintColor: '#3b82f6',
            drawerInactiveTintColor: '#333',
          }}
        >
          <Drawer.Screen
            name="index"
            options={{
              title: 'Home',
              drawerLabel: 'Home',
            }}
          />
          <Drawer.Screen
            name="camera/index"
            options={{
              title: 'Camera',
              drawerLabel: 'Camera',
            }}
          />
          <Drawer.Screen
            name="approvals/index"
            options={{
              title: 'Approvals',
              drawerLabel: 'Approvals',
            }}
          />
          {/* Hide the auto-discovered screens */}
          <Drawer.Screen
            name="camera/CameraScreen"
            options={{
              drawerItemStyle: { display: 'none' },
            }}
          />
          <Drawer.Screen
            name="approvals/ApprovalsScreen"
            options={{
              drawerItemStyle: { display: 'none' },
            }}
          />
        </Drawer>
      </NavThemeProvider>
    </>
  );
}