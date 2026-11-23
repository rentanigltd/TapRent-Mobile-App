import { EmptyState } from '@/components/ui/empty-state';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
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

export const BankAccountsSection: React.FC = React.memo(() => {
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
          accessibilityRole="button"
          accessibilityLabel="Add settlement bank account"
        >
          <Ionicons name="add" size={17} color={Palette.neutrals.white} />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* Content states */}
      {isLoading ? (
        <View style={styles.stateCard}>
          <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
          <Text style={styles.stateText}>Loading settlement accounts...</Text>
        </View>
      ) : isError ? (
        <View style={styles.stateSurface}>
          <EmptyState
            variant="error"
            iconName="alert-circle-outline"
            title="Could not load bank accounts"
            subtitle="Please check your connection and account verification status, then try again."
            actionLabel="Tap to Retry"
            onAction={() => refetch()}
            style={styles.embeddedEmptyState}
          />
        </View>
      ) : accounts.length === 0 ? (
        <View style={styles.stateSurface}>
          <EmptyState
            variant="empty"
            iconName="business-outline"
            title="No Bank Accounts Linked"
            subtitle="Add a verified 10-digit NUBAN account to receive withdrawal payouts."
            actionLabel="Add Bank Account"
            onAction={handleNavigateToAddBank}
            style={styles.embeddedEmptyState}
          />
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
                    <View style={styles.bankCopyCol}>
                      <Text style={styles.bankName} numberOfLines={1}>
                        {acc.bank_name}
                      </Text>
                      <Text style={styles.accountNumber}>
                        {acc.masked_account_number}
                      </Text>
                    </View>
                  </View>

                  {/* Badges */}
                  <View style={styles.badgeContainer}>
                    {acc.is_default && (
                      <View style={styles.defaultBadge}>
                        <Ionicons
                          name="checkmark-circle"
                          size={12}
                          color={Palette.primary.forestGreen}
                        />
                        <Text style={styles.defaultBadgeText}>Default</Text>
                      </View>
                    )}
                    {acc.is_verified && (
                      <View style={styles.verifiedBadge}>
                        <Ionicons
                          name="shield-checkmark"
                          size={11}
                          color={Palette.primary.forestGreen}
                        />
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
                      activeOpacity={0.75}
                      accessibilityRole="button"
                      accessibilityLabel={`Set ${acc.bank_name} as default account`}
                    >
                      {isProcessingThis && isSettingDefault ? (
                        <ActivityIndicator
                          size="small"
                          color={Palette.primary.forestGreen}
                        />
                      ) : (
                        <View style={styles.actionBtnRow}>
                          <Ionicons
                            name="star-outline"
                            size={15}
                            color={Palette.primary.forestGreen}
                          />
                          <Text style={styles.makeDefaultBtnText}>Make Default</Text>
                        </View>
                      )}
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDelete(acc)}
                    disabled={isProcessingThis}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${acc.bank_name} account`}
                  >
                    {isProcessingThis && isDeleting ? (
                      <ActivityIndicator size="small" color={Palette.semantic.error} />
                    ) : (
                      <View style={styles.deleteBtnRow}>
                        <Ionicons
                          name="trash-outline"
                          size={15}
                          color={Palette.semantic.error}
                        />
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
});

BankAccountsSection.displayName = 'BankAccountsSection';

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  headerTitleGroup: {
    flex: 1,
    minWidth: 0,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  addBtn: {
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: 14,
    borderRadius: Radii.pill,
  },
  addBtnText: {
    color: Palette.neutrals.white,
    fontSize: 12.5,
    fontFamily: 'P600',
  },
  stateCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 8,
  },
  stateText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  stateSurface: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  embeddedEmptyState: {
    paddingVertical: SpacingScale.lg,
    paddingHorizontal: SpacingScale.md,
  },
  accountsList: {
    gap: SpacingScale.sm,
  },
  accountCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bankInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    minWidth: 0,
  },
  bankCopyCol: {
    flex: 1,
    minWidth: 0,
  },
  bankAvatarCircle: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bankAvatarText: {
    fontSize: 13.5,
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  bankName: {
    fontSize: 14.5,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  accountNumber: {
    fontSize: 12.5,
    fontFamily: 'P500',
    color: Palette.neutrals.slate,
    letterSpacing: 0.5,
    marginTop: 2,
  },
  badgeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
  },
  defaultBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Surface.tint,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  defaultBadgeText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  verifiedBadgeText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
  },
  cardBody: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  accountHolderLabel: {
    fontSize: 10.5,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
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
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: SpacingScale.sm,
    marginTop: 12,
  },
  makeDefaultBtn: {
    minHeight: TouchTarget.min,
    paddingHorizontal: 14,
    borderRadius: Radii.md,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  makeDefaultBtnText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  deleteBtn: {
    minHeight: TouchTarget.min,
    paddingHorizontal: 14,
    borderRadius: Radii.md,
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  deleteBtnText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
});
