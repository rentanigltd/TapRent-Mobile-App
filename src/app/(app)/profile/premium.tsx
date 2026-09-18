import { PremiumFeatureListCard } from '@/components/profile/PremiumFeatureListCard';
import { PremiumHeroCard } from '@/components/profile/PremiumHeroCard';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { usePremium } from '@/hooks/usePremium';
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

export default function PremiumScreen() {
  const {
    accountType,
    billingCycle,
    setBillingCycle,
    plan,
    handleSubscribe,
    handleShowInfo,
    handleGoBack,
  } = usePremium();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={handleGoBack} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Renta Premium</Text>
        <TouchableOpacity onPress={handleShowInfo} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="diamond-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Diamond Hero Card */}
        <PremiumHeroCard
          plan={plan}
          accountType={accountType}
          billingCycle={billingCycle}
          onSelectBillingCycle={setBillingCycle}
        />

        {/* Feature List */}
        <PremiumFeatureListCard title={plan.title} features={plan.features} />

        {/* Guarantee Note */}
        <View style={styles.guaranteeCard}>
          <Ionicons name="shield-checkmark-outline" size={24} color={Palette.primary.darkGreen} />
          <View style={styles.guaranteeTextFlex}>
            <Text style={styles.guaranteeTitle}>30-Day Satisfaction Guarantee</Text>
            <Text style={styles.guaranteeSub}>Cancel anytime without lock-in contracts or hidden fees.</Text>
          </View>
        </View>

        {/* Subscribe CTA */}
        <TouchableOpacity style={styles.subscribeBtn} activeOpacity={0.85} onPress={handleSubscribe}>
          <Ionicons name="flash-outline" size={20} color={Palette.neutrals.white} />
          <Text style={styles.subscribeBtnText}>Upgrade Now - {plan.title}</Text>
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
  guaranteeCard: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  guaranteeTextFlex: {
    flex: 1,
  },
  guaranteeTitle: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  guaranteeSub: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  subscribeBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: SpacingScale.lg,
  },
  subscribeBtnText: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.white,
  },
});
