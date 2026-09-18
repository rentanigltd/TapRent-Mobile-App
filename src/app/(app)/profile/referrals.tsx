import { ReferralHeroCard } from '@/components/profile/ReferralHeroCard';
import { ReferralHowItWorksCard } from '@/components/profile/ReferralHowItWorksCard';
import { ReferralStatsCard } from '@/components/profile/ReferralStatsCard';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useReferrals } from '@/hooks/useReferrals';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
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
    handleCopyCode,
    handleShareLink,
    handleRedeem,
    handleShowInfo,
    handleGoBack,
  } = useReferrals();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={handleGoBack} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Refer & Earn Rewards</Text>
        <TouchableOpacity onPress={handleShowInfo} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="gift-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner Hero */}
        <ReferralHeroCard
          referralCode={referralCode}
          onCopyCode={handleCopyCode}
          onShareLink={handleShareLink}
        />

        {/* Reward Stats */}
        <ReferralStatsCard />

        {/* How It Works */}
        <ReferralHowItWorksCard />

        {/* Redeem Button */}
        <TouchableOpacity style={styles.redeemBtn} onPress={handleRedeem} activeOpacity={0.85}>
          <Ionicons name="wallet-outline" size={20} color={Palette.primary.darkGreen} />
          <Text style={styles.redeemBtnText}>Redeem Points to Wallet Balance</Text>
        </TouchableOpacity>
      </ScrollView>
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
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  redeemBtn: {
    backgroundColor: Palette.primary.paleGreen,
    height: 50,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: SpacingScale.lg,
  },
  redeemBtnText: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.primary.darkGreen,
  },
});
