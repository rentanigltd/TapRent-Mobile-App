import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface TopUpModalProps {
  visible: boolean;
  onClose: () => void;
  onProceedToCheckout: (amount: number) => Promise<void>;
  isLoading: boolean;
}

const PRESET_AMOUNTS = [1000, 2500, 5000, 10000, 20000];

export const TopUpModal: React.FC<TopUpModalProps> = ({
  visible,
  onClose,
  onProceedToCheckout,
  isLoading,
}) => {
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
      await onProceedToCheckout(amountNum);
    } catch (err: any) {
      const msg = err?.data?.error || err?.data?.message || 'Failed to initialize top-up';
      setErrorMsg(msg);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <View style={styles.iconCircle}>
                <Ionicons name="wallet-outline" size={20} color={Palette.primary.forestGreen} />
              </View>
              <Text style={styles.title}>Top-Up Wallet</Text>
            </View>
            <TouchableOpacity onPress={onClose} disabled={isLoading} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
            </TouchableOpacity>
          </View>

          <Text style={styles.subtitle}>
            Fund your TAPRENT wallet balance via secure card or bank transfer checkout.
          </Text>

          {/* Quick Amount Chips */}
          <Text style={styles.sectionLabel}>Select Amount</Text>
          <View style={styles.presetGrid}>
            {PRESET_AMOUNTS.map((amt) => {
              const isSelected = selectedPreset === amt;
              return (
                <TouchableOpacity
                  key={amt}
                  style={[styles.presetChip, isSelected && styles.presetChipSelected]}
                  onPress={() => handleSelectPreset(amt)}
                  disabled={isLoading}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.presetText, isSelected && styles.presetTextSelected]}>
                    ₦{amt.toLocaleString()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Custom Input */}
          <Text style={[styles.sectionLabel, { marginTop: 14 }]}>Or Enter Custom Amount (₦)</Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.currencyPrefix}>₦</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0.00"
              placeholderTextColor={Palette.neutrals.ash}
              keyboardType="number-pad"
              value={customAmount}
              onChangeText={handleCustomChange}
              editable={!isLoading}
            />
          </View>

          {/* Error message */}
          {errorMsg && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color="#DC2626" />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          {/* Paystack Security Notice */}
          <View style={styles.noticeBox}>
            <Ionicons name="shield-checkmark-outline" size={16} color={Palette.primary.forestGreen} />
            <Text style={styles.noticeText}>
              Payments are processed securely via Paystack. Funds reflect immediately upon successful authorization.
            </Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.proceedBtn, (!customAmount || isLoading) && styles.proceedBtnDisabled]}
            onPress={handleProceed}
            disabled={!customAmount || isLoading}
            activeOpacity={0.85}
          >
            {isLoading ? (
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
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SpacingScale.md,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.primary.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  closeBtn: {
    padding: 4,
  },
  subtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginBottom: SpacingScale.md,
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
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Palette.neutrals.lightGrey,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  presetChipSelected: {
    backgroundColor: Palette.primary.forestGreen,
    borderColor: Palette.primary.forestGreen,
  },
  presetText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  presetTextSelected: {
    color: Palette.neutrals.white,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.lightGrey,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  currencyPrefix: {
    fontSize: 18,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontSize: 18,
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
    marginTop: 10,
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
    gap: 8,
    backgroundColor: Palette.primary.paleGreen,
    padding: 10,
    borderRadius: 10,
    marginTop: 14,
  },
  noticeText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    flex: 1,
    lineHeight: 15,
  },
  proceedBtn: {
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.lg,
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
    color: Palette.neutrals.white,
  },
});
