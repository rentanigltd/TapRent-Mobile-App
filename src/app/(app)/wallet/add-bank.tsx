import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import { SupportedBank } from '@/types/bank';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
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

export default function AddBankAccountScreen() {
  const router = useRouter();
  const {
    banks,
    isLoadingBanks,
    isBanksError,
    handleAddAccount,
    isAddingAccount,
    handleRefresh,
  } = useBankAccounts();

  const [selectedBank, setSelectedBank] = useState<SupportedBank | null>(null);
  const [bankSearch, setBankSearch] = useState('');
  const [isBankPickerOpen, setIsBankPickerOpen] = useState(false);
  const [accountNumber, setAccountNumber] = useState('');
  const [isDefault, setIsDefault] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const filteredBanks = useMemo(() => {
    const list = Array.isArray(banks) ? banks : [];
    if (!bankSearch.trim()) return list;
    const query = bankSearch.toLowerCase().trim();
    return list.filter(
      (b) =>
        b?.name?.toLowerCase().includes(query) ||
        b?.code?.includes(query)
    );
  }, [banks, bankSearch]);

  const handleSelectBank = (bank: SupportedBank) => {
    setSelectedBank(bank);
    setIsBankPickerOpen(false);
    setBankSearch('');
    setErrorMessage(null);
  };

  const handleAccountNumberChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '').slice(0, 10);
    setAccountNumber(cleaned);
    setErrorMessage(null);
  };

  const handleSubmit = async () => {
    if (isAddingAccount) return;

    if (!selectedBank) {
      setErrorMessage('Please select your settlement bank.');
      return;
    }

    if (accountNumber.length !== 10) {
      setErrorMessage('Please enter a valid 10-digit NUBAN account number.');
      return;
    }

    setErrorMessage(null);

    try {
      await handleAddAccount({
        account_number: accountNumber,
        bank_code: selectedBank.code,
        is_default: isDefault,
      });

      await handleRefresh();
      router.back();
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        'Unable to verify and link bank account. Please check account details.';
      setErrorMessage(msg);
    }
  };

  const isFormValid = Boolean(selectedBank && accountNumber.length === 10);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.7}
          disabled={isAddingAccount}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Settlement Account</Text>
        <View style={styles.headerRightPlaceholder} />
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
          {/* Hero Instructions Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroIconBox}>
              <Ionicons name="shield-checkmark" size={24} color={Palette.primary.forestGreen} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>Bank-Grade Settlement Linking</Text>
              <Text style={styles.heroDescription}>
                Link your verified 10-digit Nigerian NUBAN account. Withdrawals and rental payouts are automatically disbursed here.
              </Text>
            </View>
          </View>

          {/* Form Fields */}
          <View style={styles.formCard}>
            {/* 1. Bank Selector */}
            <Text style={styles.fieldLabel}>Destination Bank</Text>
            <TouchableOpacity
              style={[styles.selectBox, !selectedBank && styles.selectBoxEmpty]}
              onPress={() => setIsBankPickerOpen(true)}
              activeOpacity={0.8}
              disabled={isAddingAccount}
            >
              {selectedBank ? (
                <View style={styles.selectedBankRow}>
                  <View style={styles.bankAvatarCircle}>
                    <Text style={styles.bankAvatarText}>
                      {selectedBank.name.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.selectedBankName} numberOfLines={1}>
                      {selectedBank.name}
                    </Text>
                    <Text style={styles.selectedBankCode}>CBN Code: {selectedBank.code}</Text>
                  </View>
                  <Ionicons name="chevron-down" size={18} color={Palette.neutrals.ash} />
                </View>
              ) : (
                <View style={styles.placeholderRow}>
                  <Ionicons name="business-outline" size={20} color={Palette.neutrals.ash} />
                  <Text style={styles.placeholderText}>Choose your bank...</Text>
                  <Ionicons name="chevron-down" size={18} color={Palette.neutrals.ash} />
                </View>
              )}
            </TouchableOpacity>

            {/* 2. Account Number Input */}
            <View style={styles.fieldHeaderRow}>
              <Text style={styles.fieldLabel}>10-Digit Account Number</Text>
              <Text
                style={[
                  styles.counterText,
                  accountNumber.length === 10 && styles.counterComplete,
                ]}
              >
                {accountNumber.length}/10
              </Text>
            </View>

            <View style={styles.inputWrapper}>
              <Ionicons name="card-outline" size={20} color={Palette.primary.forestGreen} style={styles.inputIcon} />
              <TextInput
                style={styles.textInput}
                placeholder="e.g. 0123456789"
                placeholderTextColor={Palette.neutrals.silver}
                keyboardType="number-pad"
                maxLength={10}
                value={accountNumber}
                onChangeText={handleAccountNumberChange}
                editable={!isAddingAccount}
              />
              {accountNumber.length === 10 && (
                <Ionicons name="checkmark-circle" size={20} color={Palette.semantic.successGreen} />
              )}
            </View>

            {/* 3. Default Settlement Account Toggle */}
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setIsDefault(!isDefault)}
              activeOpacity={0.8}
              disabled={isAddingAccount}
            >
              <View style={[styles.checkboxBox, isDefault && styles.checkboxBoxChecked]}>
                {isDefault && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.checkboxTitle}>Set as default settlement account</Text>
                <Text style={styles.checkboxSubtitle}>
                  Future payout disbursements will automatically settle into this account.
                </Text>
              </View>
            </TouchableOpacity>

            {/* Error Message Box */}
            {errorMessage && (
              <View style={styles.errorAlert}>
                <Ionicons name="alert-circle" size={18} color={Palette.semantic.error} />
                <Text style={styles.errorAlertText}>{errorMessage}</Text>
              </View>
            )}

            {/* Submit CTA */}
            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!isFormValid || isAddingAccount) && styles.submitBtnDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!isFormValid || isAddingAccount}
              activeOpacity={0.85}
            >
              {isAddingAccount ? (
                <View style={styles.btnRow}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.submitBtnText}>Verifying NUBAN...</Text>
                </View>
              ) : (
                <View style={styles.btnRow}>
                  <Ionicons name="checkmark-done-circle-outline" size={20} color="#FFFFFF" />
                  <Text style={styles.submitBtnText}>Verify & Link Account</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>

          {/* Security Guarantee Card */}
          <View style={styles.guaranteeCard}>
            <Ionicons name="lock-closed-outline" size={18} color={Palette.primary.forestGreen} />
            <Text style={styles.guaranteeText}>
              256-Bit Bank-Grade Encryption. Renta never stores your PIN or banking passwords. Account ownership is securely validated against Nigeria Inter-Bank Settlement System (NIBSS).
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Searchable Bank Selector Modal */}
      <Modal
        visible={isBankPickerOpen}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsBankPickerOpen(false)}
      >
        <SafeAreaView style={styles.modalSafe} edges={['top', 'bottom']}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalHeaderTitle}>Select Bank</Text>
              <Text style={styles.modalHeaderSubtitle}>
                Choose from supported Nigerian financial institutions
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setIsBankPickerOpen(false)}
              style={styles.modalCloseBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={24} color={Palette.neutrals.ink} />
            </TouchableOpacity>
          </View>

          {/* Search Box */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={18} color={Palette.neutrals.ash} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search bank name or CBN code..."
              placeholderTextColor={Palette.neutrals.silver}
              value={bankSearch}
              onChangeText={setBankSearch}
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>

          {/* Bank List */}
          {isLoadingBanks ? (
            <View style={styles.modalCenterBox}>
              <ActivityIndicator size="large" color={Palette.primary.forestGreen} />
              <Text style={styles.modalStatusText}>Loading Nigerian banks...</Text>
            </View>
          ) : isBanksError ? (
            <View style={styles.modalCenterBox}>
              <Ionicons name="cloud-offline-outline" size={40} color={Palette.semantic.error} />
              <Text style={styles.modalErrorTitle}>Could not load bank list</Text>
              <TouchableOpacity
                style={styles.modalRetryBtn}
                onPress={() => handleRefresh()}
              >
                <Text style={styles.modalRetryText}>Retry Loading</Text>
              </TouchableOpacity>
            </View>
          ) : (filteredBanks?.length ?? 0) === 0 ? (
            <View style={styles.modalCenterBox}>
              <Ionicons name="search-outline" size={36} color={Palette.neutrals.ash} />
              <Text style={styles.modalStatusText}>
                No banks found matching &quot;{bankSearch}&quot;
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredBanks}
              keyExtractor={(item) => `${item.code}-${item.id || item.slug || item.name}`}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.bankListContent}
              renderItem={({ item }) => {
                const isChosen = selectedBank?.code === item.code;
                return (
                  <TouchableOpacity
                    style={[styles.bankItemRow, isChosen && styles.bankItemChosen]}
                    onPress={() => handleSelectBank(item)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.bankAvatarCircle, isChosen && styles.bankAvatarCircleChosen]}>
                      <Text
                        style={[styles.bankAvatarText, isChosen && styles.bankAvatarTextChosen]}
                      >
                        {item.name.slice(0, 2).toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1, marginLeft: 12 }}>
                      <Text style={[styles.bankItemName, isChosen && styles.bankItemNameChosen]}>
                        {item.name}
                      </Text>
                      {/* <Text style={styles.bankItemCode}>Code: {item.code}</Text> */}
                    </View>
                    {isChosen && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={Palette.primary.forestGreen}
                      />
                    )}
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </SafeAreaView>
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
  backBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  headerRightPlaceholder: {
    width: 34,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    flexGrow: 1,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#A7F3D0',
    marginBottom: SpacingScale.lg,
  },
  heroIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  heroTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: 2,
  },
  heroDescription: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 17,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 8,
    marginBottom: SpacingScale.lg,
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.slate,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  fieldHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SpacingScale.lg,
    marginBottom: 8,
  },
  counterText: {
    fontSize: 11,
    fontFamily: 'P500',
    color: Palette.neutrals.silver,
  },
  counterComplete: {
    color: Palette.semantic.successGreen,
    fontFamily: 'P700',
  },
  selectBox: {
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  selectBoxEmpty: {
    borderStyle: 'dashed',
  },
  placeholderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    justifyContent: 'space-between',
  },
  placeholderText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  selectedBankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  bankAvatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  bankAvatarText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  bankAvatarCircleChosen: {
    backgroundColor: Palette.primary.forestGreen,
    borderColor: Palette.primary.forestGreen,
  },
  bankAvatarTextChosen: {
    color: '#FFFFFF',
  },
  selectedBankName: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  selectedBankCode: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    letterSpacing: 1.5,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: SpacingScale.xl,
    paddingTop: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: Palette.neutrals.mist,
  },
  checkboxBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Palette.neutrals.ash,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxBoxChecked: {
    backgroundColor: Palette.primary.forestGreen,
    borderColor: Palette.primary.forestGreen,
  },
  checkboxTitle: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  checkboxSubtitle: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
    lineHeight: 16,
  },
  errorAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    padding: 12,
    borderRadius: 12,
    marginTop: SpacingScale.md,
  },
  errorAlertText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'P500',
    color: '#991B1B',
  },
  submitBtn: {
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.xl,
    shadowColor: Palette.primary.forestGreen,
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  submitBtnDisabled: {
    opacity: 0.5,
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
    color: '#FFFFFF',
  },
  guaranteeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Palette.primary.lightGreen,
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#C7EAD4',
    marginBottom: SpacingScale['2xl'],
  },
  guaranteeText: {
    flex: 1,
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    lineHeight: 16,
  },
  modalSafe: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
  },
  modalHeaderTitle: {
    fontSize: 18,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  modalHeaderSubtitle: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 6,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginHorizontal: SpacingScale.md,
    marginVertical: SpacingScale.md,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  bankListContent: {
    paddingHorizontal: SpacingScale.md,
    paddingBottom: SpacingScale.xl,
  },
  bankItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
  },
  bankItemChosen: {
    backgroundColor: Palette.primary.paleGreen,
  },
  bankItemName: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  bankItemNameChosen: {
    color: Palette.primary.forestGreen,
    fontFamily: 'P700',
  },
  bankItemCode: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  modalCenterBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SpacingScale.xl,
    gap: 12,
  },
  modalStatusText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  modalErrorTitle: {
    fontSize: 15,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
  modalRetryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Palette.primary.forestGreen,
  },
  modalRetryText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: '#FFFFFF',
  },
});
