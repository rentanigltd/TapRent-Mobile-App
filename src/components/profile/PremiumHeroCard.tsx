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
    <View style={styles.container}>
      {/* Header section */}
      <View style={styles.headerSection}>
        <View style={styles.diamondBadge}>
          <Ionicons name="diamond-outline" size={14} color={Palette.primary.darkGreen} />
          <Text style={styles.diamondBadgeText}>TAPRENT PRO</Text>
        </View>
        <Text style={styles.headerTitle}>Choose Your Plan</Text>
        <Text style={styles.headerSubtitle}>
          Select a package designed specifically for your {accountType || 'user'} workspace.
        </Text>
      </View>

      {/* Selectable Pricing Cards */}
      <View style={styles.plansContainer}>
        {plans.map((p, idx) => {
          const isSelected = p.id === activeId;
          const isPopular =
            plans.length > 1 &&
            (idx === 1 ||
              p.title.toLowerCase().includes('14') ||
              p.title.toLowerCase().includes('month'));

          return (
            <TouchableOpacity
              key={p.id}
              style={[
                styles.planCard,
                isSelected ? styles.planCardActive : styles.planCardInactive,
              ]}
              onPress={() => onSelectPlan?.(p.id)}
              activeOpacity={0.85}
            >
              {isPopular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularBadgeText}>POPULAR</Text>
                </View>
              )}

              <View style={styles.planCardContent}>
                {/* Radio indicator */}
                <View style={styles.radioWrapper}>
                  <Ionicons
                    name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                    size={22}
                    color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
                  />
                </View>

                {/* Plan Info */}
                <View style={styles.planInfo}>
                  <Text style={[styles.planTitle, isSelected && styles.planTitleActive]}>
                    {p.title}
                  </Text>
                  <Text style={styles.planDuration}>
                    {getPlanShortLabel(p)} • full platform priority
                  </Text>
                </View>

                {/* Price */}
                <View style={styles.planPriceCol}>
                  <Text style={[styles.planPrice, isSelected && styles.planPriceActive]}>
                    {p.formattedPrice}
                  </Text>
                  <Text style={styles.planPerUnit}>{p.durationLabel}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: SpacingScale.sm,
  },
  headerSection: {
    alignItems: 'center',
    paddingVertical: SpacingScale.xs,
    gap: 4,
  },
  diamondBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    marginBottom: 2,
  },
  diamondBadgeText: {
    fontFamily: 'P700',
    fontSize: 11,
    letterSpacing: 0.8,
    color: Palette.primary.darkGreen,
  },
  headerTitle: {
    fontFamily: 'P700',
    fontSize: 22,
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    paddingHorizontal: SpacingScale.md,
    lineHeight: 18,
  },
  plansContainer: {
    gap: 10,
    marginTop: 6,
  },
  planCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1.5,
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  planCardActive: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: '#F0FDF4',
  },
  planCardInactive: {
    borderColor: '#E5E7EB',
  },
  popularBadge: {
    position: 'absolute',
    top: -9,
    right: 14,
    backgroundColor: '#D97706',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 4,
  },
  popularBadgeText: {
    fontFamily: 'P700',
    fontSize: 9,
    color: Palette.neutrals.white,
    letterSpacing: 0.5,
  },
  planCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  radioWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  planInfo: {
    flex: 1,
    gap: 2,
  },
  planTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  planTitleActive: {
    color: Palette.primary.darkGreen,
  },
  planDuration: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  planPriceCol: {
    alignItems: 'flex-end',
  },
  planPrice: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  planPriceActive: {
    color: Palette.primary.darkGreen,
  },
  planPerUnit: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
});
