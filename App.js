import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Linking,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { WebView } from 'react-native-webview';

const SITE_URL = 'https://flashcarcare2030.github.io/flash-car-care-/';

export default function App() {
  const webViewRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true;
      }
      return false;
    });

    return () => subscription.remove();
  }, [canGoBack]);

  const openExternal = (url) => {
    Linking.openURL(url).catch(() => {});
  };

  const handleNavigation = (request) => {
    const url = request?.url || '';

    if (
      url.startsWith('tel:') ||
      url.startsWith('mailto:') ||
      url.startsWith('sms:') ||
      url.startsWith('whatsapp:') ||
      url.startsWith('intent:') ||
      url.startsWith('geo:') ||
      url.startsWith('market:')
    ) {
      openExternal(url);
      return false;
    }

    if (
      url.startsWith('https://wa.me/') ||
      url.startsWith('https://api.whatsapp.com/') ||
      url.startsWith('https://www.google.com/maps') ||
      url.startsWith('https://maps.google.com/')
    ) {
      openExternal(url);
      return false;
    }

    return true;
  };

  const retry = () => {
    setLoadError(false);
    setLoading(true);
    setReloadKey((value) => value + 1);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#080808" />
      <View style={styles.container}>
        <WebView
          key={reloadKey}
          ref={webViewRef}
          source={{ uri: SITE_URL }}
          style={styles.webView}
          originWhitelist={['*']}
          javaScriptEnabled
          domStorageEnabled
          sharedCookiesEnabled
          thirdPartyCookiesEnabled
          geolocationEnabled
          allowsBackForwardNavigationGestures
          setSupportMultipleWindows={false}
          mixedContentMode="compatibility"
          startInLoadingState
          onLoadStart={() => {
            setLoading(true);
            setLoadError(false);
          }}
          onLoadEnd={() => setLoading(false)}
          onNavigationStateChange={(state) => setCanGoBack(state.canGoBack)}
          onShouldStartLoadWithRequest={handleNavigation}
          onError={() => {
            setLoading(false);
            setLoadError(true);
          }}
          onHttpError={(event) => {
            if (event.nativeEvent.statusCode >= 500) {
              setLoading(false);
              setLoadError(true);
            }
          }}
          onRenderProcessGone={() => {
            setLoadError(true);
            setLoading(false);
          }}
          renderLoading={() => (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color="#D8B45A" />
              <Text style={styles.loadingText}>FLASH CAR CARE</Text>
              <Text style={styles.subText}>جاري تحميل الصفحة</Text>
            </View>
          )}
        />

        {loading && (
          <View pointerEvents="none" style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#D8B45A" />
            <Text style={styles.loadingText}>FLASH CAR CARE</Text>
            <Text style={styles.subText}>جاري تحميل الصفحة</Text>
          </View>
        )}

        {loadError && (
          <View style={styles.errorOverlay}>
            <Text style={styles.errorTitle}>تعذر تحميل الصفحة</Text>
            <Text style={styles.subText}>تأكد من اتصال الإنترنت ثم حاول مرة أخرى.</Text>
            <TouchableOpacity style={styles.retryButton} onPress={retry} activeOpacity={0.85}>
              <Text style={styles.retryText}>إعادة المحاولة</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#080808',
  },
  container: {
    flex: 1,
    backgroundColor: '#080808',
  },
  webView: {
    flex: 1,
    backgroundColor: '#080808',
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#080808',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#080808',
  },
  loadingText: {
    color: '#D8B45A',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 2,
    marginTop: 14,
  },
  subText: {
    color: '#B6AA91',
    fontSize: 12,
    marginTop: 9,
    textAlign: 'center',
  },
  errorOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    backgroundColor: '#080808',
  },
  errorTitle: {
    color: '#FAF7F0',
    fontSize: 19,
    fontWeight: '900',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 22,
    backgroundColor: '#D8B45A',
    borderRadius: 12,
    paddingHorizontal: 25,
    paddingVertical: 13,
  },
  retryText: {
    color: '#171107',
    fontSize: 14,
    fontWeight: '900',
  },
});
