import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { BillingPlan } from '@/types/billing';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PlanCardProps {
  plan: BillingPlan;
  serviceName: string;
  isCheckingOut: boolean;
  onCheckout: (plan: BillingPlan) => void;
}

export function PlanCard({
  plan,
  serviceName,
  isCheckingOut,
  onCheckout,
}: PlanCardProps) {
  const price = plan.price ?? plan.price_ngn ?? 0;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.serviceName}>{serviceName.toUpperCase()}</Text>
          <Text style={styles.planTitle}>{plan.name}</Text>
        </View>

        <View style={styles.durationTag}>
          <Text style={styles.durationText}>
            {plan.duration_days && plan.duration_days > 0
              ? `${plan.duration_days}d access`
              : plan.billing_type === 'pay_per_use'
              ? 'single use'
              : plan.billing_type || 'pass'}
          </Text>
        </View>
      </View>

      <Text style={styles.priceText}>₦{price.toLocaleString()}</Text>

      {plan.description ? (
        <Text style={styles.descriptionText}>{plan.description}</Text>
      ) : null}

      {/* Feature checklist */}
      {plan.features && typeof plan.features === 'object' && (
        <View style={styles.featuresList}>
          {Array.isArray(plan.features)
            ? plan.features.map((feat, idx) => (
                <View key={idx} style={styles.featureRow}>
                  <Ionicons name="checkmark-sharp" size={13} color="#059669" />
                  <Text style={styles.featureLabel}>{feat}</Text>
                </View>
              ))
            : Object.entries(plan.features).map(([key, val], idx) => {
                if (!val) return null;
                return (
                  <View key={idx} style={styles.featureRow}>
                    <Ionicons name="checkmark-sharp" size={13} color="#059669" />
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
        style={styles.subscribeBtn}
        activeOpacity={0.85}
        onPress={() => onCheckout(plan)}
        disabled={isCheckingOut}
      >
        {isCheckingOut ? (
          <ActivityIndicator color="#FFF" size="small" />
        ) : (
          <View style={styles.btnContent}>
            <Ionicons name="card-outline" size={14} color="#FFF" />
            <Text style={styles.subscribeBtnText}>
              Get Pass • ₦{price.toLocaleString()}
            </Text>
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  serviceName: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  planTitle: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 14,
    marginTop: 2,
  },
  durationTag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  durationText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    fontSize: 10,
    textTransform: 'lowercase',
  },
  priceText: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 20,
  },
  descriptionText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
    lineHeight: 16,
  },
  featuresList: {
    gap: 6,
    paddingTop: 4,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  featureLabel: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    fontSize: 12,
    textTransform: 'capitalize',
  },
  subscribeBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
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
    fontSize: 13,
  },
});
