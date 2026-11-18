import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useWallet } from '@/hooks/useWallet';
import { UserBankAccount } from '@/types/bank';
import { WithdrawalPreviewResponse } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';

interface BackendFeeConfig {
  fee_percentage: number;
  fee_cap: number;
  currency: string;
}

let cachedWithdrawFeeConfig: BackendFeeConfig | null = null;

export default function WalletWithdrawScreen() {
  const {
    router,
    availableCash,
    isFrozen,
    handlePreviewFee,
    handleExecuteWithdrawal,
    isWithdrawing,
  } = useWallet();

  const { verifiedAccounts, defaultAccount } = useBankAccounts();

  const [amountStr, setAmountStr] = useState<string>('');
  const [selectedBankId, setSelectedBankId] = useState<string | undefined>(
    defaultAccount?.id
  );
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [feeConfig, setFeeConfig] = useState<BackendFeeConfig | null>(
    cachedWithdrawFeeConfig
  );
  const [isFeeLoading, setIsFeeLoading] = useState<boolean>(
    !cachedWithdrawFeeConfig
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isBankPickerOpen, setIsBankPickerOpen] = useState<boolean>(false);
  const [isAmountFocused, setIsAmountFocused] = useState<boolean>(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState<boolean>(false);

  const scrollViewRef = useRef<ScrollView>(null);

  const available = availableCash ?? 0;
  const selectedAccount = useMemo(() => {
    return verifiedAccounts.find((b) => b.id === selectedBankId) || defaultAccount;
  }, [verifiedAccounts, selectedBankId, defaultAccount]);

  const handlePreviewFeeRef = useRef(handlePreviewFee);
  useEffect(() => {
    handlePreviewFeeRef.current = handlePreviewFee;
  }, [handlePreviewFee]);

  const hasRequestedFeeRef = useRef(false);

  // Request backend fee rules once on mount (skip if already cached)
  useEffect(() => {
    if (cachedWithdrawFeeConfig) {
      console.log(
        '[Withdrawal Preview] Backend fee rule already cached. Skipping backend request:',
        cachedWithdrawFeeConfig
      );
      return;
    }

    if (hasRequestedFeeRef.current) {
      console.log(
        '[Withdrawal Preview] Backend fee rules request already in-flight or completed. Skipping duplicate call.'
      );
      return;
    }
    hasRequestedFeeRef.current = true;

    console.log(
      '[Withdrawal Preview] Requesting backend fee rules from server (one-time fetch)...'
    );
    handlePreviewFeeRef.current(1000)
      .then((res) => {
        if (res) {
          const config: BackendFeeConfig = {
            fee_percentage: res.fee_percentage,
            fee_cap: res.fee_cap,
            currency: res.currency || 'NGN',
          };
          cachedWithdrawFeeConfig = config;
          console.log(
            `[Withdrawal Preview] Backend fee rule received once: ${config.fee_percentage}% capped at ₦${config.fee_cap}. Caching rules locally:`,
            config
          );
          setFeeConfig(config);
        }
      })
      .catch((err) => {
        console.warn('[Withdrawal Preview] Failed to fetch backend fee rules:', err);
      })
      .finally(() => {
        setIsFeeLoading(false);
      });
  }, []);

  const numAmount = Number(amountStr) || 0;

  // Derive fee preview synchronously from backend fee rules without repeating network calls
  const preview: WithdrawalPreviewResponse | null = useMemo(() => {
    if (numAmount < 100) return null;

    const percentage =
      feeConfig?.fee_percentage ?? cachedWithdrawFeeConfig?.fee_percentage ?? 10;
    const cap = feeConfig?.fee_cap ?? cachedWithdrawFeeConfig?.fee_cap ?? 500;
    const currency =
      feeConfig?.currency ?? cachedWithdrawFeeConfig?.currency ?? 'NGN';

    const fee_amount = Math.min(Math.round((numAmount * percentage) / 100), cap);
    const net_payout = Math.max(0, numAmount - fee_amount);

    const calculated: WithdrawalPreviewResponse = {
      requested_amount: numAmount,
      fee_percentage: percentage,
      fee_cap: cap,
      fee_amount,
      net_payout,
      currency,
    };

    console.log(
      `[Withdrawal Preview] Response already given once. Calculated locally for ₦${numAmount} using backend rules (${percentage}% capped at ₦${cap}):`,
      calculated
    );

    return calculated;
  }, [numAmount, feeConfig]);

  const isPreviewLoading = isFeeLoading && numAmount >= 100 && !feeConfig;

  // Active percentage chip calculation
  const activePercent = useMemo(() => {
    if (available <= 0 || numAmount <= 0) return null;
    return [25, 50, 75, 100].find(
      (pct) => Math.floor((available * pct) / 100) === numAmount
    );
  }, [available, numAmount]);

  const handleQuickPercent = (percent: number) => {
    const calculated = Math.floor((available * percent) / 100);
    setAmountStr(String(calculated));
    setErrorMsg(null);
  };

  // Dynamic font sizing for amount input so large numbers don't push content off screen
  const amountFontSize = useMemo(() => {
    const len = amountStr.length;
    if (len > 8) return 18;
    if (len > 6) return 22;
    if (len > 5) return 24;
    return 28;
  }, [amountStr.length]);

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

  const isFormReady = Boolean(
    numAmount > 0 &&
    numAmount <= available &&
    password.trim().length > 0 &&
    !isWithdrawing &&
    !isFrozen &&
    availableCash !== null
  );

  const getBankInitials = (name?: string) => {
    if (!name) return 'BK';
    const clean = name.replace(/[^a-zA-Z]/g, ' ').trim();
    const parts = clean.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase() || 'BK';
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
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        style={{ flex: 1 }}
      >
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Platform.OS === 'ios' ? 80 : 50 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* Frozen Alert */}
          {isFrozen && (
            <View style={styles.frozenBanner}>
              <View style={styles.frozenIconCircle}>
                <Ionicons name="lock-closed" size={16} color="#DC2626" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.frozenTitle}>Wallet Suspended</Text>
                <Text style={styles.frozenBannerText}>
                  Withdrawal disbursements are currently disabled on your account. Please contact TapRent support.
                </Text>
              </View>
            </View>
          )}

          {/* HERO AVAILABLE BALANCE CARD */}
          <View style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <View style={styles.heroLabelRow}>
                <View style={[styles.heroDot, isFrozen ? styles.heroDotFrozen : styles.heroDotActive]} />
                <Text style={styles.heroLabel}>AVAILABLE TO WITHDRAW</Text>
              </View>
              <View style={styles.heroStatusPill}>
                <Ionicons
                  name={isFrozen ? 'close-circle' : 'checkmark-circle'}
                  size={12}
                  color={isFrozen ? '#FCA5A5' : '#86EFAC'}
                />
                <Text style={styles.heroStatusText}>{isFrozen ? 'Frozen' : 'Active Wallet'}</Text>
              </View>
            </View>

            <View style={styles.heroFigureRow}>
              <Text style={styles.heroCurrencySymbol}>₦</Text>
              <Text style={styles.heroAmountText}>
                {availableCash !== null
                  ? availableCash.toLocaleString('en-NG', { minimumFractionDigits: 2 })
                  : '0.00'}
              </Text>
            </View>

            {available > 0 && !isFrozen && (
              <TouchableOpacity
                style={styles.heroQuickActionBtn}
                onPress={() => handleQuickPercent(100)}
                activeOpacity={0.75}
              >
                <Ionicons name="flash" size={12} color="#A7F3D0" />
                <Text style={styles.heroQuickActionText}>
                  Use Maximum Balance (₦{available.toLocaleString()})
                </Text>
              </TouchableOpacity>
            )}
          </View>

          {/* DESTINATION SETTLEMENT ACCOUNT */}
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionLabel}>DESTINATION SETTLEMENT ACCOUNT</Text>
            {verifiedAccounts.length > 1 && (
              <TouchableOpacity
                onPress={() => setIsBankPickerOpen(true)}
                activeOpacity={0.7}
              >
                <Text style={styles.switchBankLink}>Switch Bank</Text>
              </TouchableOpacity>
            )}
          </View>

          {verifiedAccounts.length === 0 ? (
            <TouchableOpacity
              style={styles.addBankPrompt}
              onPress={() => router.push('/(app)/wallet/add-bank')}
              activeOpacity={0.8}
            >
              <View style={styles.addBankIconCircle}>
                <Ionicons name="add" size={20} color={Palette.primary.forestGreen} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.addBankPromptTitle}>No Linked Bank Account</Text>
                <Text style={styles.addBankPromptSub}>
                  Link your verified 10-digit NUBAN account to receive payouts.
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={Palette.primary.forestGreen} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.bankCard}
              onPress={() => {
                if (verifiedAccounts.length > 1) {
                  setIsBankPickerOpen(true);
                }
              }}
              activeOpacity={verifiedAccounts.length > 1 ? 0.75 : 1}
            >
              <View style={styles.bankAvatarCircle}>
                <Text style={styles.bankAvatarText}>
                  {getBankInitials(selectedAccount?.bank_name)}
                </Text>
              </View>

              <View style={styles.bankInfoCol}>
                <View style={styles.bankNameRow}>
                  <Text style={styles.bankNameText} numberOfLines={1}>
                    {selectedAccount?.bank_name}
                  </Text>
                  <View style={styles.verifiedBadge}>
                    <Ionicons name="checkmark-circle" size={11} color={Palette.semantic.successGreen} />
                    <Text style={styles.verifiedBadgeText}>Verified</Text>
                  </View>
                </View>

                <Text style={styles.bankAccountMeta} numberOfLines={1}>
                  {selectedAccount?.masked_account_number} • {selectedAccount?.account_name}
                </Text>
              </View>

              {verifiedAccounts.length > 1 && (
                <View style={styles.switchIconBox}>
                  <Ionicons name="swap-vertical" size={16} color={Palette.primary.forestGreen} />
                </View>
              )}
            </TouchableOpacity>
          )}

          {/* WITHDRAWAL AMOUNT INPUT */}
          <Text style={[styles.sectionLabel, { marginTop: SpacingScale.lg }]}>
            WITHDRAWAL AMOUNT
          </Text>

          <View
            style={[
              styles.amountContainer,
              isAmountFocused && styles.amountContainerFocused,
            ]}
          >
            <Text style={[styles.amountPrefix, { fontSize: amountFontSize }]}>₦</Text>
            <TextInput
              style={[styles.amountInput, { fontSize: amountFontSize }]}
              placeholder="0.00"
              placeholderTextColor={Palette.neutrals.silver}
              keyboardType="number-pad"
              value={amountStr}
              onChangeText={handleAmountChange}
              editable={!isWithdrawing && !isFrozen}
              maxLength={12}
              returnKeyType="done"
              onFocus={() => {
                setIsAmountFocused(true);
                setTimeout(() => {
                  scrollViewRef.current?.scrollTo({ y: 150, animated: true });
                }, 100);
              }}
              onBlur={() => setIsAmountFocused(false)}
            />
            {amountStr.length > 0 && !isWithdrawing && (
              <TouchableOpacity
                onPress={() => handleAmountChange('')}
                style={styles.clearAmountBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="close-circle" size={20} color={Palette.neutrals.silver} />
              </TouchableOpacity>
            )}
          </View>

          {/* QUICK PERCENTAGE CHIPS */}
          <View style={styles.percentRow}>
            {[25, 50, 75, 100].map((pct) => {
              const isSelected = activePercent === pct;
              const label = pct === 100 ? 'Max (100%)' : `${pct}%`;
              return (
                <TouchableOpacity
                  key={pct}
                  style={[
                    styles.percentChip,
                    isSelected && styles.percentChipSelected,
                  ]}
                  onPress={() => handleQuickPercent(pct)}
                  disabled={isWithdrawing || isFrozen || available <= 0}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.percentChipText,
                      isSelected && styles.percentChipTextSelected,
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* UNIFIED SETTLEMENT & FEE CARD */}
          <View style={styles.summarySectionWrapper}>
            {isPreviewLoading ? (
              <View style={styles.previewLoadingBox}>
                <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
                <Text style={styles.previewLoadingText}>Calculating live payout fees...</Text>
              </View>
            ) : preview ? (
              <View style={styles.breakdownCard}>
                <View style={styles.breakdownHeaderRow}>
                  <View style={styles.breakdownTitleRow}>
                    <Ionicons name="receipt-outline" size={16} color={Palette.primary.forestGreen} />
                    <Text style={styles.breakdownTitle}>Settlement Breakdown</Text>
                  </View>
                  <View style={styles.breakdownDirectPill}>
                    <Ionicons name="flash" size={11} color={Palette.primary.forestGreen} />
                    <Text style={styles.breakdownDirectText}>Instant Settlement</Text>
                  </View>
                </View>

                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel} numberOfLines={1} ellipsizeMode="tail">
                    Gross Withdrawal Amount
                  </Text>
                  <Text style={styles.breakdownValue} numberOfLines={1}>
                    ₦{preview.requested_amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                  </Text>
                </View>

                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel} numberOfLines={1} ellipsizeMode="tail">
                    Platform Fee ({preview.fee_percentage}% capped at ₦{preview.fee_cap})
                  </Text>
                  <Text style={styles.breakdownFeeValue} numberOfLines={1}>
                    -₦{preview.fee_amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                  </Text>
                </View>

                <View style={styles.breakdownDivider} />

                <View style={styles.breakdownTotalRow}>
                  <View style={styles.netPayoutCol}>
                    <Text style={styles.netPayoutLabel}>Net Payout to Bank</Text>
                    <Text
                      style={styles.netPayoutSub}
                      numberOfLines={1}
                      ellipsizeMode="tail"
                    >
                      Disbursed to {selectedAccount?.bank_name || 'verified account'}
                    </Text>
                  </View>
                  <Text
                    style={styles.netPayoutAmount}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.75}
                  >
                    ₦{preview.net_payout.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                  </Text>
                </View>

                <View style={styles.settlementNoteBox}>
                  <Ionicons name="shield-checkmark" size={13} color={Palette.primary.forestGreen} />
                  <Text style={styles.settlementNoteText}>
                    Disbursed directly via Paystack transfer network.
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.policyCard}>
                <View style={styles.policyIconCircle}>
                  <Ionicons name="shield-checkmark" size={18} color={Palette.primary.forestGreen} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.policyTitle}>Transparent 10% Platform Fee</Text>
                  <Text style={styles.policyText}>
                    Withdrawals incur a 10% platform fee, capped at ₦500 maximum. Payouts disburse directly to your verified bank account via Paystack.
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* PASSWORD SECURITY CHALLENGE */}
          <Text style={[styles.sectionLabel, { marginTop: SpacingScale.lg }]}>
            ACCOUNT PASSWORD AUTHORIZATION
          </Text>

          <View
            style={[
              styles.passwordWrapper,
              isPasswordFocused && styles.passwordWrapperFocused,
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={18}
              color={Palette.primary.forestGreen}
              style={{ marginRight: 10 }}
            />
            <TextInput
              style={styles.passwordInput}
              placeholder="Enter your account password"
              placeholderTextColor={Palette.neutrals.silver}
              secureTextEntry={!showPassword}
              value={password}
              onChangeText={(t) => {
                setPassword(t);
                setErrorMsg(null);
              }}
              editable={!isWithdrawing && !isFrozen}
              autoCapitalize="none"
              returnKeyType="done"
              onFocus={() => {
                setIsPasswordFocused(true);
                setTimeout(() => {
                  scrollViewRef.current?.scrollToEnd({ animated: true });
                }, 150);
              }}
              onBlur={() => setIsPasswordFocused(false)}
            />
            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
              style={styles.eyeBtn}
              activeOpacity={0.7}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color={Palette.neutrals.ash}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.securityHint}>
            <Ionicons name="shield-checkmark-outline" size={12} color={Palette.neutrals.ash} /> Security check: protects against unauthorized disbursements.
          </Text>

          {/* ERROR ALERT */}
          {errorMsg && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={Palette.semantic.error} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          {/* SUBMIT ACTION BUTTON */}
          <TouchableOpacity
            style={[
              styles.submitBtn,
              !isFormReady && styles.submitBtnDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!isFormReady}
            activeOpacity={0.85}
          >
            {isWithdrawing ? (
              <View style={styles.btnRow}>
                <ActivityIndicator size="small" color={Palette.neutrals.white} />
                <Text style={styles.submitBtnText}>Authorizing Withdrawal...</Text>
              </View>
            ) : (
              <View style={styles.btnRow}>
                <Text
                  style={[styles.submitBtnText, !isFormReady && styles.submitBtnTextDisabled]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                >
                  {preview?.net_payout
                    ? `Withdraw ₦${preview.net_payout.toLocaleString()}`
                    : 'Confirm Withdrawal'}
                </Text>
                <Ionicons
                  name="arrow-forward-circle"
                  size={20}
                  color={isFormReady ? Palette.neutrals.white : Palette.neutrals.ash}
                />
              </View>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* MULTI-BANK SELECTION MODAL */}
      <Modal
        visible={isBankPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsBankPickerOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsBankPickerOpen(false)}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeaderRow}>
              <View>
                <Text style={styles.modalTitle}>Choose Settlement Account</Text>
                <Text style={styles.modalSubtitle}>
                  Select which verified account to send funds to
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsBankPickerOpen(false)}
                style={styles.modalCloseBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 320 }} showsVerticalScrollIndicator={false}>
              {verifiedAccounts.map((acc: UserBankAccount) => {
                const isChosen = acc.id === selectedAccount?.id;
                return (
                  <TouchableOpacity
                    key={acc.id}
                    style={[
                      styles.modalBankOption,
                      isChosen && styles.modalBankOptionChosen,
                    ]}
                    onPress={() => {
                      setSelectedBankId(acc.id);
                      setIsBankPickerOpen(false);
                    }}
                    activeOpacity={0.75}
                  >
                    <View
                      style={[
                        styles.bankAvatarCircle,
                        isChosen && styles.bankAvatarCircleChosen,
                      ]}
                    >
                      <Text
                        style={[
                          styles.bankAvatarText,
                          isChosen && styles.bankAvatarTextChosen,
                        ]}
                      >
                        {getBankInitials(acc.bank_name)}
                      </Text>
                    </View>

                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={styles.modalBankName}>{acc.bank_name}</Text>
                      <Text style={styles.modalAccountNum}>
                        {acc.masked_account_number} • {acc.account_name}
                      </Text>
                    </View>

                    {isChosen && (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color={Palette.primary.forestGreen}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TouchableOpacity
              style={styles.modalAddBankBtn}
              onPress={() => {
                setIsBankPickerOpen(false);
                router.push('/(app)/wallet/add-bank');
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="add-circle-outline" size={18} color={Palette.primary.forestGreen} />
              <Text style={styles.modalAddBankText}>Link Another Bank Account</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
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
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.sm,
    flexGrow: 1,
  },
  frozenBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 14,
    borderRadius: 16,
    marginBottom: 6,
  },
  frozenIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  frozenTitle: {
    fontSize: 13,
    fontFamily: 'P700',
    color: '#991B1B',
    marginBottom: 2,
  },
  frozenBannerText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: '#B91C1C',
    lineHeight: 16,
  },
  heroCard: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 22,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    shadowColor: Palette.primary.darkGreen,
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    marginBottom: SpacingScale.sm,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  heroLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  heroDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  heroDotActive: {
    backgroundColor: '#4ADE80',
  },
  heroDotFrozen: {
    backgroundColor: '#F87171',
  },
  heroLabel: {
    fontSize: 11,
    fontFamily: 'P600',
    color: '#A7F3D0',
    letterSpacing: 0.8,
  },
  heroStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  heroStatusText: {
    fontSize: 11,
    fontFamily: 'P500',
    color: '#A7F3D0',
  },
  heroFigureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginVertical: 4,
  },
  heroCurrencySymbol: {
    fontSize: 24,
    fontFamily: 'P700',
    color: '#A7F3D0',
    marginRight: 4,
    marginTop: 4,
  },
  heroAmountText: {
    fontSize: 34,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    letterSpacing: -0.5,
  },
  heroQuickActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    marginTop: 6,
  },
  heroQuickActionText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: '#A7F3D0',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 6,
  },
  sectionLabel: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.neutrals.slate,
    letterSpacing: 0.6,
  },
  switchBankLink: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  bankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  bankAvatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  bankAvatarCircleChosen: {
    backgroundColor: Palette.primary.forestGreen,
    borderColor: Palette.primary.forestGreen,
  },
  bankAvatarText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  bankAvatarTextChosen: {
    color: Palette.neutrals.white,
  },
  bankInfoCol: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  bankNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  bankNameText: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flexShrink: 1,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Palette.semantic.successBg,
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  verifiedBadgeText: {
    fontSize: 10,
    fontFamily: 'P600',
    color: Palette.semantic.successGreen,
  },
  bankAccountMeta: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  switchIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBankPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1.5,
    borderColor: '#C7EAD4',
    borderStyle: 'dashed',
    gap: 12,
  },
  addBankIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBankPromptTitle: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  addBankPromptSub: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 1,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.neutrals.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  amountContainerFocused: {
    borderColor: Palette.primary.forestGreen,
    backgroundColor: '#FAFCFA',
  },
  amountPrefix: {
    fontSize: 28,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 28,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    letterSpacing: -0.5,
    padding: 0,
  },
  clearAmountBtn: {
    padding: 4,
  },
  percentRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  percentChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  percentChipSelected: {
    backgroundColor: Palette.primary.forestGreen,
    borderColor: Palette.primary.forestGreen,
  },
  percentChipText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.slate,
  },
  percentChipTextSelected: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  summarySectionWrapper: {
    marginTop: 6,
  },
  previewLoadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  previewLoadingText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  breakdownCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 18,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    gap: 8,
  },
  breakdownHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
  },
  breakdownTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  breakdownTitle: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  breakdownDirectPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  breakdownDirectText: {
    fontSize: 10,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  breakdownLabel: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    flex: 1,
  },
  breakdownValue: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    flexShrink: 0,
    textAlign: 'right',
  },
  breakdownFeeValue: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.semantic.error,
    flexShrink: 0,
    textAlign: 'right',
  },
  breakdownDivider: {
    height: 1,
    backgroundColor: Palette.neutrals.mist,
    marginVertical: 4,
  },
  breakdownTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    gap: 12,
  },
  netPayoutCol: {
    flex: 1,
    marginRight: 8,
  },
  netPayoutLabel: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  netPayoutSub: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  netPayoutAmount: {
    fontSize: 20,
    fontFamily: 'P700',
    color: Palette.semantic.successGreen,
    letterSpacing: -0.3,
    flexShrink: 0,
    textAlign: 'right',
  },
  settlementNoteBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 4,
  },
  settlementNoteText: {
    fontSize: 11,
    fontFamily: 'P500',
    color: Palette.primary.darkGreen,
  },
  policyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.primary.lightGreen,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#C7EAD4',
  },
  policyIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  policyTitle: {
    fontSize: 12,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: 2,
  },
  policyText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    lineHeight: 16,
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.neutrals.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  passwordWrapperFocused: {
    borderColor: Palette.primary.forestGreen,
    backgroundColor: '#FAFCFA',
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    padding: 0,
  },
  eyeBtn: {
    padding: 4,
  },
  securityHint: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 4,
    marginLeft: 2,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.semantic.errorBg,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 12,
    borderRadius: 12,
    marginTop: 4,
  },
  errorText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    flex: 1,
  },
  submitBtn: {
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: 16,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.xl,
    shadowColor: Palette.primary.forestGreen,
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  submitBtnDisabled: {
    backgroundColor: '#E5E7EB',
    shadowOpacity: 0,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitBtnText: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  submitBtnTextDisabled: {
    color: Palette.neutrals.ash,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.lg,
    paddingBottom: SpacingScale.xl,
    gap: SpacingScale.md,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
  },
  modalTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  modalSubtitle: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 6,
    backgroundColor: '#F3F4F6',
    borderRadius: 18,
  },
  modalBankOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SpacingScale.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    marginBottom: 8,
    backgroundColor: Palette.neutrals.white,
  },
  modalBankOptionChosen: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.forestGreen,
  },
  modalBankName: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  modalAccountNum: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  modalAddBankBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  modalAddBankText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
});
