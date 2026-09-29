import { Palette, SpacingScale } from '@/constants/theme';
import { PlanDetails } from '@/hooks/usePremium';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PremiumHeroCardProps {
  plan: PlanDetails;
  availablePlans?: PlanDetails[];
  selectedPlanId?: string | null;
  onSelectPlan?: (planId: string) => void;
  accountType: string | null;
}

export const PremiumHeroCard: React.FC<PremiumHeroCardProps> = ({
  plan,
  availablePlans = [],
  selectedPlanId,
  onSelectPlan,
  accountType,
}) => {
  const plans = availablePlans.length > 0 ? availablePlans : [plan];
  const activeId = selectedPlanId || plan.id;

  const getPlanShortLabel = (p: PlanDetails) => {
    // Extract bracket text if present (e.g. "Listing Boost (7 Days)" -> "7 Days")
    const match = p.title.match(/\((.*?)\)/);
    if (match && match[1]) {
      return match[1];
    }
    if (p.durationLabel) {
      return p.durationLabel.replace(/^\/\s*/, '');
    }
    return p.title;
  };

  return (
    <View style={styles.heroCard}>
      <View style={styles.diamondIconBox}>
        <Ionicons name="diamond" size={36} color={Palette.primary.darkGreen} />
      </View>

      <Text style={styles.heroTitle}>{plan.title}</Text>
      <Text style={styles.heroSub}>
        Designed specifically to supercharge your {accountType || 'user'} workspace.
      </Text>

      {/* Synchronized Catalog Plan Selector */}
      {plans.length > 1 ? (
        <View style={styles.toggleRow}>
          {plans.map((p) => {
            const isSelected = p.id === activeId;
            return (
              <TouchableOpacity
                key={p.id}
                style={[styles.toggleBtn, isSelected && styles.toggleBtnActive]}
                onPress={() => onSelectPlan?.(p.id)}
                activeOpacity={0.8}
              >
                <Text style={[styles.toggleText, isSelected && styles.toggleTextActive]}>
                  {getPlanShortLabel(p)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        <View style={styles.singlePlanBadge}>
          <Ionicons name="checkmark-circle" size={14} color={Palette.primary.darkGreen} />
          <Text style={styles.singlePlanBadgeText}>
            Official Plan • {plan.durationLabel.replace(/^\/\s*/, '')}
          </Text>
        </View>
      )}

      {/* Pricing Box */}
      <View style={styles.priceBox}>
        <Text style={styles.priceAmount}>{plan.formattedPrice}</Text>
        <Text style={styles.priceSub}>{plan.durationLabel}</Text>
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
    gap: 4,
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
  singlePlanBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 6,
  },
  singlePlanBadgeText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.darkGreen,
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
