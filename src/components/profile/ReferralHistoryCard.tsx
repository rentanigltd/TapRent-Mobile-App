import { Palette, SpacingScale } from '@/constants/theme';
import { ReferralItem } from '@/types/referral';
import { UserAvatar } from '@/utils/avatar';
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

  const formatJoinedDate = (isoStr?: string) => {
    if (!isoStr) return null;
    try {
      const d = new Date(isoStr);
      const datePart = d.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      const timePart = d.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      return `Joined: ${datePart}, ${timePart} UTC`;
    } catch {
      return `Joined: ${isoStr}`;
    }
  };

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
            const statusKey = (item.referral_status || item.status || 'pending').toLowerCase();
            const isQualified = statusKey === 'qualified' || statusKey === 'completed';
            const rewardStatusKey = (item.reward_status || 'pending').toLowerCase();
            const isDisbursed = rewardStatusKey === 'disbursed';

            const joinedDateStr = formatJoinedDate(item.joined_at || item.created_at);

            return (
              <View
                key={item.id || index}
                style={[
                  styles.itemRow,
                  index < referrals.length - 1 && styles.itemBorder,
                ]}
              >
                <UserAvatar
                  name={item.referred_user_name || 'Invited Friend'}
                  avatarUrl={item.referred_user_avatar || undefined}
                  size={42}
                />

                <View style={styles.itemInfo}>
                  <Text style={styles.userName} numberOfLines={1}>
                    {item.referred_user_name || 'Invited Friend'}
                  </Text>
                  {joinedDateStr && (
                    <Text style={styles.itemDate} numberOfLines={1}>
                      {joinedDateStr}
                    </Text>
                  )}
                </View>

                <View style={styles.itemMeta}>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: isQualified ? '#E6F4EA' : '#FEF3D6' },
                    ]}
                  >
                    <Ionicons
                      name={isQualified ? 'checkmark-circle' : 'time-outline'}
                      size={11}
                      color={isQualified ? Palette.semantic.successGreen : Palette.semantic.warning}
                    />
                    <Text
                      style={[
                        styles.statusText,
                        { color: isQualified ? Palette.semantic.successGreen : Palette.semantic.warning },
                      ]}
                    >
                      {isQualified ? 'Qualified' : 'Pending'}
                    </Text>
                  </View>

                  {typeof item.reward_amount === 'number' && item.reward_amount > 0 && (
                    <View style={styles.rewardContainer}>
                      <Text style={styles.rewardText}>
                        {currencySymbol}{item.reward_amount.toLocaleString()} reward
                      </Text>
                      {item.reward_status && (
                        <View style={styles.rewardStatusRow}>
                          <Ionicons
                            name={isDisbursed ? 'flash' : 'time-outline'}
                            size={10}
                            color={isDisbursed ? Palette.semantic.successGreen : Palette.neutrals.ash}
                          />
                          <Text
                            style={[
                              styles.rewardStatusText,
                              isDisbursed && styles.rewardStatusDisbursedText,
                            ]}
                          >
                            {isDisbursed ? 'Disbursed' : 'Pending'}
                          </Text>
                        </View>
                      )}
                    </View>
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
    paddingVertical: 12,
    gap: 12,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
  },
  itemInfo: {
    flex: 1,
  },
  userName: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
    textTransform: 'capitalize',
  },
  itemDate: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  itemMeta: {
    alignItems: 'flex-end',
    gap: 3,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusText: {
    fontFamily: 'P700',
    fontSize: 11,
    textTransform: 'capitalize',
  },
  rewardContainer: {
    alignItems: 'flex-end',
    marginTop: 2,
  },
  rewardText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  rewardStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 1,
  },
  rewardStatusText: {
    fontFamily: 'P500',
    fontSize: 10,
    color: Palette.neutrals.ash,
  },
  rewardStatusDisbursedText: {
    color: Palette.semantic.successGreen,
    fontFamily: 'P600',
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


