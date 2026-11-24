import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import * as WebBrowser from 'expo-web-browser';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { WebView as WebViewType, WebViewNavigation } from 'react-native-webview';

// Gracefully resolve native WebView module so running development builds don't crash
let NativeWebView: React.ComponentType<any> | null = null;
let isNativeWebViewAvailable = false;

try {
  const rnw = require('react-native-webview');
  NativeWebView = rnw.WebView || rnw.default;
  if (NativeWebView) {
    isNativeWebViewAvailable = true;
  }
} catch {
  isNativeWebViewAvailable = false;
  console.warn(
    '[PaystackCheckoutModal] RNCWebViewModule is not compiled into the current binary. Rebuild development client with `npx expo run:android` or EAS build to enable native in-app WebView.'
  );
}

export type PaymentState =
  | 'idle'
  | 'initializing'
  | 'checkout_open'
  | 'verifying'
  | 'success'
  | 'pending_sync'
  | 'failed'
  | 'cancelled';

export interface PaystackCheckoutModalProps {
  visible: boolean;
  checkoutUrl: string | null;
  initialReference?: string | null;
  planName?: string;
  amountFormatted?: string;
  onClose: () => void;
  onSuccess: (reference?: string) => void;
  onCancel: () => void;
  onVerifyEntitlement: (reference?: string) => Promise<boolean>;
}

const BACKOFF_DELAYS = [0, 2000, 4000, 7000, 10000];

function extractReferenceFromUrl(urlStr: string): string | null {
  try {
    const refMatch = urlStr.match(/[?&]reference=([^&#]+)/);
    if (refMatch) return decodeURIComponent(refMatch[1]);
    const trxMatch = urlStr.match(/[?&]trxref=([^&#]+)/);
    if (trxMatch) return decodeURIComponent(trxMatch[1]);
    return null;
  } catch {
    return null;
  }
}

function isCallbackUrl(urlStr: string): boolean {
  if (!urlStr) return false;
  const lower = urlStr.toLowerCase();

  // 1. Explicit /billing/callback paths on any domain
  if (
    lower.includes('/billing/callback') ||
    lower.includes('taprent.ng/billing/callback') ||
    lower.includes('taprent.app/billing/callback') ||
    lower.includes('renta.ng/billing/callback') ||
    lower.includes('renta.com.ng/billing/callback')
  ) {
    return true;
  }

  // 2. Any TapRent or callback domain containing Paystack query parameters
  if (
    (lower.includes('taprent.ng') || lower.includes('taprent.app') || lower.includes('renta.ng') || lower.includes('renta.com.ng')) &&
    (lower.includes('trxref=') || lower.includes('reference='))
  ) {
    return true;
  }

  // 3. Fallback: Any URL matching standard Paystack callback signature with both trxref and reference
  // This guarantees no Paystack success redirect slips through to render on any web server
  if (lower.includes('trxref=') && lower.includes('reference=')) {
    return true;
  }

  return false;
}

function isPaystackCloseUrl(urlStr: string): boolean {
  if (!urlStr) return false;
  const lower = urlStr.toLowerCase();
  return (
    lower.includes('standard.paystack.co/close') ||
    lower.includes('checkout.paystack.com/close')
  );
}

export const PaystackCheckoutModal: React.FC<PaystackCheckoutModalProps> = ({
  visible,
  checkoutUrl,
  initialReference,
  planName = 'Subscription Plan',
  amountFormatted,
  onClose,
  onSuccess,
  onCancel,
  onVerifyEntitlement,
}) => {
  const [paymentState, setPaymentState] = useState<PaymentState>('idle');
  const [detectedReference, setDetectedReference] = useState<string | null>(null);
  const [isWebViewLoading, setIsWebViewLoading] = useState(true);
  const [verificationAttempt, setVerificationAttempt] = useState(0);
  const webViewRef = useRef<WebViewType>(null);
  const hasTriggeredVerification = useRef(false);

  // Reset state whenever modal opens with a new checkoutUrl
  useEffect(() => {
    let isMounted = true;
    const timer = setTimeout(() => {
      if (!isMounted) return;
      if (visible && checkoutUrl) {
        setPaymentState('checkout_open');
        setDetectedReference(initialReference || null);
        setIsWebViewLoading(true);
        setVerificationAttempt(0);
        hasTriggeredVerification.current = false;
      } else if (!visible) {
        setPaymentState('idle');
        hasTriggeredVerification.current = false;
      }
    }, 0);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [visible, checkoutUrl, initialReference]);

  const handleStartVerification = useCallback(
    async (refString?: string) => {
      // Guarantee verification happens only once per checkout attempt
      if (hasTriggeredVerification.current) return;
      hasTriggeredVerification.current = true;

      setPaymentState('verifying');
      const ref = refString || detectedReference || initialReference || undefined;

      let verified = false;
      for (let i = 0; i < BACKOFF_DELAYS.length; i++) {
        setVerificationAttempt(i + 1);
        if (BACKOFF_DELAYS[i] > 0) {
          await new Promise((r) => setTimeout(r, BACKOFF_DELAYS[i]));
        }

        try {
          verified = await onVerifyEntitlement(ref);
          if (verified) {
            break;
          }
        } catch (err) {
          console.warn('[PaystackCheckout] Entitlement polling attempt error:', err);
        }
      }

      if (verified) {
        setPaymentState('success');
        setTimeout(() => {
          onSuccess(ref);
        }, 1500);
      } else {
        // Webhook might still be in-flight; do NOT falsely report failure
        setPaymentState('pending_sync');
      }
    },
    [detectedReference, initialReference, onVerifyEntitlement, onSuccess]
  );

  /**
   * Primary interception mechanism:
   * Intercept the Paystack callback BEFORE the WebView attempts to render it.
   * Return false so the callback page never loads or sends requests to the server.
   */
  const handleShouldStartLoadWithRequest = (request: any): boolean => {
    const url = request?.url || '';
    const method = request?.method || (Platform.OS === 'android' ? 'GET' : 'GET');
    const navType = request?.navigationType;
    const mainDocUrl = request?.mainDocumentURL;
    const callbackDetected = isCallbackUrl(url);
    const extractedRef = extractReferenceFromUrl(url);

    // Development logging for every WebView navigation
    console.log(`[PaystackWebView] URL: ${url}`);
    if (method) console.log(`[PaystackWebView] method: ${method}`);
    if (navType) console.log(`[PaystackWebView] navigationType: ${navType}`);
    if (mainDocUrl) console.log(`[PaystackWebView] mainDocumentURL: ${mainDocUrl}`);
    console.log(`[PaystackWebView] callback detected: ${callbackDetected}`);
    console.log(`[PaystackWebView] reference: ${extractedRef || 'none'}`);

    // 1. Authoritative Callback Interception
    if (callbackDetected) {
      // Abort any ongoing network request in the WebView immediately
      try {
        webViewRef.current?.stopLoading();
      } catch {
        // Safe no-op
      }

      if (extractedRef) {
        setDetectedReference(extractedRef);
      }

      // Start verification flow (guarded by hasTriggeredVerification.current)
      handleStartVerification(extractedRef || undefined);

      // Never allow the callback URL to render inside the WebView
      return false;
    }

    // 2. Intercept Paystack Close URL
    if (isPaystackCloseUrl(url)) {
      setPaymentState('cancelled');
      onCancel();
      return false;
    }

    // 3. Allow legitimate 3DS, bank redirect, and payment URLs
    return true;
  };

  /**
   * Navigation state observer:
   * Keep for logging/state observation ONLY.
   * Do NOT call handleStartVerification from here to avoid duplicate triggers.
   */
  const handleNavigationStateChange = (navState: WebViewNavigation) => {
    const url = navState.url;
    const callbackDetected = isCallbackUrl(url);
    const extractedRef = extractReferenceFromUrl(url);

    console.log(`[PaystackWebView] [NavState] URL: ${url}`);
    console.log(`[PaystackWebView] [NavState] callback detected: ${callbackDetected}`);
    if (extractedRef) {
      console.log(`[PaystackWebView] [NavState] reference: ${extractedRef}`);
    }

    if (isPaystackCloseUrl(url)) {
      setPaymentState('cancelled');
      onCancel();
    }
  };

  const handleUserCancel = () => {
    setPaymentState('cancelled');
    onCancel();
  };

  const handleFallbackBrowserOpen = async () => {
    if (!checkoutUrl) return;
    try {
      const res = await WebBrowser.openBrowserAsync(checkoutUrl);
      if (res.type === 'cancel') {
        handleUserCancel();
        return;
      }
      // When user returns, verify entitlement
      handleStartVerification();
    } catch (e) {
      console.error('[PaystackCheckout] Browser fallback error:', e);
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleUserCancel}
    >
      <SafeAreaView style={styles.safeContainer} edges={['top', 'bottom']}>
        {/* Native In-App Header */}
        <View style={styles.headerBar}>
          <TouchableOpacity
            style={styles.cancelBtn}
            onPress={handleUserCancel}
            activeOpacity={0.7}
            disabled={paymentState === 'verifying'}
            accessibilityRole="button"
            accessibilityLabel="Close checkout"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close" size={24} color={Palette.neutrals.ink} />
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <View style={styles.securityBadge}>
              <Ionicons name="lock-closed" size={12} color={Palette.primary.darkGreen} />
              <Text style={styles.securityText}>Paystack Secured</Text>
            </View>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {planName}
            </Text>
          </View>

          {amountFormatted ? (
            <View style={styles.amountPill}>
              <Text style={styles.amountText}>{amountFormatted}</Text>
            </View>
          ) : (
            <View style={{ width: 40 }} />
          )}
        </View>

        {/* Progress Bar when webview is loading initially */}
        {isWebViewLoading && paymentState === 'checkout_open' && isNativeWebViewAvailable && (
          <View style={styles.progressBarContainer}>
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
          </View>
        )}

        {/* In-App WebView Checkout Container */}
        {paymentState === 'checkout_open' && checkoutUrl && isNativeWebViewAvailable && NativeWebView ? (
          <NativeWebView
            ref={webViewRef}
            source={{ uri: checkoutUrl }}
            style={styles.webview}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            originWhitelist={['*']}
            allowsBackForwardNavigationGestures={true}
            setSupportMultipleWindows={false}
            onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
            onNavigationStateChange={handleNavigationStateChange}
            onLoadEnd={() => setIsWebViewLoading(false)}
            onHttpError={(syntheticEvent: any) => {
              const { nativeEvent } = syntheticEvent;
              console.warn(
                `[PaystackWebView] HTTP error: ${nativeEvent.statusCode} ${nativeEvent.description} URL: ${nativeEvent.url}`
              );
            }}
            onError={(syntheticEvent: any) => {
              const { nativeEvent } = syntheticEvent;
              // Ignore abort error caused by returning false in shouldStartLoadWithRequest
              if (
                nativeEvent.description?.includes('ERR_ABORTED') ||
                nativeEvent.code === -999 ||
                nativeEvent.description?.includes('net::ERR_UNKNOWN_URL_SCHEME')
              ) {
                return;
              }
              console.warn('[PaystackWebView] Navigation error:', nativeEvent);
            }}
          />
        ) : paymentState === 'checkout_open' && checkoutUrl && !isNativeWebViewAvailable ? (
          <View style={styles.fallbackContainer}>
            <Ionicons name="card-outline" size={48} color={Palette.primary.darkGreen} />
            <Text style={styles.fallbackTitle}>Paystack Payment Ready</Text>
            <Text style={styles.fallbackSubtitle}>
              To enable the in-app WebView directly inside this build, rebuild the development client binary with `npx expo run:android`.
            </Text>
            <TouchableOpacity
              style={styles.fallbackBtn}
              activeOpacity={0.85}
              onPress={handleFallbackBrowserOpen}
            >
              <Text style={styles.fallbackBtnText}>Proceed to Secure Payment</Text>
              <Ionicons name="arrow-forward" size={18} color={Palette.neutrals.white} />
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Overlay: Verifying Payment with Server */}
        {paymentState === 'verifying' && (
          <View style={styles.centerOverlay}>
            <View style={styles.statusBox}>
              <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
              <Text style={styles.statusTitle}>Verifying Payment...</Text>
              <Text style={styles.statusSubtitle}>
                Synchronizing your subscription with TAPRENT server (attempt {verificationAttempt} of 5)...
              </Text>
              <Text style={styles.statusHint}>
                Please do not close the app while we confirm your activation.
              </Text>
            </View>
          </View>
        )}

        {/* Overlay: Success State */}
        {paymentState === 'success' && (
          <View style={styles.centerOverlay}>
            <View style={styles.statusBox}>
              <View style={styles.successIconCircle}>
                <Ionicons name="checkmark" size={36} color={Palette.neutrals.white} />
              </View>
              <Text style={styles.statusTitle}>Payment Confirmed!</Text>
              <Text style={styles.statusSubtitle}>
                {planName === 'Wallet Top-Up'
                  ? 'Your wallet has been credited and is now ready for use.'
                  : `Your subscription to ${planName} is now active on your account.`}
              </Text>
            </View>
          </View>
        )}

        {/* Overlay: Webhook Pending Synchronization (Do NOT falsely fail) */}
        {paymentState === 'pending_sync' && (
          <View style={styles.centerOverlay}>
            <View style={styles.statusBox}>
              <View style={styles.pendingIconCircle}>
                <Ionicons name="hourglass-outline" size={32} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.statusTitle}>Payment Received</Text>
              <Text style={styles.statusSubtitle}>
                Your payment was received. Confirmation from the payment network is processing and your account will automatically reflect your active subscription shortly.
              </Text>
              <TouchableOpacity
                style={styles.doneBtn}
                activeOpacity={0.8}
                onPress={onClose}
              >
                <Text style={styles.doneBtnText}>Return to App</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Overlay: Cancelled State */}
        {paymentState === 'cancelled' && (
          <View style={styles.centerOverlay}>
            <View style={styles.statusBox}>
              <Text style={styles.statusTitle}>Checkout Dismissed</Text>
              <Text style={styles.statusSubtitle}>
                Payment was not completed. No charges were made to your account.
              </Text>
              <TouchableOpacity
                style={styles.doneBtn}
                activeOpacity={0.8}
                onPress={onClose}
              >
                <Text style={styles.doneBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
  headerBar: {
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.border,
    backgroundColor: Palette.neutrals.white,
  },
  cancelBtn: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 6,
    borderRadius: 8,
  },
  headerTitleContainer: {
    alignItems: 'center',
    flex: 1,
    paddingHorizontal: 8,
  },
  securityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  securityText: {
    fontFamily: 'P600',
    fontSize: 10,
    color: Palette.primary.darkGreen,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  headerTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 13,
  },
  amountPill: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  amountText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  progressBarContainer: {
    paddingVertical: 4,
    alignItems: 'center',
    backgroundColor: '#F7FDF9',
  },
  webview: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
  fallbackContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SpacingScale.xl,
    gap: SpacingScale.md,
  },
  fallbackTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  fallbackSubtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 320,
  },
  fallbackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 12,
  },
  fallbackBtnText: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
  centerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SpacingScale.xl,
    zIndex: 99,
  },
  statusBox: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.xl,
    alignItems: 'center',
    gap: SpacingScale.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  successIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
    fontSize: 18,
  },
  statusSubtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 20,
  },
  statusHint: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    marginTop: 4,
  },
  doneBtn: {
    width: '100%',
    height: 48,
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  doneBtnText: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
});
