import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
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
import { WebView, WebViewNavigation } from 'react-native-webview';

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
  onVerifyEntitlement: () => Promise<boolean>;
}

const BACKOFF_DELAYS = [0, 2000, 4000, 7000, 10000];

function extractReferenceFromUrl(urlStr: string): string | null {
  try {
    const match = urlStr.match(/[?&](?:reference|trxref)=([^&#]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

function isCallbackUrl(urlStr: string): boolean {
  if (!urlStr) return false;
  const lower = urlStr.toLowerCase();
  return (
    lower.includes('renta.ng/billing/callback') ||
    lower.includes('renta.com.ng/billing/callback') ||
    lower.includes('/billing/callback')
  );
}

function isPaystackCloseUrl(urlStr: string): boolean {
  if (!urlStr) return false;
  return urlStr.toLowerCase().includes('standard.paystack.co/close');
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
  const webViewRef = useRef<WebView>(null);
  const hasTriggeredVerification = useRef(false);

  // Reset state whenever modal opens with a new checkoutUrl
  useEffect(() => {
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
  }, [visible, checkoutUrl, initialReference]);

  const handleStartVerification = useCallback(
    async (refString?: string) => {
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
          verified = await onVerifyEntitlement();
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

  const handleShouldStartLoadWithRequest = (request: { url: string }) => {
    const url = request.url;

    // 1. Intercept Renta Callback
    if (isCallbackUrl(url)) {
      const extractedRef = extractReferenceFromUrl(url);
      if (extractedRef) {
        setDetectedReference(extractedRef);
      }
      handleStartVerification(extractedRef || undefined);
      return false; // Prevent WebView from loading the callback page over network
    }

    // 2. Intercept Paystack Close URL
    if (isPaystackCloseUrl(url)) {
      setPaymentState('cancelled');
      onCancel();
      return false;
    }

    // 3. Allow all legitimate 3DS, bank redirect, and payment URLs
    return true;
  };

  const handleNavigationStateChange = (navState: WebViewNavigation) => {
    const url = navState.url;

    if (isCallbackUrl(url)) {
      const extractedRef = extractReferenceFromUrl(url);
      if (extractedRef) {
        setDetectedReference(extractedRef);
      }
      handleStartVerification(extractedRef || undefined);
    } else if (isPaystackCloseUrl(url)) {
      setPaymentState('cancelled');
      onCancel();
    }
  };

  const handleUserCancel = () => {
    setPaymentState('cancelled');
    onCancel();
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
        {isWebViewLoading && paymentState === 'checkout_open' && (
          <View style={styles.progressBarContainer}>
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
          </View>
        )}

        {/* In-App WebView Checkout Container */}
        {paymentState === 'checkout_open' && checkoutUrl ? (
          <WebView
            ref={webViewRef}
            source={{ uri: checkoutUrl }}
            style={styles.webview}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            originWhitelist={['*']}
            allowsBackForwardNavigationGestures={true}
            onShouldStartLoadWithRequest={handleShouldStartLoadWithRequest}
            onNavigationStateChange={handleNavigationStateChange}
            onLoadEnd={() => setIsWebViewLoading(false)}
            onError={(syntheticEvent) => {
              const { nativeEvent } = syntheticEvent;
              // Ignore abort error caused by returning false in shouldStartLoadWithRequest
              if (
                nativeEvent.description?.includes('ERR_ABORTED') ||
                nativeEvent.code === -999
              ) {
                return;
              }
              console.warn('[PaystackWebView] Navigation error:', nativeEvent);
            }}
          />
        ) : null}

        {/* Overlay: Verifying Payment with Server */}
        {paymentState === 'verifying' && (
          <View style={styles.centerOverlay}>
            <View style={styles.statusBox}>
              <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
              <Text style={styles.statusTitle}>Verifying Payment...</Text>
              <Text style={styles.statusSubtitle}>
                Synchronizing your subscription with Renta server (attempt {verificationAttempt} of 5)...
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
                Your subscription to {planName} is now active on your account.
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
