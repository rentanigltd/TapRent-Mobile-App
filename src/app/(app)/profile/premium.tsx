import { PaystackCheckoutModal } from "@/components/billing";
import { PremiumFeatureListCard } from "@/components/profile/PremiumFeatureListCard";
import { PremiumHeroCard } from "@/components/profile/PremiumHeroCard";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { usePremium } from "@/hooks/usePremium";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PremiumScreen() {
  const {
    accountType,
    availablePlans,
    selectedPlanId,
    setSelectedPlanId,
    plan,
    currentEntitlement,
    isCatalogLoading,
    isCheckoutLoading,
    isCheckoutModalVisible,
    checkoutUrl,
    checkoutReference,
    isPaymentOptionsModalVisible,
    setIsPaymentOptionsModalVisible,
    applyRewardPoints,
    setApplyRewardPoints,
    selectedPaymentMethod,
    setSelectedPaymentMethod,
    walletCashBalance,
    userRewardPoints,
    pointsDiscount,
    finalPriceNgn,
    handleSubscribe,
    handleConfirmPayment,
    handleCheckoutSuccess,
    handleCheckoutCancel,
    handleCloseCheckoutModal,
    verifyEntitlement,
    handleShowInfo,
    handleGoBack,
  } = usePremium();

  const isAccessActive = Boolean(
    currentEntitlement &&
    currentEntitlement.has_access &&
    currentEntitlement.status !== "expired",
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={handleGoBack}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Renta Premium</Text>
        <TouchableOpacity
          onPress={handleShowInfo}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name="diamond-outline"
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Entitlement Active Status Badge */}
        {currentEntitlement ? (
          <View
            style={[
              styles.statusBanner,
              isAccessActive
                ? styles.statusBannerActive
                : styles.statusBannerInactive,
            ]}
          >
            <Ionicons
              name={isAccessActive ? "checkmark-circle" : "time-outline"}
              size={20}
              color={
                isAccessActive
                  ? Palette.primary.darkGreen
                  : Palette.semantic.error
              }
            />
            <View style={styles.statusBannerTextFlex}>
              <Text
                style={[
                  styles.statusBannerTitle,
                  {
                    color: isAccessActive
                      ? Palette.primary.darkGreen
                      : Palette.semantic.error,
                  },
                ]}
              >
                {isAccessActive
                  ? "Active Subscription"
                  : "Free Plan"}
              </Text>
              <Text style={styles.statusBannerSub}>
                {isAccessActive
                  ? `${currentEntitlement.days_remaining} days remaining on ${currentEntitlement.service_name}`
                  : "Upgrade to unlock all features and priority access."}
              </Text>
            </View>
          </View>
        ) : null}

        {/* Diamond Hero Card */}
        {isCatalogLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>
              Loading plans...
            </Text>
          </View>
        ) : (
          <PremiumHeroCard
            plan={plan}
            availablePlans={availablePlans}
            selectedPlanId={selectedPlanId}
            onSelectPlan={setSelectedPlanId}
            accountType={accountType}
          />
        )}

        {/* Feature List */}
        <PremiumFeatureListCard title={plan.title} features={plan.features} />

        {/* Guarantee Note */}
        <View style={styles.guaranteeCard}>
          <Ionicons
            name="shield-checkmark-outline"
            size={24}
            color={Palette.primary.darkGreen}
          />
          <View style={styles.guaranteeTextFlex}>
            <Text style={styles.guaranteeTitle}>
              30-Day Satisfaction Guarantee
            </Text>
            <Text style={styles.guaranteeSub}>
              Cancel anytime without lock-in contracts or hidden fees.
            </Text>
          </View>
        </View>

        {/* Subscribe CTA */}
        <TouchableOpacity
          style={[
            styles.subscribeBtn,
            (isCheckoutLoading || isCheckoutModalVisible) &&
              styles.subscribeBtnDisabled,
          ]}
          activeOpacity={0.85}
          onPress={handleSubscribe}
          disabled={isCheckoutLoading || isCheckoutModalVisible}
        >
          {isCheckoutLoading ? (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <ActivityIndicator color={Palette.neutrals.white} size="small" />
              <Text style={styles.subscribeBtnText}>
                Connecting to Paystack...
              </Text>
            </View>
          ) : (
            <>
              {/* <Ionicons
                name="flash-outline"
                size={20}
                color={Palette.neutrals.white}
              /> */}
              <Text style={styles.subscribeBtnText}>
                {isAccessActive
                  ? "Renew / Extend Subscription"
                  : `Upgrade Now - ${plan.title}`}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Payment Options Modal (Points & Wallet Balance - Document Item 3.17) */}
      <Modal
        visible={isPaymentOptionsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsPaymentOptionsModalVisible(false)}
      >
        <View style={styles.paymentModalOverlay}>
          <View style={styles.paymentModalCard}>
            <View style={styles.paymentModalHeader}>
              <Text style={styles.paymentModalTitle}>Select Payment Method</Text>
              <TouchableOpacity onPress={() => setIsPaymentOptionsModalVisible(false)}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <View style={styles.planSummaryBox}>
              <Text style={styles.planSummaryTitle}>{plan.title}</Text>
              <Text style={styles.planSummaryPrice}>
                {plan.formattedPrice} {plan.durationLabel}
              </Text>
            </View>

            {/* Points Application Toggle */}
            <TouchableOpacity
              style={styles.pointsToggleCard}
              activeOpacity={0.8}
              onPress={() => setApplyRewardPoints(!applyRewardPoints)}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
                <Ionicons
                  name={applyRewardPoints ? "checkbox" : "square-outline"}
                  size={22}
                  color={applyRewardPoints ? Palette.primary.darkGreen : Palette.neutrals.ash}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.pointsToggleTitle}>Apply Reward Points</Text>
                  <Text style={styles.pointsToggleSub}>
                    {userRewardPoints.toLocaleString()} Points available (Save ₦{pointsDiscount.toLocaleString()})
                  </Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Payment Method Selector */}
            <Text style={styles.paymentMethodHeading}>Pay Via:</Text>
            <TouchableOpacity
              style={[
                styles.paymentMethodOption,
                selectedPaymentMethod === "card" && styles.paymentMethodOptionSelected,
              ]}
              onPress={() => setSelectedPaymentMethod("card")}
            >
              <Ionicons
                name="card-outline"
                size={20}
                color={selectedPaymentMethod === "card" ? Palette.primary.darkGreen : Palette.neutrals.ash}
              />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.paymentMethodTitle}>Debit Card / Bank Transfer</Text>
                <Text style={styles.paymentMethodSub}>Secure Paystack checkout</Text>
              </View>
              <Ionicons
                name={selectedPaymentMethod === "card" ? "radio-button-on" : "radio-button-off"}
                size={20}
                color={selectedPaymentMethod === "card" ? Palette.primary.darkGreen : Palette.neutrals.ash}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.paymentMethodOption,
                selectedPaymentMethod === "wallet" && styles.paymentMethodOptionSelected,
              ]}
              onPress={() => setSelectedPaymentMethod("wallet")}
            >
              <Ionicons
                name="wallet-outline"
                size={20}
                color={selectedPaymentMethod === "wallet" ? Palette.primary.darkGreen : Palette.neutrals.ash}
              />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={styles.paymentMethodTitle}>Renta Wallet Balance</Text>
                <Text style={styles.paymentMethodSub}>
                  Available Cash: ₦{walletCashBalance.toLocaleString()}
                </Text>
              </View>
              <Ionicons
                name={selectedPaymentMethod === "wallet" ? "radio-button-on" : "radio-button-off"}
                size={20}
                color={selectedPaymentMethod === "wallet" ? Palette.primary.darkGreen : Palette.neutrals.ash}
              />
            </TouchableOpacity>

            {/* Total Due */}
            <View style={styles.totalDueRow}>
              <Text style={styles.totalDueLabel}>Total to Pay:</Text>
              <Text style={styles.totalDueAmount}>₦{finalPriceNgn.toLocaleString()}</Text>
            </View>

            <TouchableOpacity
              style={styles.confirmPayBtn}
              onPress={handleConfirmPayment}
              activeOpacity={0.8}
            >
              <Text style={styles.confirmPayBtnText}>
                {selectedPaymentMethod === "wallet"
                  ? "Pay from Wallet Balance"
                  : "Proceed to Paystack"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* In-App Paystack Checkout Modal */}
      <PaystackCheckoutModal
        visible={isCheckoutModalVisible}
        checkoutUrl={checkoutUrl}
        initialReference={checkoutReference}
        planName={plan.title}
        amountFormatted={plan.formattedPrice}
        onClose={handleCloseCheckoutModal}
        onSuccess={handleCheckoutSuccess}
        onCancel={handleCheckoutCancel}
        onVerifyEntitlement={verifyEntitlement}
      />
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    padding: SpacingScale.sm,
    gap: 10,
    borderWidth: 1,
  },
  statusBannerActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.lightGreen,
  },
  statusBannerInactive: {
    backgroundColor: "#FFF0F0",
    borderColor: "#FFCDCD",
  },
  statusBannerTextFlex: {
    flex: 1,
  },
  statusBannerTitle: {
    fontFamily: "P700",
    fontSize: 13,
  },
  statusBannerSub: {
    fontFamily: "P400",
    fontSize: 11,
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  loadingContainer: {
    padding: SpacingScale.xl,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontFamily: "P400",
    fontSize: 13,
    color: Palette.neutrals.ash,
    marginTop: SpacingScale.sm,
  },
  guaranteeCard: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: "row",
    alignItems: "center",
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  guaranteeTextFlex: {
    flex: 1,
  },
  guaranteeTitle: {
    fontFamily: "P700",
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  guaranteeSub: {
    fontFamily: "P400",
    fontSize: 11,
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  subscribeBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 52,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: SpacingScale.lg,
  },
  subscribeBtnDisabled: {
    opacity: 0.6,
  },
  subscribeBtnText: {
    fontFamily: "P700",
    fontSize: 14,
    color: Palette.neutrals.white,
  },
  paymentModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "flex-end",
  },
  paymentModalCard: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SpacingScale.lg,
    maxHeight: "85%",
  },
  paymentModalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SpacingScale.md,
  },
  paymentModalTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  planSummaryBox: {
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    borderRadius: 14,
    padding: SpacingScale.md,
    marginBottom: SpacingScale.md,
  },
  planSummaryTitle: {
    fontSize: 15,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  planSummaryPrice: {
    fontSize: 13,
    fontFamily: "P500",
    color: "#065F46",
    marginTop: 2,
  },
  pointsToggleCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 14,
    padding: SpacingScale.md,
    marginBottom: SpacingScale.md,
  },
  pointsToggleTitle: {
    fontSize: 13,
    fontFamily: "P700",
    color: "#92400E",
  },
  pointsToggleSub: {
    fontSize: 11,
    fontFamily: "P500",
    color: "#B45309",
    marginTop: 2,
  },
  paymentMethodHeading: {
    fontSize: 13,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
    marginBottom: 8,
  },
  paymentMethodOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: SpacingScale.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 10,
    backgroundColor: "#F9FAFB",
  },
  paymentMethodOptionSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
  },
  paymentMethodTitle: {
    fontSize: 14,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  paymentMethodSub: {
    fontSize: 11,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  totalDueRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingTop: SpacingScale.md,
    marginTop: SpacingScale.sm,
    marginBottom: SpacingScale.md,
  },
  totalDueLabel: {
    fontSize: 14,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  totalDueAmount: {
    fontSize: 18,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  confirmPayBtn: {
    backgroundColor: Palette.primary.darkGreen,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: SpacingScale.sm,
  },
  confirmPayBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: "P700",
  },
});
