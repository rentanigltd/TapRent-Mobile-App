import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { BillingPlan } from '@/types/billing';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export interface LegalDocInsufficientCreditModalProps {
  visible: boolean;
  plans: BillingPlan[];
  selectedPlan: BillingPlan | null;
  isLoadingCatalog?: boolean;
  isInitiatingCheckout?: boolean;
  onSelectPlan: (plan: BillingPlan) => void;
  onConfirmPurchase: (plan: BillingPlan) => void;
  onClose: () => void;
}

export const LegalDocInsufficientCreditModal: React.FC<
  LegalDocInsufficientCreditModalProps
> = ({
  visible,
  plans,
  selectedPlan,
  isLoadingCatalog = false,
  isInitiatingCheckout = false,
  onSelectPlan,
  onConfirmPurchase,
  onClose,
}) => {
  const activePlan = selectedPlan || plans[0] || null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <SafeAreaView edges={['bottom']} style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerTitleCol}>
              <Text style={styles.headerTitle}>Legal Document Credits</Text>
              <Text style={styles.headerSubtitle}>
                Select a package to generate verified legal documents.
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Close credit purchase modal"
            >
              <Ionicons
                name="close"
                size={22}
                color={Palette.neutrals.charcoal}
              />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.plansScroll}
            contentContainerStyle={styles.plansContent}
            showsVerticalScrollIndicator={false}
          >
            {isLoadingCatalog ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator
                  size="large"
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.loadingText}>
                  Fetching current pricing catalog...
                </Text>
              </View>
            ) : plans.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons
                  name="alert-circle-outline"
                  size={36}
                  color="#94A3B8"
                />
                <Text style={styles.emptyText}>
                  No legal document plans are currently available. Please try
                  again later.
                </Text>
              </View>
            ) : (
              plans.map((plan) => {
                const isSelected = activePlan?.id === plan.id;
                const price = Number(plan.price || plan.price_ngn || 0);
                const isUnlimited =
                  plan.billing_type === 'recurring' ||
                  (plan.duration_days ?? 0) > 0 ||
                  plan.id?.includes('unlimited');

                return (
                  <TouchableOpacity
                    key={plan.id}
                    style={[
                      styles.planCard,
                      isSelected && styles.planCardSelected,
                    ]}
                    onPress={() => onSelectPlan(plan)}
                    activeOpacity={0.8}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                    accessibilityLabel={`${plan.name}, ₦${price.toLocaleString()}`}
                  >
                    <View style={styles.planHeader}>
                      <View style={styles.radioRow}>
                        <View
                          style={[
                            styles.radioCircle,
                            isSelected && styles.radioCircleSelected,
                          ]}
                        >
                          {isSelected ? (
                            <View style={styles.radioInner} />
                          ) : null}
                        </View>
                        <Text style={styles.planName}>{plan.name}</Text>
                      </View>

                      <View
                        style={[
                          styles.badge,
                          isUnlimited ? styles.unlimitedBadge : styles.singleBadge,
                        ]}
                      >
                        <Text
                          style={
                            isUnlimited
                              ? styles.unlimitedBadgeText
                              : styles.singleBadgeText
                          }
                        >
                          {isUnlimited
                            ? `${plan.duration_days || 30} Days Pass`
                            : '1 Document Credit'}
                        </Text>
                      </View>
                    </View>

                    {plan.description ? (
                      <Text style={styles.planDescription}>
                        {plan.description}
                      </Text>
                    ) : null}

                    <View style={styles.priceRow}>
                      <Text style={styles.currencyPrefix}>₦</Text>
                      <Text style={styles.priceValue}>
                        {price.toLocaleString()}
                      </Text>
                      {isUnlimited ? (
                        <Text style={styles.perPeriodText}> / 30 days</Text>
                      ) : (
                        <Text style={styles.perPeriodText}> / single doc</Text>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>

          {/* Action Row */}
          <View style={styles.actionContainer}>
            <TouchableOpacity
              style={[
                styles.confirmBtn,
                (!activePlan || isInitiatingCheckout) && styles.confirmBtnDisabled,
              ]}
              onPress={() => activePlan && onConfirmPurchase(activePlan)}
              disabled={!activePlan || isInitiatingCheckout}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Proceed to Paystack checkout"
            >
              {isInitiatingCheckout ? (
                <ActivityIndicator
                  size="small"
                  color={Palette.neutrals.white}
                />
              ) : (
                <>
                  <Ionicons
                    name="card-outline"
                    size={18}
                    color={Palette.neutrals.white}
                  />
                  <Text style={styles.confirmBtnText}>
                    {activePlan
                      ? `Pay ₦${Number(
                          activePlan.price || activePlan.price_ngn || 0
                        ).toLocaleString()} with Paystack`
                      : 'Select a Package'}
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={onClose}
              disabled={isInitiatingCheckout}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Cancel and dismiss"
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: SpacingScale.lg,
    paddingHorizontal: SpacingScale.lg,
    maxHeight: '85%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.md,
  },
  headerTitleCol: {
    flex: 1,
    paddingRight: SpacingScale.sm,
  },
  headerTitle: {
    ...Typography.h3,
    color: '#0F172A',
    fontWeight: '700',
    fontSize: 18,
  },
  headerSubtitle: {
    ...Typography.bodyS,
    color: '#64748B',
    marginTop: 4,
    fontSize: 13,
  },
  closeBtn: {
    padding: 4,
  },
  plansScroll: {
    maxHeight: 320,
  },
  plansContent: {
    gap: SpacingScale.sm,
    paddingVertical: 4,
  },
  loadingContainer: {
    padding: 32,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    ...Typography.bodyS,
    color: '#64748B',
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    ...Typography.bodyS,
    color: '#64748B',
    textAlign: 'center',
  },
  planCard: {
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    padding: SpacingScale.md,
    gap: 8,
  },
  planCardSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: '#F0FDF4',
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleSelected: {
    borderColor: Palette.primary.darkGreen,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Palette.primary.darkGreen,
  },
  planName: {
    ...Typography.bodyL,
    fontWeight: '700',
    color: '#0F172A',
    fontSize: 15,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  singleBadge: {
    backgroundColor: '#E0F2FE',
  },
  singleBadgeText: {
    ...Typography.caption,
    color: '#0369A1',
    fontWeight: '600',
  },
  unlimitedBadge: {
    backgroundColor: '#DCFCE7',
  },
  unlimitedBadgeText: {
    ...Typography.caption,
    color: '#15803D',
    fontWeight: '600',
  },
  planDescription: {
    ...Typography.bodyS,
    color: '#64748B',
    fontSize: 12,
    marginLeft: 28,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginLeft: 28,
    marginTop: 2,
  },
  currencyPrefix: {
    ...Typography.h4,
    color: Palette.primary.darkGreen,
    fontWeight: '700',
    fontSize: 16,
  },
  priceValue: {
    ...Typography.h3,
    color: Palette.primary.darkGreen,
    fontWeight: '800',
    fontSize: 18,
  },
  perPeriodText: {
    ...Typography.bodyS,
    color: '#64748B',
    fontSize: 12,
  },
  actionContainer: {
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.sm,
  },
  confirmBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  confirmBtnDisabled: {
    opacity: 0.6,
  },
  confirmBtnText: {
    ...Typography.labelL,
    color: Palette.neutrals.white,
    fontSize: 15,
    fontWeight: '700',
  },
  cancelBtn: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    ...Typography.bodyS,
    color: '#64748B',
    fontWeight: '600',
  },
});
