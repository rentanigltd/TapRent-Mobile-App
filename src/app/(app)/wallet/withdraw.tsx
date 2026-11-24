import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { useWallet } from '@/hooks/useWallet';
import { UserBankAccount } from '@/types/bank';
import { WithdrawalPreviewResponse } from '@/types/wallet';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

const PREVIEW_DEBOUNCE_MS = 350;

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

  // Authoritative server preview state (never falls back to hardcoded fee percentages/caps)
  const [preview, setPreview] = useState<WithdrawalPreviewResponse | null>(null);
  const [previewKey, setPreviewKey] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState<boolean>(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isBankPickerOpen, setIsBankPickerOpen] = useState<boolean>(false);
  const [isAmountFocused, setIsAmountFocused] = useState<boolean>(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState<boolean>(false);

  const scrollViewRef = useRef<ScrollView>(null);
  const previewRequestSeqRef = useRef<number>(0);
  const isSubmittingRef = useRef<boolean>(false);

  const available = availableCash ?? 0;
  const selectedAccount = useMemo(() => {
    return verifiedAccounts.find((b) => b.id === selectedBankId) || defaultAccount;
  }, [verifiedAccounts, selectedBankId, defaultAccount]);

  const numAmount = Number(amountStr) || 0;
  const currentPreviewKey = `${numAmount}:${selectedAccount?.id || 'default'}`;

  const fetchAuthoritativePreview = useCallback(
    async (amount: number, targetKey: string) => {
      const requestSeq = ++previewRequestSeqRef.current;
      setIsPreviewLoading(true);
      setPreviewError(null);
      setPreview(null);
      setPreviewKey(null);

      try {
        const res = await handlePreviewFee(amount);
        if (requestSeq !== previewRequestSeqRef.current) {
          return;
        }

        if (
          res &&
          typeof res.fee_amount === 'number' &&
          typeof res.net_payout === 'number' &&
          typeof res.requested_amount === 'number'
        ) {
          setPreview(res);
          setPreviewKey(targetKey);
          setPreviewError(null);
        } else {
          setPreview(null);
          setPreviewKey(null);
          setPreviewError(
            'Unable to retrieve live withdrawal fee preview from server. Please retry before confirming.'
          );
        }
      } catch {
        if (requestSeq !== previewRequestSeqRef.current) {
          return;
        }
        setPreview(null);
        setPreviewKey(null);
        setPreviewError(
          'Unable to retrieve live withdrawal fee preview from server. Please retry before confirming.'
        );
      } finally {
        if (requestSeq === previewRequestSeqRef.current) {
          setIsPreviewLoading(false);
        }
      }
    },
    [handlePreviewFee]
  );

  const invalidatePreview = useCallback(() => {
    previewRequestSeqRef.current += 1;
    setPreview(null);
    setPreviewKey(null);
    setPreviewError(null);
    setIsPreviewLoading(false);
  }, []);

  // Fetch a fresh authoritative preview from POST /user/wallet/withdraw/preview
  // whenever amount or destination account changes. Stale previews are already
  // excluded by `previewKey === currentPreviewKey`.
  useEffect(() => {
    previewRequestSeqRef.current += 1;

    if (isFrozen || availableCash === null || numAmount < 100 || numAmount > available) {
      return;
    }

    const timer = setTimeout(() => {
      fetchAuthoritativePreview(numAmount, currentPreviewKey);
    }, PREVIEW_DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [
    available,
    availableCash,
    currentPreviewKey,
    fetchAuthoritativePreview,
    isFrozen,
    numAmount,
  ]);

  const handleRetryPreview = useCallback(() => {
    if (numAmount >= 100 && numAmount <= available && !isFrozen && availableCash !== null) {
      fetchAuthoritativePreview(numAmount, currentPreviewKey);
    }
  }, [available, availableCash, currentPreviewKey, fetchAuthoritativePreview, isFrozen, numAmount]);

  const hasValidCurrentPreview = Boolean(
    preview &&
      previewKey === currentPreviewKey &&
      !isPreviewLoading &&
      !previewError
  );

  const activePercent = useMemo(() => {
    if (available <= 0 || numAmount <= 0) return null;
    return [25, 50, 75, 100].find(
      (pct) => Math.floor((available * pct) / 100) === numAmount
    );
  }, [available, numAmount]);

  const handleQuickPercent = (percent: number) => {
    const calculated = Math.floor((available * percent) / 100);
    invalidatePreview();
    setAmountStr(String(calculated));
    setErrorMsg(null);
  };

  const amountFontSize = useMemo(() => {
    const len = amountStr.length;
    if (len > 8) return 18;
    if (len > 6) return 22;
    if (len > 5) return 24;
    return 28;
  }, [amountStr.length]);

  const handleAmountChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    invalidatePreview();
    setAmountStr(cleaned);
    setErrorMsg(null);
  };

  const handleSubmit = async () => {
    if (isSubmittingRef.current || isWithdrawing) {
      return;
    }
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
    if (!hasValidCurrentPreview) {
      setErrorMsg(
        'A valid live fee preview is required before submitting a withdrawal. Please retry fee preview.'
      );
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Password is required to confirm withdrawal authorization');
      return;
    }

    isSubmittingRef.current = true;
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
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const isFormReady = Boolean(
    numAmount >= 100 &&
      numAmount <= available &&
      hasValidCurrentPreview &&
      (selectedAccount || verifiedAccounts.length > 0) &&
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
          Withdraw Funds
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        style={styles.flexContainer}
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
            <View style={styles.frozenBanner} accessibilityRole="alert">
              <View style={styles.frozenIconCircle}>
                <Ionicons name="lock-closed" size={16} color={Palette.semantic.error} />
              </View>
              <View style={styles.flexContainer}>
                <Text style={styles.frozenTitle}>Wallet Suspended</Text>
                <Text style={styles.frozenBannerText}>
                  Withdrawal disbursements are currently disabled on your account. Please contact TAPRENT support.
                </Text>
              </View>
            </View>
          )}

          {/* HERO AVAILABLE BALANCE CARD */}
          <View style={styles.heroCard}>
            <View style={styles.heroTopRow}>
              <View style={styles.heroLabelRow}>
                <View
                  style={[
                    styles.heroDot,
                    isFrozen ? styles.heroDotFrozen : styles.heroDotActive,
                  ]}
                />
                <Text style={styles.heroLabel}>AVAILABLE TO WITHDRAW</Text>
              </View>
              <View style={styles.heroStatusPill}>
                <Ionicons
                  name={isFrozen ? 'close-circle' : 'checkmark-circle'}
                  size={12}
                  color={isFrozen ? '#FCA5A5' : '#86EFAC'}
                />
                <Text style={styles.heroStatusText}>
                  {isFrozen ? 'Frozen' : 'Active Wallet'}
                </Text>
              </View>
            </View>

            <View style={styles.heroFigureRow}>
              <Text style={styles.heroCurrencySymbol}>₦</Text>
              <Text
                style={styles.heroAmountText}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
              >
                {availableCash !== null
                  ? availableCash.toLocaleString('en-NG', { minimumFractionDigits: 2 })
                  : 'Unavailable'}
              </Text>
            </View>

            {available > 0 && !isFrozen && (
              <TouchableOpacity
                style={styles.heroQuickActionBtn}
                onPress={() => handleQuickPercent(100)}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="Use maximum available balance"
              >
                <Ionicons name="flash" size={12} color="#A7F3D0" />
                <Text style={styles.heroQuickActionText}>
                  Use Maximum Balance (₦{available.toLocaleString('en-NG')})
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
                style={styles.switchBankBtn}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Switch settlement bank account"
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
              accessibilityRole="button"
              accessibilityLabel="Link a verified bank account"
            >
              <View style={styles.addBankIconCircle}>
                <Ionicons name="add" size={20} color={Palette.primary.forestGreen} />
              </View>
              <View style={styles.flexContainer}>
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
              accessibilityRole="button"
              accessibilityLabel={`Destination account ${selectedAccount?.bank_name || ''}`}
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
                    <Ionicons
                      name="checkmark-circle"
                      size={11}
                      color={Palette.primary.forestGreen}
                    />
                    <Text style={styles.verifiedBadgeText}>Verified</Text>
                  </View>
                </View>

                <Text style={styles.bankAccountMeta} numberOfLines={1}>
                  {selectedAccount?.masked_account_number} · {selectedAccount?.account_name}
                </Text>
              </View>

              {verifiedAccounts.length > 1 && (
                <View style={styles.switchIconBox}>
                  <Ionicons
                    name="swap-vertical"
                    size={16}
                    color={Palette.primary.forestGreen}
                  />
                </View>
              )}
            </TouchableOpacity>
          )}

          {/* WITHDRAWAL AMOUNT INPUT */}
          <Text style={[styles.sectionLabel, styles.sectionSpaced]}>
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
              accessibilityLabel="Withdrawal amount in Naira"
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
                accessibilityRole="button"
                accessibilityLabel="Clear withdrawal amount"
              >
                <Ionicons name="close-circle" size={20} color={Palette.neutrals.silver} />
              </TouchableOpacity>
            )}
          </View>

          {/* QUICK PERCENTAGE CHIPS */}
          <View style={styles.percentRow}>
            {[25, 50, 75, 100].map((pct) => {
              const isSelected = activePercent === pct;
              const label = pct === 100 ? 'Max' : `${pct}%`;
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
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${pct} percent of balance`}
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

          {/* AUTHORITATIVE SERVER SETTLEMENT PREVIEW */}
          <View style={styles.summarySectionWrapper}>
            {isPreviewLoading ? (
              <View style={styles.previewLoadingBox}>
                <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
                <Text style={styles.previewLoadingText}>
                  Fetching live withdrawal fee preview...
                </Text>
              </View>
            ) : previewError ? (
              <View style={styles.previewErrorCard} accessibilityRole="alert">
                <View style={styles.previewErrorHeader}>
                  <Ionicons name="alert-circle" size={18} color={Palette.semantic.error} />
                  <Text style={styles.previewErrorTitle}>Fee Preview Unavailable</Text>
                </View>
                <Text style={styles.previewErrorText}>{previewError}</Text>
                <TouchableOpacity
                  style={styles.retryPreviewBtn}
                  onPress={handleRetryPreview}
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel="Retry fee preview"
                >
                  <Ionicons name="refresh" size={15} color={Palette.neutrals.white} />
                  <Text style={styles.retryPreviewBtnText}>Retry Fee Preview</Text>
                </TouchableOpacity>
              </View>
            ) : hasValidCurrentPreview && preview ? (
              <View style={styles.breakdownCard}>
                <View style={styles.breakdownHeaderRow}>
                  <View style={styles.breakdownTitleRow}>
                    <Ionicons
                      name="receipt-outline"
                      size={16}
                      color={Palette.primary.forestGreen}
                    />
                    <Text style={styles.breakdownTitle}>Server Fee Preview</Text>
                  </View>
                  <View style={styles.breakdownDirectPill}>
                    <Text style={styles.breakdownDirectText}>Live Estimate</Text>
                  </View>
                </View>

                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel} numberOfLines={1}>
                    Gross Withdrawal Amount
                  </Text>
                  <Text style={styles.breakdownValue} numberOfLines={1}>
                    ₦{preview.requested_amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                  </Text>
                </View>

                <View style={styles.breakdownRow}>
                  <Text style={styles.breakdownLabel} numberOfLines={2}>
                    Platform Fee ({preview.fee_percentage}% · cap ₦
                    {preview.fee_cap.toLocaleString('en-NG')})
                  </Text>
                  <Text style={styles.breakdownFeeValue} numberOfLines={1}>
                    -₦{preview.fee_amount.toLocaleString('en-NG', { minimumFractionDigits: 2 })}
                  </Text>
                </View>

                <View style={styles.breakdownDivider} />

                <View style={styles.breakdownTotalRow}>
                  <View style={styles.netPayoutCol}>
                    <Text style={styles.netPayoutLabel}>Estimated Net Payout</Text>
                    <Text style={styles.netPayoutSub} numberOfLines={1}>
                      To {selectedAccount?.bank_name || 'verified account'}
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
                  <Ionicons
                    name="information-circle-outline"
                    size={14}
                    color={Palette.primary.forestGreen}
                  />
                  <Text style={styles.settlementNoteText}>
                    Preview estimate from server. Final settlement status is confirmed by TAPRENT after payout processing.
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.policyCard}>
                <View style={styles.policyIconCircle}>
                  <Ionicons
                    name="shield-checkmark-outline"
                    size={18}
                    color={Palette.primary.forestGreen}
                  />
                </View>
                <View style={styles.flexContainer}>
                  <Text style={styles.policyTitle}>Live Server Fee Preview</Text>
                  <Text style={styles.policyText}>
                    Enter a withdrawal amount (minimum ₦100) to calculate the exact server-confirmed fee and net payout before submitting.
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* PASSWORD SECURITY CHALLENGE */}
          <Text style={[styles.sectionLabel, styles.sectionSpaced]}>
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
              style={styles.passwordIcon}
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
              accessibilityLabel="Account password for withdrawal authorization"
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
              accessibilityRole="button"
              accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
            >
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={18}
                color={Palette.neutrals.ash}
              />
            </TouchableOpacity>
          </View>

          <Text style={styles.securityHint}>
            Security check: protects against unauthorized disbursements.
          </Text>

          {/* ERROR ALERT */}
          {errorMsg && (
            <View style={styles.errorBox} accessibilityRole="alert">
              <Ionicons name="alert-circle" size={18} color={Palette.semantic.error} />
              <Text style={styles.errorText}>{errorMsg}</Text>
            </View>
          )}

          {/* SUBMIT ACTION BUTTON */}
          <TouchableOpacity
            style={[styles.submitBtn, !isFormReady && styles.submitBtnDisabled]}
            onPress={handleSubmit}
            disabled={!isFormReady}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Confirm withdrawal"
            accessibilityState={{ disabled: !isFormReady }}
          >
            {isWithdrawing ? (
              <View style={styles.btnRow}>
                <ActivityIndicator size="small" color={Palette.neutrals.white} />
                <Text style={styles.submitBtnText}>Submitting Withdrawal...</Text>
              </View>
            ) : (
              <View style={styles.btnRow}>
                <Text
                  style={[styles.submitBtnText, !isFormReady && styles.submitBtnTextDisabled]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                >
                  {hasValidCurrentPreview && preview
                    ? `Confirm Withdrawal (Net ₦${preview.net_payout.toLocaleString('en-NG')})`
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
              <View style={styles.flexContainer}>
                <Text style={styles.modalTitle}>Choose Settlement Account</Text>
                <Text style={styles.modalSubtitle}>
                  Select which verified account to receive funds
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsBankPickerOpen(false)}
                style={styles.modalCloseBtn}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Close bank selector"
              >
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalList} showsVerticalScrollIndicator={false}>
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
                      invalidatePreview();
                      setSelectedBankId(acc.id);
                      setIsBankPickerOpen(false);
                    }}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel={`Select ${acc.bank_name}`}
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

                    <View style={styles.modalBankCopy}>
                      <Text style={styles.modalBankName}>{acc.bank_name}</Text>
                      <Text style={styles.modalAccountNum}>
                        {acc.masked_account_number} · {acc.account_name}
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
              accessibilityRole="button"
              accessibilityLabel="Link another bank account"
            >
              <Ionicons
                name="add-circle-outline"
                size={18}
                color={Palette.primary.forestGreen}
              />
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
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.sm,
    flexGrow: 1,
  },
  frozenBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    padding: 14,
    borderRadius: Radii.lg,
    marginBottom: 4,
  },
  frozenIconCircle: {
    width: 34,
    height: 34,
    borderRadius: Radii.pill,
    backgroundColor: Palette.semantic.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frozenTitle: {
    fontSize: 13.5,
    fontFamily: 'P700',
    color: Palette.semantic.error,
  },
  frozenBannerText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: '#991B1B',
    marginTop: 2,
    lineHeight: 17,
  },
  heroCard: {
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    gap: 10,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  heroDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  heroDotActive: {
    backgroundColor: '#86EFAC',
  },
  heroDotFrozen: {
    backgroundColor: '#FCA5A5',
  },
  heroLabel: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.primary.paleGreen,
    letterSpacing: 0.6,
  },
  heroStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  heroStatusText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  heroFigureRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  heroCurrencySymbol: {
    fontSize: 24,
    fontFamily: 'P700',
    color: Palette.primary.paleGreen,
    marginRight: 4,
  },
  heroAmountText: {
    fontSize: 30,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    flexShrink: 1,
  },
  heroQuickActionBtn: {
    minHeight: TouchTarget.min - 4,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    paddingHorizontal: 12,
    borderRadius: Radii.pill,
  },
  heroQuickActionText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: SpacingScale.sm,
  },
  sectionSpaced: {
    marginTop: SpacingScale.md,
  },
  sectionLabel: {
    fontSize: 11.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    letterSpacing: 0.6,
  },
  switchBankBtn: {
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  switchBankLink: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  addBankPrompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
    minHeight: 68,
  },
  addBankIconCircle: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBankPromptTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  addBankPromptSub: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  bankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
  },
  bankAvatarCircle: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankAvatarCircleChosen: {
    backgroundColor: Palette.primary.forestGreen,
  },
  bankAvatarText: {
    fontSize: 13.5,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  bankAvatarTextChosen: {
    color: Palette.neutrals.white,
  },
  bankInfoCol: {
    flex: 1,
    minWidth: 0,
  },
  bankNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
    backgroundColor: Surface.tint,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radii.pill,
  },
  verifiedBadgeText: {
    fontSize: 10.5,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  bankAccountMeta: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  switchIconBox: {
    width: 34,
    height: 34,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 58,
    backgroundColor: Surface.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 14,
  },
  amountContainerFocused: {
    borderColor: Palette.primary.forestGreen,
  },
  amountPrefix: {
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
    marginRight: 6,
  },
  amountInput: {
    flex: 1,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    paddingVertical: 10,
  },
  clearAmountBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  percentChip: {
    flex: 1,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  percentChipSelected: {
    backgroundColor: Palette.primary.forestGreen,
    borderColor: Palette.primary.forestGreen,
  },
  percentChipText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  percentChipTextSelected: {
    color: Palette.neutrals.white,
  },
  summarySectionWrapper: {
    marginTop: SpacingScale.sm,
  },
  previewLoadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.lg,
  },
  previewLoadingText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  previewErrorCard: {
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    gap: 10,
  },
  previewErrorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  previewErrorTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.semantic.error,
  },
  previewErrorText: {
    fontSize: 12.5,
    fontFamily: 'P400',
    color: '#991B1B',
    lineHeight: 18,
  },
  retryPreviewBtn: {
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: Radii.md,
    paddingHorizontal: 16,
  },
  retryPreviewBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  breakdownCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
    gap: 10,
  },
  breakdownHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  breakdownTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  breakdownTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  breakdownDirectPill: {
    backgroundColor: Surface.tint,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  breakdownDirectText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  breakdownLabel: {
    fontSize: 12.5,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
    flex: 1,
  },
  breakdownValue: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  breakdownFeeValue: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
  breakdownDivider: {
    height: 1,
    backgroundColor: Surface.hairline,
  },
  breakdownTotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  netPayoutCol: {
    flex: 1,
    minWidth: 0,
  },
  netPayoutLabel: {
    fontSize: 13.5,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  netPayoutSub: {
    fontSize: 11.5,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  netPayoutAmount: {
    fontSize: 18,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  settlementNoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    backgroundColor: Surface.tint,
    padding: 10,
    borderRadius: Radii.md,
  },
  settlementNoteText: {
    flex: 1,
    fontSize: 11.5,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 16,
  },
  policyCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
  },
  policyIconCircle: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  policyTitle: {
    fontSize: 13.5,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  policyText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
    lineHeight: 17,
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    backgroundColor: Surface.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 14,
  },
  passwordWrapperFocused: {
    borderColor: Palette.primary.forestGreen,
  },
  passwordIcon: {
    marginRight: 10,
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    paddingVertical: 10,
  },
  eyeBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  securityHint: {
    fontSize: 11.5,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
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
  },
  errorText: {
    flex: 1,
    fontSize: 12.5,
    fontFamily: 'P500',
    color: Palette.semantic.error,
  },
  submitBtn: {
    minHeight: 52,
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: Radii.md,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.sm,
  },
  submitBtnDisabled: {
    backgroundColor: Surface.muted,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitBtnText: {
    fontSize: 14.5,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    flexShrink: 1,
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
    backgroundColor: Surface.card,
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  modalTitle: {
    fontSize: 16,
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
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalList: {
    maxHeight: 320,
  },
  modalBankOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    marginBottom: 8,
  },
  modalBankOptionChosen: {
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Surface.tint,
  },
  modalBankCopy: {
    flex: 1,
    marginLeft: 12,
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
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Surface.tint,
    borderRadius: Radii.md,
  },
  modalAddBankText: {
    fontSize: 13.5,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
});
