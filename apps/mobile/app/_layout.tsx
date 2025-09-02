import 'react-native-gesture-handler';
import { Drawer } from 'expo-router/drawer';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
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
          name="camera" 
          options={{
            title: 'Camera',
            drawerLabel: 'Camera',
          }} 
        />
        <Drawer.Screen 
          name="approvals" 
          options={{
            title: 'Approvals',
            drawerLabel: 'Approvals',
          }} 
        />
        <Drawer.Screen 
          name="index" 
          options={{
            drawerItemStyle: { display: 'none' },
          }} 
        />
      </Drawer>
    </>
  );
}