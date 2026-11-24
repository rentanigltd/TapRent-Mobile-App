import { ReferralHeroCard } from '@/components/profile/ReferralHeroCard';
import { ReferralHistoryCard } from '@/components/profile/ReferralHistoryCard';
import { ReferralHowItWorksCard } from '@/components/profile/ReferralHowItWorksCard';
import { ReferralStatsCard } from '@/components/profile/ReferralStatsCard';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useReferrals } from '@/hooks/useReferrals';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ReferralsScreen() {
  const {
    referralCode,
    summary,
    referrals,
    isLoading,
    isFetching,
    isError,
    refetch,
    handleCopyCode,
    handleShareLink,
    handleShowInfo,
    handleGoBack,
  } = useReferrals();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={handleGoBack}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Refer & Earn</Text>
        <TouchableOpacity
          onPress={handleShowInfo}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="How referrals work"
        >
          <Ionicons name="gift-outline" size={22} color={Palette.primary.darkGreen} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isFetching}
            onRefresh={refetch}
            colors={[Palette.primary.darkGreen]}
            tintColor={Palette.primary.darkGreen}
          />
        }
      >
        {/* Banner Hero */}
        <ReferralHeroCard
          referralCode={referralCode}
          onCopyCode={handleCopyCode}
          onShareLink={handleShareLink}
          isLoading={isLoading}
        />

        {/* Reward Stats */}
        <ReferralStatsCard
          totalReferrals={summary?.total_referrals}
          qualifiedCount={summary?.qualified_count}
          pendingCount={summary?.pending_count}
          totalRewardDisbursed={summary?.total_reward_disbursed}
          currency={summary?.currency}
          isLoading={isLoading}
        />

        {/* Referral Activity / List */}
        <ReferralHistoryCard
          referrals={referrals}
          isLoading={isLoading}
          isError={isError}
          onRetry={refetch}
          currency={summary?.currency}
        />

        {/* How It Works */}
        <ReferralHowItWorksCard />
      </ScrollView>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
    paddingBottom: SpacingScale['2xl'],
  },
});


