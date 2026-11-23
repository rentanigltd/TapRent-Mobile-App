import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { BillingPlan } from '@/types/billing';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface PlanCardProps {
  plan: BillingPlan;
  serviceName: string;
  isCheckingOut: boolean;
  onCheckout: (plan: BillingPlan) => void;
}

export const PlanCard: React.FC<PlanCardProps> = React.memo(
  ({ plan, serviceName, isCheckingOut, onCheckout }) => {
    const price = plan.price ?? plan.price_ngn ?? 0;

    return (
      <View style={styles.card}>
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <Text style={styles.serviceName} numberOfLines={1}>
              {serviceName.toUpperCase()}
            </Text>
            <Text style={styles.planTitle} numberOfLines={2}>
              {plan.name}
            </Text>
          </View>

          <View style={styles.durationTag}>
            <Text style={styles.durationText}>
              {plan.duration_days && plan.duration_days > 0
                ? `${plan.duration_days}d access`
                : plan.billing_type === 'pay_per_use'
                  ? 'Single use'
                  : plan.billing_type || 'Pass'}
            </Text>
          </View>
        </View>

        <Text
          style={styles.priceText}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
        >
          ₦{price.toLocaleString('en-NG')}
        </Text>

        {plan.description ? (
          <Text style={styles.descriptionText}>{plan.description}</Text>
        ) : null}

        {/* Feature checklist */}
        {plan.features && typeof plan.features === 'object' && (
          <View style={styles.featuresList}>
            {Array.isArray(plan.features)
              ? plan.features.map((feat, idx) => (
                  <View key={idx} style={styles.featureRow}>
                    <Ionicons
                      name="checkmark-sharp"
                      size={14}
                      color={Palette.primary.forestGreen}
                    />
                    <Text style={styles.featureLabel}>{feat}</Text>
                  </View>
                ))
              : Object.entries(plan.features).map(([key, val], idx) => {
                  if (!val) return null;
                  return (
                    <View key={idx} style={styles.featureRow}>
                      <Ionicons
                        name="checkmark-sharp"
                        size={14}
                        color={Palette.primary.forestGreen}
                      />
                      <Text style={styles.featureLabel}>
                        {key.replace(/_/g, ' ')}
                      </Text>
                    </View>
                  );
                })}
          </View>
        )}

        {/* Action Button */}
        <TouchableOpacity
          style={[styles.subscribeBtn, isCheckingOut && styles.subscribeBtnBusy]}
          activeOpacity={0.85}
          onPress={() => onCheckout(plan)}
          disabled={isCheckingOut}
          accessibilityRole="button"
          accessibilityLabel={`Get ${plan.name} for ${price.toLocaleString()} Naira`}
          accessibilityState={{ disabled: isCheckingOut, busy: isCheckingOut }}
        >
          {isCheckingOut ? (
            <ActivityIndicator color={Palette.neutrals.white} size="small" />
          ) : (
            <View style={styles.btnContent}>
              <Ionicons
                name="card-outline"
                size={16}
                color={Palette.neutrals.white}
              />
              <Text style={styles.subscribeBtnText} numberOfLines={1}>
                Get Pass · ₦{price.toLocaleString('en-NG')}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    );
  }
);

PlanCard.displayName = 'PlanCard';

const styles = StyleSheet.create({
  card: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  serviceName: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    fontSize: 11,
    letterSpacing: 0.5,
  },
  planTitle: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 15,
    marginTop: 2,
  },
  durationTag: {
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  durationText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    fontSize: 11,
  },
  priceText: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 22,
  },
  descriptionText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12.5,
    lineHeight: 18,
  },
  featuresList: {
    gap: 6,
    paddingTop: 2,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  featureLabel: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    fontSize: 12.5,
    lineHeight: 18,
    flex: 1,
  },
  subscribeBtn: {
    minHeight: TouchTarget.min + 2,
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: Radii.md,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  subscribeBtnBusy: {
    opacity: 0.7,
  },
  btnContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  subscribeBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 13.5,
  },
});
