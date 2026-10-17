import { PaystackCheckoutModal } from '@/components/billing';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useWallet } from '@/hooks/useWallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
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
      const msg = err?.data?.error || err?.data?.message || 'Failed to initialize payment';
      setErrorMsg(msg);
    }
  };

  const handlePaystackSuccess = async (ref?: string) => {
    handleClosePaystack();
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Top-Up Wallet</Text>
        <View style={{ width: 34 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Frozen Warning Banner */}
          {isFrozen && (
            <View style={styles.frozenBanner}>
              <Ionicons name="lock-closed" size={18} color="#DC2626" />
              <Text style={styles.frozenBannerText}>
                Your wallet is currently frozen. Top-ups are restricted. Please contact Renta support.
              </Text>
            </View>
          )}

          {/* Current Balance Banner */}
          <View style={styles.balanceBanner}>
            <Text style={styles.balanceBannerLabel}>Current Available Balance</Text>
            <Text style={styles.balanceBannerAmount}>
              {availableCash !== null
                ? `₦${availableCash.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`
                : 'Unavailable'}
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
                >
                  <Text style={[styles.presetText, isSelected && styles.presetTextSelected]}>
                    ₦{amt.toLocaleString()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Custom Amount Input */}
          <Text style={[styles.sectionLabel, { marginTop: SpacingScale.lg }]}>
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
            />
          </View>

          {/* Error message */}
          {errorMsg && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color="#DC2626" />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          {/* Paystack Info Box */}
          <View style={styles.noticeBox}>
            <Ionicons name="shield-checkmark-outline" size={18} color={Palette.primary.forestGreen} />
            <Text style={styles.noticeText}>
              Transactions are secured by 256-bit SSL encryption via Paystack. Your balance updates automatically upon confirmed payment authorization.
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
          >
            {isTopupLoading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.proceedBtnText}>Initializing Checkout...</Text>
              </View>
            ) : (
              <Text style={styles.proceedBtnText}>
                Pay ₦{Number(customAmount || 0).toLocaleString()} with Paystack
              </Text>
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
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: '#F8FAF8',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    flexGrow: 1,
  },
  frozenBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 12,
    borderRadius: 12,
    marginBottom: SpacingScale.md,
  },
  frozenBannerText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'P500',
    color: '#991B1B',
  },
  balanceBanner: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 16,
    padding: SpacingScale.lg,
    alignItems: 'center',
    marginBottom: SpacingScale.xl,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  balanceBannerLabel: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.primary.forestGreen,
  },
  balanceBannerAmount: {
    fontSize: 26,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginTop: 4,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.slate,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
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
    color: '#FFFFFF',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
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
    gap: 6,
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  errorText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#DC2626',
    flex: 1,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Palette.primary.paleGreen,
    padding: 12,
    borderRadius: 12,
    marginTop: SpacingScale.lg,
  },
  noticeText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    flex: 1,
    lineHeight: 16,
  },
  proceedBtn: {
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.xl,
  },
  proceedBtnDisabled: {
    opacity: 0.5,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  proceedBtnText: {
    fontSize: 15,
    fontFamily: 'P700',
    color: '#FFFFFF',
  },
});
