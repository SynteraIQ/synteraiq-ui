import { Icon } from '@roninoss/icons';
import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  View
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useNavigation } from '@react-navigation/native';
import { Button } from '~/components/nativewindui/Button';
import { Text } from '~/components/nativewindui/Text';
import { config } from '~/config/env';
import { useColorScheme } from '~/lib/useColorScheme';
import { router } from 'expo-router';

export default function HomeScreen() {
  const webViewRef = useRef<WebView>(null);
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { colors } = useColorScheme();

  const handleRefresh = () => {
    setRefreshing(true);
    webViewRef.current?.reload();
  };

  const handleGoBack = () => {
    if (canGoBack && webViewRef.current) {
      webViewRef.current.goBack();
    }
  };

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);
    webViewRef.current?.reload();
  };

  const endLoading = (loading: boolean) => {
    if (loading) {
      return;
    }

    setIsLoading(false);
    setRefreshing(false);
  };

  // Handle messages from WebView
  const handleMessage = (event: any) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);

      // Handle navigation requests
      if (message.type === 'navigate') {
        switch (message.screen) {
          case 'camera':
            // Navigate to camera tab
            navigation.navigate('camera' as never);
            break;
          case 'approvals':
            // Navigate to approvals tab if it exists
            navigation.navigate('approvals' as never);
            break;
          default:
            console.log('Unknown screen:', message.screen);
        }
      }

      // Handle other message types here
      if (message.type === 'alert') {
        Alert.alert(message.title || 'Alert', message.message);
      }
    } catch (error) {
      console.error('Error parsing message from WebView:', error);
    }
  };

  // Inject JavaScript to enable communication from web to app
  const injectedJavaScript = `
    (function() {
      // Create a global function for the website to call
      window.navigateToScreen = function(screen) {
        window.ReactNativeWebView.postMessage(JSON.stringify({
          type: 'navigate',
          screen: screen
        }));
      };
      
      // Also support direct postMessage
      window.sendMessageToApp = function(message) {
        window.ReactNativeWebView.postMessage(JSON.stringify(message));
      };
      
      // Notify that the bridge is ready
      window.appBridgeReady = true;
      
      // Dispatch event to notify web app
      window.dispatchEvent(new Event('appBridgeReady'));
      
      true; // Note: this is required for the injection to work
    })();
  `;

  return (
    <SafeAreaView style={styles.container}>
      {error ? (
        <ScrollView
          contentContainerStyle={styles.errorContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRetry} />
          }
        >

          <View className="items-center justify-center p-8">
            <Icon name="wifi-off-outline" size={64} color={colors.grey} />
            <Text variant="title2" className="mt-4 text-center font-semibold">
              Connection Error
            </Text>
            <Text color="tertiary" className="mt-2 text-center">
              {error}
            </Text>
            <Button onPress={handleRetry} className="mt-6">
              <Text className="text-white font-medium">Retry</Text>
            </Button>
          </View>
        </ScrollView>
      ) : (
        <>
          <WebView
            ref={webViewRef}
            source={{ uri: config.webViewUrl }}
            style={styles.webview}
            onLoadStart={() => setIsLoading(true)}
            onLoadEnd={(syntheticEvent) => {
              const { nativeEvent } = syntheticEvent;
              endLoading(nativeEvent.loading);
            }}
            onError={(syntheticEvent) => {
              const { nativeEvent } = syntheticEvent;
              setError(nativeEvent.description || 'Failed to load page');
              console.log(nativeEvent.description);
              endLoading(false);
            }}
            onLoad={(syntheticEvent) => {
              const { nativeEvent } = syntheticEvent;
              endLoading(nativeEvent.loading);
            }}
            onNavigationStateChange={(navState) => {
              setCanGoBack(navState.canGoBack);
            }}
            onShouldStartLoadWithRequest={(request) => {
              if (request.url.startsWith("synteraiq://camera")) {
                router.push("/camera"); // navigate inside your app
                return false; // ❌ stop WebView from loading it
              }
              return true; // ✅ allow normal http/https links
            }}
            // Handle messages from web
            onMessage={handleMessage}
            // Inject JavaScript for communication
            injectedJavaScript={injectedJavaScript}
            // Enable JavaScript
            javaScriptEnabled={true}
            // Enable DOM Storage
            domStorageEnabled={true}
            // Handle external links
            originWhitelist={['*']}
            // Enable zoom
            scalesPageToFit={false}
            // Pull to refresh
            pullToRefreshEnabled={true}

            // User agent
            userAgent="SynteraIQ Mobile App"
          />



          {canGoBack && (
            <View style={styles.backButtonContainer}>
              <Button
                onPress={handleGoBack}
                size="sm"
                variant="secondary"
                className="rounded-full shadow-lg"
              >
                <Icon name="arrow-back" size={20} color={colors.foreground} />
              </Button>
            </View>
          )}
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonContainer: {
    position: 'absolute',
    bottom: 20,
    left: 20,
  },
});