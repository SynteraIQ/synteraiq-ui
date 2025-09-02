import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Camera, useCameraDevice, useCameraPermission, useMicrophonePermission } from 'react-native-vision-camera';
import { Text } from '~/components/nativewindui/Text';

export default function CameraScreen() {
  const device = useCameraDevice('back')
  const { hasPermission, requestPermission } = useCameraPermission()
  const { hasPermission: hasMicrophonePermission, requestPermission: requestMicrophonePermission } = useMicrophonePermission()



  useEffect(() => {
    if (!hasPermission) {
      requestPermission()
    }
  }, [hasPermission])

  useEffect(() => {
    if (!hasMicrophonePermission) {
      requestMicrophonePermission()
    }
  }, [hasMicrophonePermission])

  return (
    <View style={styles.container}>
      <Text className="text-foreground">Open up App.tsx to start working on your app!</Text>
      {!!device && <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
      />}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
