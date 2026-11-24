import { PaystackCheckoutModal } from '@/components/billing';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useWallet } from '@/hooks/useWallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PRESET_AMOUNTS = [1000, 2500, 5000, 10000, 20000];

export default function WalletTopUpScreen() {
  const {
    router,
    availableCash,
    isFrozen,
    handleProceedToCheckout,
    isTopupLoading,
    isPaystackModalVisible,
    paystackCheckoutUrl,
    paystackReference,
    paystackAmountFormatted,
    handleVerifyTopup,
    handleClosePaystack,
  } = useWallet();

  const [selectedPreset, setSelectedPreset] = useState<number | null>(5000);
  const [customAmount, setCustomAmount] = useState<string>('5000');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSelectPreset = (amount: number) => {
    setSelectedPreset(amount);
    setCustomAmount(String(amount));
    setErrorMsg(null);
  };

  const handleCustomChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setCustomAmount(cleaned);
    const num = Number(cleaned);
    if (PRESET_AMOUNTS.includes(num)) {
      setSelectedPreset(num);
    } else {
      setSelectedPreset(null);
    }
    setErrorMsg(null);
  };

  const handleProceed = async () => {
    if (isFrozen) {
      setErrorMsg('Your wallet is frozen. Top-ups are disabled.');
      return;
    }

    const amountNum = Number(customAmount);
    if (!amountNum || amountNum < 100) {
      setErrorMsg('Minimum top-up amount is ₦100');
      return;
    }
    if (amountNum > 5000000) {
      setErrorMsg('Maximum single top-up amount is ₦5,000,000');
      return;
    }

    try {
      setErrorMsg(null);
      await handleProceedToCheckout(amountNum);
    } catch (err: any) {
      const msg =
        err?.data?.error || err?.data?.message || 'Failed to initialize payment';
      setErrorMsg(msg);
    }
  };

  const handlePaystackSuccess = async (_ref?: string) => {
    handleClosePaystack();
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />

      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header">
          Top-Up Wallet
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flexContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Frozen Warning Banner */}
          {isFrozen && (
            <View style={styles.frozenBanner} accessibilityRole="alert">
              <Ionicons name="lock-closed" size={18} color={Palette.semantic.error} />
              <Text style={styles.frozenBannerText}>
                Your wallet is currently frozen. Top-ups are restricted. Please contact TAPRENT support.
              </Text>
            </View>
          )}

          {/* Current Balance Banner */}
          <View style={styles.balanceBanner}>
            <Text style={styles.balanceBannerLabel}>CURRENT AVAILABLE BALANCE</Text>
            <Text
              style={styles.balanceBannerAmount}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.75}
            >
              {availableCash !== null
                ? `₦${availableCash.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`
                : 'Balance Unavailable'}
            </Text>
          </View>

          {/* Preset Chips */}
          <Text style={styles.sectionLabel}>Select Quick Amount</Text>
          <View style={styles.presetGrid}>
            {PRESET_AMOUNTS.map((amt) => {
              const isSelected = selectedPreset === amt;
              return (
                <TouchableOpacity
                  key={amt}
                  style={[styles.presetChip, isSelected && styles.presetChipSelected]}
                  onPress={() => handleSelectPreset(amt)}
                  disabled={isTopupLoading || isFrozen}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${amt.toLocaleString()} Naira`}
                  accessibilityState={{ selected: isSelected, disabled: isTopupLoading || isFrozen }}
                >
                  <Text style={[styles.presetText, isSelected && styles.presetTextSelected]}>
                    ₦{amt.toLocaleString('en-NG')}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Custom Amount Input */}
          <Text style={[styles.sectionLabel, styles.sectionLabelSpaced]}>
            Or Enter Specific Amount (₦)
          </Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.currencyPrefix}>₦</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0.00"
              placeholderTextColor={Palette.neutrals.ash}
              keyboardType="number-pad"
              value={customAmount}
              onChangeText={handleCustomChange}
              editable={!isTopupLoading && !isFrozen}
              accessibilityLabel="Top-up amount in Naira"
            />
          </View>

          {/* Error message */}
          {errorMsg && (
            <View style={styles.errorBox} accessibilityRole="alert">
              <Ionicons name="alert-circle" size={16} color={Palette.semantic.error} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          {/* Paystack Info Box */}
          <View style={styles.noticeBox}>
            <Ionicons
              name="shield-checkmark-outline"
              size={18}
              color={Palette.primary.forestGreen}
            />
            <Text style={styles.noticeText}>
              Transactions are secured by 256-bit SSL encryption via Paystack. Your balance updates automatically after confirmed server verification.
            </Text>
          </View>

          {/* Submit Action */}
          <TouchableOpacity
            style={[
              styles.proceedBtn,
              (!customAmount || isTopupLoading || isFrozen) && styles.proceedBtnDisabled,
            ]}
            onPress={handleProceed}
            disabled={!customAmount || isTopupLoading || isFrozen}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Top-up wallet"
          >
            {isTopupLoading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color={Palette.neutrals.white} />
                <Text style={styles.proceedBtnText}>Initializing Checkout...</Text>
              </View>
            ) : (
              <Text style={styles.proceedBtnText}>Continue to Paystack</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Paystack In-App WebView Modal */}
      <PaystackCheckoutModal
        visible={isPaystackModalVisible}
        checkoutUrl={paystackCheckoutUrl}
        initialReference={paystackReference}
        planName="Wallet Top-Up"
        amountFormatted={paystackAmountFormatted}
        onClose={handleClosePaystack}
        onSuccess={handlePaystackSuccess}
        onCancel={handleClosePaystack}
        onVerifyEntitlement={handleVerifyTopup}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  flexContainer: {
    flex: 1,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 6,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: TouchTarget.min,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    paddingBottom: SpacingScale.xl,
    flexGrow: 1,
  },
  frozenBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    padding: 12,
    borderRadius: Radii.md,
    marginBottom: SpacingScale.md,
  },
  frozenBannerText: {
    flex: 1,
    fontSize: 12.5,
    fontFamily: 'P500',
    color: '#991B1B',
    lineHeight: 18,
  },
  balanceBanner: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    alignItems: 'center',
    marginBottom: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  balanceBannerLabel: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    letterSpacing: 0.6,
  },
  balanceBannerAmount: {
    fontSize: 28,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 11.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  sectionLabelSpaced: {
    marginTop: SpacingScale.lg,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    minHeight: TouchTarget.min,
    paddingHorizontal: 16,
    borderRadius: Radii.md,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetChipSelected: {
    backgroundColor: Palette.primary.forestGreen,
    borderColor: Palette.primary.forestGreen,
  },
  presetText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  presetTextSelected: {
    color: Palette.neutrals.white,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.md,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  currencyPrefix: {
    fontSize: 20,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 20,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    padding: 12,
    borderRadius: Radii.md,
    marginTop: 12,
  },
  errorText: {
    fontSize: 12.5,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    flex: 1,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    padding: 12,
    borderRadius: Radii.md,
    marginTop: SpacingScale.lg,
  },
  noticeText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    flex: 1,
    lineHeight: 17,
  },
  proceedBtn: {
    minHeight: 50,
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: Radii.md,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.xl,
  },
  proceedBtnDisabled: {
    opacity: 0.45,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  proceedBtnText: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
