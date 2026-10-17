import { WalletFeePolicyCard } from '@/components/wallet';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useWallet } from '@/hooks/useWallet';
import { WithdrawalPreviewResponse } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useState } from 'react';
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

export default function WalletWithdrawScreen() {
  const {
    router,
    availableCash,
    isFrozen,
    handlePreviewFee,
    handleExecuteWithdrawal,
    isWithdrawing,
  } = useWallet();

  const {
    verifiedAccounts,
    defaultAccount,
  } = useBankAccounts();

  const [amountStr, setAmountStr] = useState<string>('');
  const [selectedBankId, setSelectedBankId] = useState<string | undefined>(
    defaultAccount?.id
  );
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [preview, setPreview] = useState<WithdrawalPreviewResponse | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isBankPickerOpen, setIsBankPickerOpen] = useState<boolean>(false);

  const available = availableCash ?? 0;
  const selectedAccount =
    verifiedAccounts.find((b) => b.id === selectedBankId) || defaultAccount;

  // Debounced fee preview calculation from backend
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
        const res = await handlePreviewFee(num);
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
  }, [amountStr, handlePreviewFee]);

  const handleQuickPercent = (percent: number) => {
    const calculated = Math.floor((available * percent) / 100);
    setAmountStr(String(calculated));
    setErrorMsg(null);
  };

  const handleAmountChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setAmountStr(cleaned);
    setErrorMsg(null);
  };

  const handleSubmit = async () => {
    if (isFrozen) {
      setErrorMsg('Your wallet is frozen. Withdrawals are disabled.');
      return;
    }

    if (availableCash === null) {
      setErrorMsg('Wallet balance unavailable. Please check connection and try again.');
      return;
    }

    const num = Number(amountStr);
    if (!num || num <= 0) {
      setErrorMsg('Please enter a valid withdrawal amount');
      return;
    }
    if (num > available) {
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
      await handleExecuteWithdrawal({
        amount: num,
        bank_account_id: selectedAccount?.id,
        password: password.trim(),
      });
      router.back();
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        'Withdrawal request failed. Please check password and account balance.';
      setErrorMsg(msg);
    }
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
        <Text style={styles.headerTitle}>Withdraw Funds</Text>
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
          {/* Frozen Alert */}
          {isFrozen && (
            <View style={styles.frozenBanner}>
              <Ionicons name="lock-closed" size={18} color="#DC2626" />
              <Text style={styles.frozenBannerText}>
                Your wallet is currently frozen. Withdrawals are restricted. Please contact Renta support.
              </Text>
            </View>
          )}

          {/* Available Balance Header */}
          <View style={styles.balanceHeader}>
            <Text style={styles.balanceHeaderLabel}>Available Balance</Text>
            <Text style={styles.balanceHeaderAmount}>
              {availableCash !== null
                ? `₦${availableCash.toLocaleString('en-NG', { minimumFractionDigits: 2 })}`
                : 'Unavailable'}
            </Text>
          </View>

          {/* Destination Bank Account Section */}
          <Text style={styles.inputLabel}>Destination Settlement Account</Text>
          {verifiedAccounts.length === 0 ? (
            <TouchableOpacity
              style={styles.addBankPrompt}
              onPress={() => router.push('/(app)/wallet/add-bank')}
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
                <Ionicons name="business-outline" size={20} color={Palette.primary.forestGreen} />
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

          {/* Bank Dropdown Options */}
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
          <Text style={[styles.inputLabel, { marginTop: SpacingScale.lg }]}>
            Withdrawal Amount (₦)
          </Text>
          <View style={styles.inputWrapper}>
            <Text style={styles.currencyPrefix}>₦</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="0.00"
              placeholderTextColor={Palette.neutrals.ash}
              keyboardType="number-pad"
              value={amountStr}
              onChangeText={handleAmountChange}
              editable={!isWithdrawing && !isFrozen}
            />
          </View>

          {/* Quick Percentage Chips */}
          <View style={styles.percentRow}>
            {[25, 50, 75, 100].map((pct) => (
              <TouchableOpacity
                key={pct}
                style={styles.percentChip}
                onPress={() => handleQuickPercent(pct)}
                disabled={isWithdrawing || isFrozen}
              >
                <Text style={styles.percentChipText}>{pct === 100 ? 'All' : `${pct}%`}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Dynamic Fee Preview Card from Backend */}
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

          {/* Platform Fee & Settlement Rules Card */}
          <View style={{ marginTop: SpacingScale.md }}>
            <WalletFeePolicyCard
              feePercentage={preview?.fee_percentage ?? 10}
              feeCap={preview?.fee_cap ?? 500}
            />
          </View>

          {/* Password Security Challenge */}
          <Text style={[styles.inputLabel, { marginTop: SpacingScale.lg }]}>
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
              editable={!isWithdrawing && !isFrozen}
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
              Disbursements are settled immediately to your verified destination bank account. Bank network processing times may apply.
            </Text>
          </View>

          {/* Submit Action */}
          <TouchableOpacity
            style={[
              styles.submitBtn,
              (!amountStr || !password || isWithdrawing || isFrozen || availableCash === null) &&
                styles.submitBtnDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!amountStr || !password || isWithdrawing || isFrozen || availableCash === null}
            activeOpacity={0.85}
          >
            {isWithdrawing ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color="#FFFFFF" />
                <Text style={styles.submitBtnText}>Authorizing Withdrawal...</Text>
              </View>
            ) : (
              <Text style={styles.submitBtnText}>Confirm Withdrawal</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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
  balanceHeader: {
    backgroundColor: Palette.primary.paleGreen,
    padding: SpacingScale.lg,
    borderRadius: 16,
    marginBottom: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  balanceHeaderLabel: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.primary.forestGreen,
  },
  balanceHeaderAmount: {
    fontSize: 26,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginTop: 4,
  },
  inputLabel: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.slate,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bankSelectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  bankSelectInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  bankNameText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  accountHolderText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  addBankPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    padding: 14,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: Palette.primary.forestGreen,
  },
  addBankPromptText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  bankDropdown: {
    marginTop: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 12,
    paddingVertical: 6,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  dropdownItemChosen: {
    backgroundColor: Palette.primary.lightGreen,
  },
  dropdownBankName: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  dropdownAccountNum: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 1,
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
  percentRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  percentChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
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
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  previewLoadingText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  previewBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  previewLabel: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  previewVal: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  previewDivider: {
    height: 1,
    backgroundColor: Palette.neutrals.border,
    marginVertical: 8,
  },
  netPayoutLabel: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  netPayoutVal: {
    fontSize: 16,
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
    marginTop: 12,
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
    gap: 8,
    backgroundColor: Palette.primary.paleGreen,
    padding: 12,
    borderRadius: 12,
    marginTop: SpacingScale.lg,
  },
  disclaimerText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    flex: 1,
    lineHeight: 16,
  },
  submitBtn: {
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.xl,
    marginBottom: SpacingScale.lg,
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
    color: '#FFFFFF',
  },
});
