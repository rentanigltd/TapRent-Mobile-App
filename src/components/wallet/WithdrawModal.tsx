import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { UserBankAccount } from '@/types/bank';
import { WithdrawalPayload, WithdrawalPreviewResponse } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface WithdrawModalProps {
  visible: boolean;
  onClose: () => void;
  availableBalance: number;
  bankAccounts: UserBankAccount[];
  onOpenAddBank: () => void;
  onPreviewFee: (amount: number) => Promise<WithdrawalPreviewResponse | null>;
  onExecuteWithdrawal: (payload: WithdrawalPayload) => Promise<void>;
  isSubmitting: boolean;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  visible,
  onClose,
  availableBalance,
  bankAccounts,
  onOpenAddBank,
  onPreviewFee,
  onExecuteWithdrawal,
  isSubmitting,
}) => {
  const [amountStr, setAmountStr] = useState<string>('');
  const [selectedBankId, setSelectedBankId] = useState<string | undefined>(undefined);
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [preview, setPreview] = useState<WithdrawalPreviewResponse | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isBankPickerOpen, setIsBankPickerOpen] = useState<boolean>(false);

  const verifiedAccounts = bankAccounts.filter((b) => b.is_verified);
  const defaultAccount = verifiedAccounts.find((b) => b.is_default) || verifiedAccounts[0];

  const resetForm = () => {
    setAmountStr('');
    setPassword('');
    setPreview(null);
    setErrorMsg(null);
    setShowPassword(false);
    setIsBankPickerOpen(false);
  };

  const handleModalClose = () => {
    resetForm();
    onClose();
  };

  // Recalculate fee preview whenever amount changes (debounced in timer)
  useEffect(() => {
    let isMounted = true;
    const timer = setTimeout(async () => {
      const num = Number(amountStr);
      if (!num || num < 100) {
        if (isMounted) setPreview(null);
        return;
      }

      setIsPreviewLoading(true);
      try {
        const res = await onPreviewFee(num);
        if (isMounted) {
          setPreview(res);
        }
      } catch {
        if (isMounted) {
          setPreview(null);
        }
      } finally {
        if (isMounted) {
          setIsPreviewLoading(false);
        }
      }
    }, 400);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [amountStr, onPreviewFee]);

  const handleQuickPercent = (percent: number) => {
    const calculated = Math.floor((availableBalance * percent) / 100);
    setAmountStr(String(calculated));
    setErrorMsg(null);
  };

  const handleAmountChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setAmountStr(cleaned);
    setErrorMsg(null);
  };

  const selectedAccount =
    verifiedAccounts.find((b) => b.id === selectedBankId) || defaultAccount;

  const handleSubmit = async () => {
    const num = Number(amountStr);
    if (!num || num <= 0) {
      setErrorMsg('Please enter a valid withdrawal amount');
      return;
    }
    if (num > availableBalance) {
      setErrorMsg('Requested amount exceeds available balance');
      return;
    }
    if (!selectedAccount && verifiedAccounts.length === 0) {
      setErrorMsg('Please link and verify a bank account before withdrawing');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Password is required to confirm withdrawal authorization');
      return;
    }

    try {
      setErrorMsg(null);
      await onExecuteWithdrawal({
        amount: num,
        bank_account_id: selectedAccount?.id,
        password: password.trim(),
      });
      handleModalClose();
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        'Withdrawal request failed. Please check password and account balance.';
      setErrorMsg(msg);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleModalClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <View style={styles.card}>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.titleRow}>
                <View style={styles.iconCircle}>
                  <Ionicons name="arrow-up-circle-outline" size={20} color={Palette.primary.forestGreen} />
                </View>
                <Text style={styles.title}>Withdraw Funds</Text>
              </View>
              <TouchableOpacity onPress={handleModalClose} disabled={isSubmitting} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            {/* Available Balance Header */}
            <View style={styles.balanceHeader}>
              <Text style={styles.balanceHeaderLabel}>Available Balance</Text>
              <Text style={styles.balanceHeaderAmount}>
                ₦{availableBalance.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
              </Text>
            </View>

            {/* Bank Account Selector */}
            <Text style={styles.inputLabel}>Destination Bank Account</Text>
            {verifiedAccounts.length === 0 ? (
              <TouchableOpacity
                style={styles.addBankPrompt}
                onPress={() => {
                  onClose();
                  onOpenAddBank();
                }}
                activeOpacity={0.8}
              >
                <Ionicons name="add-circle-outline" size={18} color={Palette.primary.forestGreen} />
                <Text style={styles.addBankPromptText}>Link Bank Account</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={styles.bankSelectBtn}
                onPress={() => setIsBankPickerOpen(!isBankPickerOpen)}
                activeOpacity={0.8}
              >
                <View style={styles.bankSelectInfo}>
                  <Ionicons name="business-outline" size={18} color={Palette.primary.forestGreen} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.bankNameText} numberOfLines={1}>
                      {selectedAccount?.bank_name} • {selectedAccount?.masked_account_number}
                    </Text>
                    <Text style={styles.accountHolderText} numberOfLines={1}>
                      {selectedAccount?.account_name}
                    </Text>
                  </View>
                </View>
                <Ionicons
                  name={isBankPickerOpen ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color={Palette.neutrals.ash}
                />
              </TouchableOpacity>
            )}

            {/* Bank dropdown options */}
            {isBankPickerOpen && verifiedAccounts.length > 1 && (
              <View style={styles.bankDropdown}>
                {verifiedAccounts.map((acc) => {
                  const isChosen = acc.id === selectedAccount?.id;
                  return (
                    <TouchableOpacity
                      key={acc.id}
                      style={[styles.dropdownItem, isChosen && styles.dropdownItemChosen]}
                      onPress={() => {
                        setSelectedBankId(acc.id);
                        setIsBankPickerOpen(false);
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={styles.dropdownBankName}>{acc.bank_name}</Text>
                        <Text style={styles.dropdownAccountNum}>
                          {acc.masked_account_number} • {acc.account_name}
                        </Text>
                      </View>
                      {isChosen && (
                        <Ionicons name="checkmark-circle" size={16} color={Palette.primary.forestGreen} />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Amount Input */}
            <Text style={[styles.inputLabel, { marginTop: 14 }]}>Withdrawal Amount (₦)</Text>
            <View style={styles.inputWrapper}>
              <Text style={styles.currencyPrefix}>₦</Text>
              <TextInput
                style={styles.amountInput}
                placeholder="0.00"
                placeholderTextColor={Palette.neutrals.ash}
                keyboardType="number-pad"
                value={amountStr}
                onChangeText={handleAmountChange}
                editable={!isSubmitting}
              />
            </View>

            {/* Quick Percentage Chips */}
            <View style={styles.percentRow}>
              {[25, 50, 75, 100].map((pct) => (
                <TouchableOpacity
                  key={pct}
                  style={styles.percentChip}
                  onPress={() => handleQuickPercent(pct)}
                  disabled={isSubmitting}
                >
                  <Text style={styles.percentChipText}>{pct === 100 ? 'All' : `${pct}%`}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Fee Preview Breakdown */}
            {isPreviewLoading ? (
              <View style={styles.previewLoadingBox}>
                <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
                <Text style={styles.previewLoadingText}>Calculating platform fees...</Text>
              </View>
            ) : preview ? (
              <View style={styles.previewBox}>
                <View style={styles.previewRow}>
                  <Text style={styles.previewLabel}>Gross Amount:</Text>
                  <Text style={styles.previewVal}>₦{preview.requested_amount.toLocaleString()}</Text>
                </View>
                <View style={styles.previewRow}>
                  <Text style={styles.previewLabel}>
                    Processing Fee ({preview.fee_percentage}% capped at ₦{preview.fee_cap}):
                  </Text>
                  <Text style={[styles.previewVal, { color: '#DC2626' }]}>
                    -₦{preview.fee_amount.toLocaleString()}
                  </Text>
                </View>
                <View style={styles.previewDivider} />
                <View style={styles.previewRow}>
                  <Text style={styles.netPayoutLabel}>Net Settlement Payout:</Text>
                  <Text style={styles.netPayoutVal}>₦{preview.net_payout.toLocaleString()}</Text>
                </View>
              </View>
            ) : null}

            {/* Security Challenge: Password */}
            <Text style={[styles.inputLabel, { marginTop: 14 }]}>
              Account Password (Security Verification)
            </Text>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Enter your account password"
                placeholderTextColor={Palette.neutrals.ash}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={(t) => {
                  setPassword(t);
                  setErrorMsg(null);
                }}
                editable={!isSubmitting}
                autoCapitalize="none"
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeBtn}
              >
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={18}
                  color={Palette.neutrals.ash}
                />
              </TouchableOpacity>
            </View>

            {/* Error Message */}
            {errorMsg && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={16} color="#DC2626" />
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            {/* Disclaimers */}
            <View style={styles.disclaimerBox}>
              <Ionicons name="information-circle-outline" size={16} color={Palette.neutrals.slate} />
              <Text style={styles.disclaimerText}>
                Disbursements are processed immediately to your destination bank account via Paystack settlement.
              </Text>
            </View>

            {/* Submit Action */}
            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!amountStr || !password || isSubmitting) && styles.submitBtnDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!amountStr || !password || isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.submitBtnText}>Authorizing Withdrawal...</Text>
                </View>
              ) : (
                <Text style={styles.submitBtnText}>Confirm Withdrawal</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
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
    maxWidth: 440,
    maxHeight: '90%',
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
    marginBottom: SpacingScale.sm,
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
  balanceHeader: {
    backgroundColor: Palette.primary.paleGreen,
    padding: 12,
    borderRadius: 12,
    marginBottom: SpacingScale.md,
    alignItems: 'center',
  },
  balanceHeaderLabel: {
    fontSize: 11,
    fontFamily: 'P500',
    color: Palette.primary.forestGreen,
  },
  balanceHeaderAmount: {
    fontSize: 20,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginTop: 2,
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.slate,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bankSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.neutrals.lightGrey,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bankSelectInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  bankNameText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  accountHolderText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  addBankPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 12,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Palette.primary.forestGreen,
  },
  addBankPromptText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  bankDropdown: {
    marginTop: 4,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 10,
    paddingVertical: 4,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  dropdownItemChosen: {
    backgroundColor: Palette.primary.lightGreen,
  },
  dropdownBankName: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  dropdownAccountNum: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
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
  percentRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  percentChip: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Palette.neutrals.lightGrey,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  percentChipText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.slate,
  },
  previewLoadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.neutrals.lightGrey,
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
  },
  previewLoadingText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  previewBox: {
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  previewLabel: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  previewVal: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  previewDivider: {
    height: 1,
    backgroundColor: Palette.neutrals.border,
    marginVertical: 6,
  },
  netPayoutLabel: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  netPayoutVal: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  eyeBtn: {
    padding: 4,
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
  disclaimerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.neutrals.lightGrey,
    padding: 10,
    borderRadius: 8,
    marginTop: 12,
  },
  disclaimerText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    flex: 1,
    lineHeight: 15,
  },
  submitBtn: {
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.lg,
    marginBottom: SpacingScale.sm,
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitBtnText: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
