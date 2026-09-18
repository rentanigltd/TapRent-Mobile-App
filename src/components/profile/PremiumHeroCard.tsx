import { Palette, SpacingScale } from '@/constants/theme';
import { BillingCycle, PlanDetails } from '@/hooks/usePremium';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PremiumHeroCardProps {
  plan: PlanDetails;
  accountType: string | null;
  billingCycle: BillingCycle;
  onSelectBillingCycle: (cycle: BillingCycle) => void;
}

export const PremiumHeroCard: React.FC<PremiumHeroCardProps> = ({
  plan,
  accountType,
  billingCycle,
  onSelectBillingCycle,
}) => {
  return (
    <View style={styles.heroCard}>
      <View style={styles.diamondIconBox}>
        <Ionicons name="diamond" size={36} color={Palette.primary.darkGreen} />
      </View>

      <Text style={styles.heroTitle}>{plan.title}</Text>
      <Text style={styles.heroSub}>
        Designed specifically to supercharge your {accountType || 'user'} workspace.
      </Text>

      {/* Billing Toggle */}
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleBtn, billingCycle === 'monthly' && styles.toggleBtnActive]}
          onPress={() => onSelectBillingCycle('monthly')}
        >
          <Text style={[styles.toggleText, billingCycle === 'monthly' && styles.toggleTextActive]}>
            Monthly
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.toggleBtn, billingCycle === 'annual' && styles.toggleBtnActive]}
          onPress={() => onSelectBillingCycle('annual')}
        >
          <Text style={[styles.toggleText, billingCycle === 'annual' && styles.toggleTextActive]}>
            Annual (Save 20%)
          </Text>
        </TouchableOpacity>
      </View>

      {/* Pricing Box */}
      <View style={styles.priceBox}>
        <Text style={styles.priceAmount}>
          {billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice}
        </Text>
        <Text style={styles.priceSub}>/ month</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.sm,
  },
  diamondIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  heroTitle: {
    fontFamily: 'P700',
    fontSize: 20,
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  heroSub: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 12,
    padding: 4,
    marginTop: 8,
    width: '100%',
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  toggleBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  toggleText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  toggleTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 6,
  },
  priceAmount: {
    fontFamily: 'P700',
    fontSize: 28,
    color: Palette.primary.darkGreen,
  },
  priceSub: {
    fontFamily: 'P500',
    fontSize: 14,
    color: Palette.neutrals.ash,
    marginLeft: 4,
  },
});
