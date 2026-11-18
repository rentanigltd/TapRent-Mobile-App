import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useBankAccounts } from '@/hooks/useBankAccounts';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export const BankAccountsSection: React.FC = () => {
  const router = useRouter();
  const {
    accounts,
    isLoadingUserBanks: isLoading,
    isUserBanksError: isError,
    handleRefresh: refetch,
    handleSetDefault,
    handleDelete,
    isSettingDefault,
    isDeletingAccount: isDeleting,
    actionTargetId,
  } = useBankAccounts();

  const handleNavigateToAddBank = () => {
    router.push('/(app)/wallet/add-bank');
  };

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.headerRow}>
        <View style={styles.headerTitleGroup}>
          <Text style={styles.sectionTitle}>Settlement Bank Accounts</Text>
          <Text style={styles.sectionSubtitle}>
            {accounts.length} {accounts.length === 1 ? 'account' : 'accounts'} linked for payouts
          </Text>
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={handleNavigateToAddBank}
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
          <Text style={styles.stateText}>Loading settlement accounts...</Text>
        </View>
      ) : isError ? (
        <View style={[styles.stateCard, styles.errorCard]}>
          <Ionicons name="alert-circle-outline" size={24} color={Palette.semantic.error} />
          <Text style={styles.errorTitle}>Could not load bank accounts</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => refetch()}>
            <Text style={styles.retryBtnText}>Tap to Retry</Text>
          </TouchableOpacity>
        </View>
      ) : accounts.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="business" size={28} color={Palette.primary.forestGreen} />
          </View>
          <Text style={styles.emptyTitle}>No Bank Accounts Linked</Text>
          <Text style={styles.emptyDescription}>
            Add a verified settlement bank account to receive immediate withdrawal payouts and rental earnings.
          </Text>
          <TouchableOpacity
            style={styles.emptyActionBtn}
            onPress={handleNavigateToAddBank}
            activeOpacity={0.85}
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
                    <View style={styles.bankAvatarCircle}>
                      <Text style={styles.bankAvatarText}>
                        {acc.bank_name ? acc.bank_name.slice(0, 2).toUpperCase() : 'BK'}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.bankName} numberOfLines={1}>{acc.bank_name}</Text>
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
                        <Ionicons name="shield-checkmark" size={11} color={Palette.primary.forestGreen} />
                        <Text style={styles.verifiedBadgeText}>Verified</Text>
                      </View>
                    )}
                  </View>
                </View>

                {/* Account Holder Name */}
                <View style={styles.cardBody}>
                  <Text style={styles.accountHolderLabel}>Account Holder Name</Text>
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
                        <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
                      ) : (
                        <View style={styles.actionBtnRow}>
                          <Ionicons name="star-outline" size={14} color={Palette.primary.forestGreen} />
                          <Text style={styles.makeDefaultBtnText}>Make Default</Text>
                        </View>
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
                      <ActivityIndicator size="small" color={Palette.semantic.error} />
                    ) : (
                      <View style={styles.deleteBtnRow}>
                        <Ionicons name="trash-outline" size={14} color={Palette.semantic.error} />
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
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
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
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
    shadowColor: Palette.primary.forestGreen,
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
  },
  addBtnText: {
    color: Palette.neutrals.white,
    fontSize: 12,
    fontFamily: 'P600',
  },
  stateCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 8,
  },
  stateText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  errorCard: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  errorTitle: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
  retryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Palette.primary.forestGreen,
    marginTop: 4,
  },
  retryBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  emptyCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 18,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.sm,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  emptyTitle: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  emptyDescription: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: SpacingScale.lg,
    maxWidth: 280,
  },
  emptyActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: Palette.primary.forestGreen,
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
  },
  emptyActionText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  accountsList: {
    gap: SpacingScale.md,
  },
  accountCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bankInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  bankAvatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  bankAvatarText: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  bankName: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  accountNumber: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.slate,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  defaultBadgeText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: '#065F46',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Palette.primary.lightGreen,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  verifiedBadgeText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  cardBody: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Palette.neutrals.mist,
  },
  accountHolderLabel: {
    fontSize: 11,
    fontFamily: 'P500',
    color: Palette.neutrals.silver,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  accountHolderName: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: SpacingScale.sm,
    marginTop: 12,
  },
  makeDefaultBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  actionBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  makeDefaultBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  deleteBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deleteBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
});
