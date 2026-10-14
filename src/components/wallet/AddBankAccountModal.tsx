import { Palette, SpacingScale, Typography } from '@/constants/theme';
import {
  useAddBankAccountMutation,
  useGetBanksQuery,
  useResolveBankAccountMutation,
} from '@/services/bankApi';
import { SupportedBank } from '@/types/bank';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface AddBankAccountModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AddBankAccountModal: React.FC<AddBankAccountModalProps> = ({ visible, onClose }) => {
  const { toast } = useToast();

  const { data: banksData, isLoading: isLoadingBanks, isError: isBanksError, refetch: refetchBanks } =
    useGetBanksQuery(undefined, { skip: !visible });

  const [addBankAccount, { isLoading: isAddingAccount }] = useAddBankAccountMutation();
  const [resolveAccount, { isLoading: isResolving }] = useResolveBankAccountMutation();

  const [selectedBank, setSelectedBank] = useState<SupportedBank | null>(null);
  const [bankSearch, setBankSearch] = useState('');
  const [isBankPickerOpen, setIsBankPickerOpen] = useState(false);
  const [accountNumber, setAccountNumber] = useState('');
  const [resolvedAccountName, setResolvedAccountName] = useState<string | null>(null);
  const [isDefault, setIsDefault] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [resolutionError, setResolutionError] = useState<string | null>(null);

  const banks = banksData?.data || [];

  const filteredBanks = useMemo(() => {
    if (!bankSearch.trim()) return banks;
    const query = bankSearch.toLowerCase().trim();
    return banks.filter(
      (b) =>
        b.name.toLowerCase().includes(query) ||
        b.code.includes(query)
    );
  }, [banks, bankSearch]);

  const handleReset = () => {
    setSelectedBank(null);
    setBankSearch('');
    setIsBankPickerOpen(false);
    setAccountNumber('');
    setResolvedAccountName(null);
    setIsDefault(false);
    setApiError(null);
    setResolutionError(null);
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleSelectBank = (bank: SupportedBank) => {
    setSelectedBank(bank);
    setIsBankPickerOpen(false);
    setBankSearch('');
    setResolvedAccountName(null);
    setResolutionError(null);
    setApiError(null);
  };

  const handleAccountNumberChange = (text: string) => {
    const cleaned = text.replace(/[^0-9]/g, '');
    setAccountNumber(cleaned);
    setResolvedAccountName(null);
    setResolutionError(null);
    setApiError(null);
  };

  const handleResolveAccount = async () => {
    if (!selectedBank) {
      setResolutionError('Please select a bank first.');
      return;
    }
    if (accountNumber.length !== 10) {
      setResolutionError('Account number must be 10 digits.');
      return;
    }

    setResolutionError(null);
    setApiError(null);

    try {
      const res = await resolveAccount({
        account_number: accountNumber,
        bank_code: selectedBank.code,
      }).unwrap();

      if (res?.data?.account_name) {
        setResolvedAccountName(res.data.account_name);
      } else {
        setResolutionError(res?.message || 'Could not verify account name.');
      }
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        'Could not verify account details with bank.';
      setResolutionError(msg);
    }
  };

  const handleSubmit = async () => {
    if (isAddingAccount) return;

    if (!selectedBank) {
      setApiError('Please select your bank.');
      return;
    }
    if (accountNumber.length !== 10) {
      setApiError('Please enter a valid 10-digit NUBAN account number.');
      return;
    }

    setApiError(null);

    try {
      await addBankAccount({
        account_number: accountNumber,
        bank_code: selectedBank.code,
        is_default: isDefault,
      }).unwrap();

      toast.success('Bank account added and verified successfully!');
      handleClose();
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        'Failed to add bank account. Please check details and try again.';
      setApiError(msg);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.modalHeader}>
            <View style={styles.headerLeft}>
              <Ionicons name="card-outline" size={22} color={Palette.primary.darkGreen} />
              <Text style={styles.modalTitle}>Add Settlement Account</Text>
            </View>
            <TouchableOpacity
              onPress={handleClose}
              disabled={isAddingAccount}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
            </TouchableOpacity>
          </View>

          {/* Form Content */}
          <View style={styles.formContainer}>
            {/* Bank Selector */}
            <Text style={styles.inputLabel}>Select Bank</Text>
            {isLoadingBanks ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                <Text style={styles.loadingText}>Loading supported banks...</Text>
              </View>
            ) : isBanksError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>Failed to load banks.</Text>
                <TouchableOpacity onPress={() => refetchBanks()}>
                  <Text style={styles.retryLink}>Retry</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.selectBtn}
                onPress={() => setIsBankPickerOpen(true)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.selectBtnText,
                    !selectedBank && styles.selectBtnPlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {selectedBank ? selectedBank.name : 'Choose your bank'}
                </Text>
                <Ionicons name="chevron-down" size={18} color={Palette.neutrals.ash} />
              </TouchableOpacity>
            )}

            {/* Account Number Input */}
            <Text style={[styles.inputLabel, { marginTop: 14 }]}>
              10-Digit Account Number
            </Text>
            <View style={styles.inputWithAction}>
              <TextInput
                style={styles.inputFlex}
                placeholder="0123456789"
                placeholderTextColor={Palette.neutrals.ash}
                keyboardType="number-pad"
                maxLength={10}
                value={accountNumber}
                onChangeText={handleAccountNumberChange}
                editable={!isAddingAccount}
              />
              <TouchableOpacity
                style={[
                  styles.verifyBtn,
                  (!selectedBank || accountNumber.length !== 10 || isResolving) &&
                    styles.verifyBtnDisabled,
                ]}
                onPress={handleResolveAccount}
                disabled={!selectedBank || accountNumber.length !== 10 || isResolving}
              >
                {isResolving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.verifyBtnText}>Verify</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Resolution Feedback */}
            {resolvedAccountName && (
              <View style={styles.resolvedBox}>
                <Ionicons name="checkmark-circle" size={16} color="#059669" />
                <Text style={styles.resolvedName} numberOfLines={1}>
                  {resolvedAccountName}
                </Text>
              </View>
            )}

            {resolutionError && (
              <Text style={styles.hintError}>{resolutionError}</Text>
            )}

            {/* Default Account Checkbox */}
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setIsDefault(!isDefault)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, isDefault && styles.checkboxActive]}>
                {isDefault && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
              </View>
              <Text style={styles.checkboxLabel}>Set as default settlement account</Text>
            </TouchableOpacity>

            {/* API Error Banner */}
            {apiError && (
              <View style={styles.apiErrorBanner}>
                <Ionicons name="alert-circle" size={16} color="#DC2626" />
                <Text style={styles.apiErrorText}>{apiError}</Text>
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={[
                styles.submitBtn,
                (!selectedBank || accountNumber.length !== 10 || isAddingAccount) &&
                  styles.submitBtnDisabled,
              ]}
              onPress={handleSubmit}
              disabled={!selectedBank || accountNumber.length !== 10 || isAddingAccount}
              activeOpacity={0.8}
            >
              {isAddingAccount ? (
                <View style={styles.submitLoadingRow}>
                  <ActivityIndicator size="small" color="#FFFFFF" />
                  <Text style={styles.submitBtnText}>Adding Account...</Text>
                </View>
              ) : (
                <Text style={styles.submitBtnText}>Add Bank Account</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Bank Picker Sub-Modal */}
        <Modal
          visible={isBankPickerOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setIsBankPickerOpen(false)}
        >
          <View style={styles.pickerOverlay}>
            <View style={styles.pickerCard}>
              <View style={styles.pickerHeader}>
                <Text style={styles.pickerTitle}>Select Your Bank</Text>
                <TouchableOpacity onPress={() => setIsBankPickerOpen(false)}>
                  <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
                </TouchableOpacity>
              </View>

              {/* Search Bar */}
              <View style={styles.searchBar}>
                <Ionicons name="search-outline" size={18} color={Palette.neutrals.ash} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search bank name or code..."
                  placeholderTextColor={Palette.neutrals.ash}
                  value={bankSearch}
                  onChangeText={setBankSearch}
                  autoCorrect={false}
                />
                {bankSearch.length > 0 && (
                  <TouchableOpacity onPress={() => setBankSearch('')}>
                    <Ionicons name="close-circle" size={16} color={Palette.neutrals.ash} />
                  </TouchableOpacity>
                )}
              </View>

              {/* Bank List */}
              <FlatList
                data={filteredBanks}
                keyExtractor={(item) => String(item.id)}
                renderItem={({ item }) => {
                  const isSelected = selectedBank?.id === item.id;
                  return (
                    <TouchableOpacity
                      style={[styles.bankItem, isSelected && styles.bankItemSelected]}
                      onPress={() => handleSelectBank(item)}
                      activeOpacity={0.7}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.bankItemName,
                            isSelected && styles.bankItemNameSelected,
                          ]}
                        >
                          {item.name}
                        </Text>
                        <Text style={styles.bankItemCode}>Code: {item.code}</Text>
                      </View>
                      {isSelected && (
                        <Ionicons
                          name="checkmark-circle"
                          size={18}
                          color={Palette.primary.darkGreen}
                        />
                      )}
                    </TouchableOpacity>
                  );
                }}
                ListEmptyComponent={
                  <View style={styles.emptySearch}>
                    <Text style={styles.emptySearchText}>No banks found</Text>
                  </View>
                }
                keyboardShouldPersistTaps="handled"
              />
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SpacingScale.lg,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  closeBtn: {
    padding: 4,
  },
  formContainer: {
    paddingBottom: SpacingScale.sm,
  },
  inputLabel: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: 6,
  },
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  selectBtnText: {
    fontSize: 14,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    flex: 1,
  },
  selectBtnPlaceholder: {
    color: Palette.neutrals.ash,
  },
  loadingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  loadingText: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEE2E2',
    padding: 10,
    borderRadius: 8,
  },
  errorText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#DC2626',
  },
  retryLink: {
    fontSize: 12,
    fontFamily: 'P700',
    color: '#DC2626',
    textDecorationLine: 'underline',
  },
  inputWithAction: {
    flexDirection: 'row',
    gap: 8,
  },
  inputFlex: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    letterSpacing: 1,
  },
  verifyBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyBtnDisabled: {
    backgroundColor: '#D1D5DB',
  },
  verifyBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: 'P600',
  },
  resolvedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 8,
  },
  resolvedName: {
    fontSize: 12,
    fontFamily: 'P600',
    color: '#065F46',
    flex: 1,
  },
  hintError: {
    fontSize: 12,
    fontFamily: 'P400',
    color: '#DC2626',
    marginTop: 6,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Palette.neutrals.ash,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  checkboxActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  checkboxLabel: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  apiErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
    marginTop: 14,
  },
  apiErrorText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#B91C1C',
    flex: 1,
  },
  submitBtn: {
    backgroundColor: Palette.primary.darkGreen,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  submitBtnDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitLoadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontFamily: 'P700',
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  pickerCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SpacingScale.lg,
    maxHeight: '80%',
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  pickerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  bankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  bankItemSelected: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  bankItemName: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  bankItemNameSelected: {
    color: Palette.primary.darkGreen,
  },
  bankItemCode: {
    fontSize: 11,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  emptySearch: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  emptySearchText: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
});
