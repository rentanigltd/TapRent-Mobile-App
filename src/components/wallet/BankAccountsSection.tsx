import { Palette, SpacingScale, Typography } from '@/constants/theme';
import {
  useDeleteBankAccountMutation,
  useGetUserBankAccountsQuery,
  useSetDefaultBankAccountMutation,
} from '@/services/bankApi';
import { UserBankAccount } from '@/types/bank';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AddBankAccountModal } from './AddBankAccountModal';

export const BankAccountsSection: React.FC = () => {
  const { toast } = useToast();
  const [isAddModalVisible, setIsAddModalVisible] = useState(false);
  const [actionTargetId, setActionTargetId] = useState<string | null>(null);

  const {
    data: bankAccountsData,
    isLoading,
    isError,
    refetch,
  } = useGetUserBankAccountsQuery();

  const [setDefaultBankAccount, { isLoading: isSettingDefault }] =
    useSetDefaultBankAccountMutation();
  const [deleteBankAccount, { isLoading: isDeleting }] =
    useDeleteBankAccountMutation();

  const accounts: UserBankAccount[] = bankAccountsData?.data || [];

  const handleSetDefault = async (account: UserBankAccount) => {
    if (account.is_default || isSettingDefault || isDeleting) return;

    setActionTargetId(account.id);
    try {
      await setDefaultBankAccount(account.id).unwrap();
      toast.success(`${account.bank_name} set as default settlement account`);
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        'Failed to set default bank account';
      toast.error(msg);
    } finally {
      setActionTargetId(null);
    }
  };

  const handleDelete = (account: UserBankAccount) => {
    if (isSettingDefault || isDeleting) return;

    Alert.alert(
      'Remove Bank Account',
      `Are you sure you want to remove your ${account.bank_name} account (${account.masked_account_number})?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setActionTargetId(account.id);
            try {
              await deleteBankAccount(account.id).unwrap();
              toast.success('Bank account removed successfully');
            } catch (err: any) {
              const msg =
                err?.data?.error ||
                err?.data?.message ||
                'Failed to remove bank account';
              toast.error(msg);
            } finally {
              setActionTargetId(null);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerTitleGroup}>
          <Text style={styles.sectionTitle}>Settlement Bank Accounts</Text>
          <Text style={styles.sectionSubtitle}>
            {accounts.length} {accounts.length === 1 ? 'account' : 'accounts'} linked
          </Text>
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setIsAddModalVisible(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={16} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* Content states */}
      {isLoading ? (
        <View style={styles.stateCard}>
          <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
          <Text style={styles.stateText}>Loading bank accounts...</Text>
        </View>
      ) : isError ? (
        <View style={[styles.stateCard, styles.errorCard]}>
          <Ionicons name="alert-circle-outline" size={24} color="#DC2626" />
          <Text style={styles.errorTitle}>Could not load bank accounts</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : accounts.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="business-outline" size={28} color={Palette.primary.darkGreen} />
          </View>
          <Text style={styles.emptyTitle}>No Bank Accounts Linked</Text>
          <Text style={styles.emptyDescription}>
            Add a verified bank account to receive future settlement payouts and rental earnings.
          </Text>
          <TouchableOpacity
            style={styles.emptyActionBtn}
            onPress={() => setIsAddModalVisible(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add-circle-outline" size={18} color="#FFFFFF" />
            <Text style={styles.emptyActionText}>Add Bank Account</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.accountsList}>
          {accounts.map((acc) => {
            const isProcessingThis = actionTargetId === acc.id;

            return (
              <View key={acc.id} style={styles.accountCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.bankInfoRow}>
                    <View style={styles.bankIconCircle}>
                      <Ionicons
                        name="business"
                        size={18}
                        color={Palette.primary.darkGreen}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.bankName}>{acc.bank_name}</Text>
                      <Text style={styles.accountNumber}>
                        {acc.masked_account_number}
                      </Text>
                    </View>
                  </View>

                  {/* Badges */}
                  <View style={styles.badgeContainer}>
                    {acc.is_default && (
                      <View style={styles.defaultBadge}>
                        <Ionicons name="checkmark-circle" size={12} color="#065F46" />
                        <Text style={styles.defaultBadgeText}>Default</Text>
                      </View>
                    )}
                    {acc.is_verified && (
                      <View style={styles.verifiedBadge}>
                        <Text style={styles.verifiedBadgeText}>Verified</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Account Holder Name */}
                <View style={styles.cardBody}>
                  <Text style={styles.accountHolderLabel}>Account Holder</Text>
                  <Text style={styles.accountHolderName} numberOfLines={1}>
                    {acc.account_name}
                  </Text>
                </View>

                {/* Card Actions */}
                <View style={styles.cardActions}>
                  {!acc.is_default && (
                    <TouchableOpacity
                      style={styles.makeDefaultBtn}
                      onPress={() => handleSetDefault(acc)}
                      disabled={isProcessingThis}
                      activeOpacity={0.7}
                    >
                      {isProcessingThis && isSettingDefault ? (
                        <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                      ) : (
                        <Text style={styles.makeDefaultText}>Set as Default</Text>
                      )}
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDelete(acc)}
                    disabled={isProcessingThis}
                    activeOpacity={0.7}
                  >
                    {isProcessingThis && isDeleting ? (
                      <ActivityIndicator size="small" color="#DC2626" />
                    ) : (
                      <View style={styles.deleteBtnRow}>
                        <Ionicons name="trash-outline" size={14} color="#DC2626" />
                        <Text style={styles.deleteBtnText}>Remove</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Add Bank Modal */}
      <AddBankAccountModal
        visible={isAddModalVisible}
        onClose={() => setIsAddModalVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  headerTitleGroup: {
    flex: 1,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    marginTop: 1,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'P600',
  },
  stateCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  stateText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  errorCard: {
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
  },
  errorTitle: {
    fontSize: 13,
    fontFamily: 'P600',
    color: '#DC2626',
  },
  retryBtn: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 4,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'P600',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: SpacingScale.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  emptyIconBox: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  emptyDescription: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 14,
    maxWidth: 280,
  },
  emptyActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: 'P600',
  },
  accountsList: {
    gap: 10,
  },
  accountCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  bankInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  bankIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankName: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  accountNumber: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  defaultBadgeText: {
    fontSize: 10,
    fontFamily: 'P600',
    color: '#065F46',
  },
  verifiedBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  verifiedBadgeText: {
    fontSize: 10,
    fontFamily: 'P600',
    color: '#0369A1',
  },
  cardBody: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginBottom: 10,
  },
  accountHolderLabel: {
    fontSize: 10,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    textTransform: 'uppercase',
  },
  accountHolderName: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 8,
  },
  makeDefaultBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  makeDefaultText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  deleteBtn: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  deleteBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deleteBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: '#DC2626',
  },
});
