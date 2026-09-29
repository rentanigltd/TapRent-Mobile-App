import { PaystackCheckoutModal } from "@/components/billing";
import { PremiumFeatureListCard } from "@/components/profile/PremiumFeatureListCard";
import { PremiumHeroCard } from "@/components/profile/PremiumHeroCard";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { usePremium } from "@/hooks/usePremium";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
  ActivityIndicator,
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
    handleSubscribe,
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
                  : "Freemium / Inactive Plan"}
              </Text>
              <Text style={styles.statusBannerSub}>
                {isAccessActive
                  ? `${currentEntitlement.days_remaining} days remaining on ${currentEntitlement.service_name}`
                  : "Upgrade today to unlock unlimited features and priority lead access."}
              </Text>
            </View>
          </View>
        ) : null}

        {/* Diamond Hero Card */}
        {isCatalogLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>
              Fetching localized catalog...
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
});
