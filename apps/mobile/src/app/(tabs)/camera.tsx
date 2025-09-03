import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Alert } from 'react-native';
import { 
  Camera, 
  useCameraDevice, 
  useCameraPermission, 
  useMicrophonePermission 
} from 'react-native-vision-camera';
import { Text } from '~/components/nativewindui/Text';
import { Button } from '~/components/nativewindui/Button';
import { Icon } from '@roninoss/icons';
import { useColorScheme } from '~/lib/useColorScheme';

export default function CameraScreen() {
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const { 
    hasPermission: hasMicrophonePermission, 
    requestPermission: requestMicrophonePermission 
  } = useMicrophonePermission();
  
  const [isCameraActive, setIsCameraActive] = useState(true);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const { colors } = useColorScheme();

  useEffect(() => {
    // Request camera permission
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission]);

  useEffect(() => {
    // Request microphone permission
    if (!hasMicrophonePermission) {
      requestMicrophonePermission();
    }
  }, [hasMicrophonePermission]);

  const toggleFlash = () => {
    setIsFlashOn(!isFlashOn);
  };

  const takePicture = async () => {
    // This would be implemented with camera.takePhoto()
    Alert.alert('Photo', 'Photo capture would happen here');
  };

  const startRecording = () => {
    Alert.alert('Video', 'Video recording would start here');
  };

  // Handle permission denied
  if (!hasPermission) {
    return (
      <View style={styles.container}>
        <View className="items-center justify-center p-8">
          <Icon name="camera-off-outline" size={64} color={colors.grey} />
          <Text variant="title2" className="mt-4 text-center font-semibold">
            Camera Permission Required
          </Text>
          <Text color="tertiary" className="mt-2 text-center px-4">
            Please grant camera access to use this feature
          </Text>
          <Button onPress={requestPermission} className="mt-6">
            <Text className="text-white font-medium">Grant Permission</Text>
          </Button>
        </View>
      </View>
    );
  }

  // Handle no camera device
  if (!device) {
    return (
      <View style={styles.container}>
        <View className="items-center justify-center p-8">
          <Icon name="camera-off-outline" size={64} color={colors.grey} />
          <Text variant="title2" className="mt-4 text-center font-semibold">
            No Camera Available
          </Text>
          <Text color="tertiary" className="mt-2 text-center">
            Camera device not found
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isCameraActive}
        torch={isFlashOn ? 'on' : 'off'}
      />
      
      {/* Camera Controls Overlay */}
      <View style={styles.overlay}>
        {/* Top Controls */}
        <View style={styles.topControls}>
          <TouchableOpacity 
            onPress={toggleFlash}
            style={styles.controlButton}
          >
            <Icon 
              name={isFlashOn ? "flash" : "flash-off"} 
              size={24} 
              color="white" 
            />
          </TouchableOpacity>
        </View>

        {/* Bottom Controls */}
        <View style={styles.bottomControls}>
          <TouchableOpacity
            onPress={startRecording}
            style={styles.secondaryButton}
          >
            <Icon name="videocam-outline" size={28} color="white" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={takePicture}
            style={styles.captureButton}
          >
            <View style={styles.captureButtonInner} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
          >
            <Icon name="image-outline" size={28} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <StatusBar style="light" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingTop: 50,
    paddingHorizontal: 20,
  },
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 50,
    paddingHorizontal: 40,
  },
  controlButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'white',
    borderWidth: 2,
    borderColor: '#000',
  },
  secondaryButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});