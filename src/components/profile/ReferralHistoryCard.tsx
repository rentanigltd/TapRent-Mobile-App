import { Palette, SpacingScale } from '@/constants/theme';
import { ReferralItem } from '@/types/referral';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ReferralHistoryCardProps {
  referrals: ReferralItem[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  currency?: string;
}

export const ReferralHistoryCard: React.FC<ReferralHistoryCardProps> = ({
  referrals,
  isLoading = false,
  isError = false,
  onRetry,
  currency = 'NGN',
}) => {
  const currencySymbol = currency === 'NGN' ? '₦' : `${currency} `;

  return (
    <View style={styles.cardContainer}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Referral Activity</Text>
        {referrals.length > 0 && (
          <View style={styles.countBadge}>
            <Text style={styles.countBadgeText}>{referrals.length}</Text>
          </View>
        )}
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
          <Text style={styles.loadingText}>Loading referral activity...</Text>
        </View>
      ) : isError ? (
        <View style={styles.emptyContainer}>
          <View style={[styles.emptyIconBox, { backgroundColor: '#FEE2E2' }]}>
            <Ionicons name="alert-circle-outline" size={28} color={Palette.semantic.error} />
          </View>
          <Text style={styles.emptyTitle}>Unable to Load Referrals</Text>
          <Text style={styles.emptySub}>
            There was a problem retrieving your referral activity. Please check your connection and try again.
          </Text>
          {onRetry && (
            <TouchableOpacity style={styles.retryBtn} onPress={onRetry} activeOpacity={0.8}>
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : referrals.length === 0 ? (

        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="people-outline" size={28} color={Palette.neutrals.ash} />
          </View>
          <Text style={styles.emptyTitle}>No Referrals Yet</Text>
          <Text style={styles.emptySub}>
            Friends who register with your referral code will appear here once they sign up.
          </Text>
        </View>
      ) : (
        <View style={styles.listContainer}>
          {referrals.map((item, index) => {
            const isQualified =
              (item.status || '').toLowerCase() === 'qualified' ||
              (item.status || '').toLowerCase() === 'completed';
            const statusColor = isQualified
              ? Palette.semantic.successGreen
              : Palette.semantic.warning;
            const dateStr = item.created_at
              ? new Date(item.created_at).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })
              : null;

            return (
              <View
                key={item.id || index}
                style={[
                  styles.itemRow,
                  index < referrals.length - 1 && styles.itemBorder,
                ]}
              >
                <View style={styles.userIconBox}>
                  <Ionicons
                    name="person-outline"
                    size={16}
                    color={Palette.primary.darkGreen}
                  />
                </View>
                <View style={styles.itemInfo}>
                  <Text style={styles.userName}>
                    {item.referred_user_name || `Invited Friend`}
                  </Text>
                  {dateStr && <Text style={styles.itemDate}>{dateStr}</Text>}
                </View>
                <View style={styles.itemMeta}>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: isQualified ? '#E6F4EA' : '#FEF3D6' },
                    ]}
                  >
                    <Text style={[styles.statusText, { color: statusColor }]}>
                      {item.status || 'Pending'}
                    </Text>
                  </View>
                  {typeof item.reward_amount === 'number' && item.reward_amount > 0 && (
                    <Text style={styles.rewardText}>
                      +{currencySymbol}{item.reward_amount.toLocaleString()}
                    </Text>
                  )}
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
  cardContainer: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  countBadge: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countBadgeText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  loadingContainer: {
    paddingVertical: SpacingScale.lg,
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SpacingScale.lg,
    paddingHorizontal: SpacingScale.md,
    gap: 6,
  },
  emptyIconBox: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Palette.neutrals.lightGrey,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  emptySub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  listContainer: {
    width: '100%',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 10,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.border,
  },
  userIconBox: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  itemDate: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  itemMeta: {
    alignItems: 'flex-end',
    gap: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusText: {
    fontFamily: 'P700',
    fontSize: 11,
    textTransform: 'capitalize',
  },
  rewardText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.semantic.successGreen,
  },
  retryBtn: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 6,
  },
  retryBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
});

