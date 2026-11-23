import { PaystackCheckoutModal } from "@/components/billing/PaystackCheckoutModal";
import { BoostPackageCard } from "@/components/property/boost/BoostPackageCard";
import { AppButton } from "@/components/ui/app-button";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { useBoostListing } from "@/hooks/useBoostListing";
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
import { useState } from "react";

export default function BoostListingScreen() {
  const {
    router,
    modal,
    boostPackages,
    isCatalogLoading,
    selectedPackage,
    setSelectedPackage,
    activePkg,
    selectedProperty,
    selectedPropertyId,
    setSelectedPropertyId,
    myProperties,
    isPropertiesLoading,
    boostStatus,
    isInitiatingCheckout,
    isPrimeUser,
    primeCreditsRemaining,
    isPrimeCreditsExhausted,
    walletAvailableBalance,
    isWalletFrozen,
    isApplyingPrimeBoost,
    handleApplyPrimeBoost,
    isCheckoutModalVisible,
    checkoutUrl,
    checkoutReference,
    verifyEntitlement,
    handleApplyBoost,
    handleCheckoutSuccess,
    handleCheckoutCancel,
    handleCloseCheckoutModal,
  } = useBoostListing();

  const [isPropertyPickerOpen, setIsPropertyPickerOpen] = useState(false);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Boost a Listing</Text>
        <TouchableOpacity
          onPress={() =>
            modal.info({
              title: "Boost a Listing",
              message:
                "Boosted listings appear at the top of search results and receive more tenant inquiries.",
            })
          }
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Boost listing information"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name="information-circle-outline"
            size={20}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Selected Property Card / Selector */}
        <View style={styles.propertyCardSection}>
          <Text style={styles.propertySectionLabel}>Listing to Boost</Text>
          <TouchableOpacity
            style={[
              styles.propertySelectorBox,
              !selectedPropertyId && styles.propertySelectorBoxUnselected,
            ]}
            activeOpacity={0.8}
            onPress={() => {
              if (myProperties.length > 0) {
                setIsPropertyPickerOpen(true);
              } else if (!isPropertiesLoading) {
                modal.info({
                  title: "No Listings Found",
                  message:
                    "You have not published any properties yet. Create a listing first before applying a boost.",
                });
              }
            }}
          >
            <View
              style={[
                styles.propertyIconCircle,
                !selectedPropertyId && styles.propertyIconCircleUnselected,
              ]}
            >
              <Ionicons
                name="business"
                size={20}
                color={
                  selectedPropertyId
                    ? Palette.primary.darkGreen
                    : Palette.neutrals.ash
                }
              />
            </View>
            <View style={styles.propertyDetailsColumn}>
              <Text
                style={[
                  styles.propertyTitleText,
                  !selectedPropertyId && styles.propertyTitlePlaceholder,
                ]}
                numberOfLines={1}
              >
                {selectedProperty?.title ||
                  (isPropertiesLoading
                    ? "Loading your properties..."
                    : "Select a listing to boost")}
              </Text>
              <Text style={styles.propertyLocationText} numberOfLines={1}>
                {selectedProperty?.location ||
                  (myProperties.length > 0
                    ? `Choose from ${myProperties.length} owned listing${myProperties.length > 1 ? "s" : ""}`
                    : isPropertiesLoading
                    ? "Please wait..."
                    : "No properties available to boost")}
              </Text>
            </View>
            {myProperties.length > 0 ? (
              <Ionicons
                name="chevron-down"
                size={18}
                color={Palette.neutrals.ash}
              />
            ) : null}
          </TouchableOpacity>

          {/* Active Boost Status Pill if already boosted */}
          {boostStatus?.is_boosted && (
            <View style={styles.activeBoostPill}>
              <Ionicons
                name="flash"
                size={14}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.activeBoostPillText}>
                Currently Boosted {boostStatus.days_remaining ? `(${boostStatus.days_remaining}d remaining)` : ""}
              </Text>
            </View>
          )}
        </View>

        {/* Prime Member 1-Click Boost Option (Verified Prime Contract) */}
        {isPrimeUser && (
          <View style={styles.primeCard}>
            <View style={styles.primeHeaderRow}>
              <View style={styles.primeBadge}>
                <Ionicons name="flash" size={13} color="#B45309" />
                <Text style={styles.primeBadgeText}>PRIME BENEFIT</Text>
              </View>
              <Text style={styles.primeFreeTag}>
                {primeCreditsRemaining !== null
                  ? `${primeCreditsRemaining} Credit${primeCreditsRemaining === 1 ? "" : "s"} Remaining`
                  : "Prime Boost"}
              </Text>
            </View>
            <Text style={styles.primeTitle}>Prime Listing Boost</Text>
            <Text style={styles.primeDescription}>
              {isPrimeCreditsExhausted
                ? "You have used all available Prime boost credits for your current billing period. Choose a boost package below to promote another listing."
                : "As a verified Prime member, apply an available Prime boost credit to feature your listing at ₦0."}
            </Text>
            <TouchableOpacity
              style={[
                styles.primeBoostBtn,
                (isApplyingPrimeBoost || !selectedPropertyId || isPrimeCreditsExhausted) &&
                  styles.primeBoostBtnDisabled,
              ]}
              activeOpacity={0.85}
              onPress={() => {
                if (isPrimeCreditsExhausted) {
                  handleApplyPrimeBoost();
                  return;
                }
                if (!selectedPropertyId) {
                  if (myProperties.length > 0) {
                    setIsPropertyPickerOpen(true);
                  } else {
                    modal.error({
                      title: "No Property Selected",
                      message: "Please choose a property listing to boost.",
                    });
                  }
                  return;
                }
                handleApplyPrimeBoost();
              }}
              disabled={isApplyingPrimeBoost}
            >
              {isApplyingPrimeBoost ? (
                <ActivityIndicator size="small" color={Palette.neutrals.white} />
              ) : (
                <Ionicons
                  name={isPrimeCreditsExhausted ? "alert-circle-outline" : "flash"}
                  size={16}
                  color={Palette.neutrals.white}
                />
              )}
              <Text style={styles.primeBoostBtnText}>
                {isApplyingPrimeBoost
                  ? "Applying Boost..."
                  : isPrimeCreditsExhausted
                  ? "Prime Boost Credits Used"
                  : !selectedPropertyId
                  ? "Select Listing to Boost"
                  : "Apply Prime Boost (₦0)"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Dynamic Catalog Packages Section */}
        <Text style={styles.sectionHeader}>
          {isPrimeUser ? "Additional Boost Packages" : "Choose a Boost Package"}
        </Text>

        {isCatalogLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Fetching current boost packages...</Text>
          </View>
        ) : boostPackages.length > 0 ? (
          boostPackages.map((pkg) => (
            <BoostPackageCard
              key={pkg.id}
              pkg={pkg}
              isSelected={selectedPackage === pkg.id}
              onSelect={setSelectedPackage}
            />
          ))
        ) : (
          <View style={styles.emptyPackagesContainer}>
            <Ionicons name="information-circle-outline" size={24} color={Palette.neutrals.ash} />
            <Text style={styles.emptyPackagesText}>
              No additional boost packages available at this time.
            </Text>
          </View>
        )}

        {/* Action Button for Paystack checkout */}
        {boostPackages.length > 0 && activePkg && (
          <View style={styles.actionBtnContainer}>
            <AppButton
              title={
                !selectedPropertyId
                  ? "Select a Listing to Proceed"
                  : `Proceed to Payment (${activePkg.price})`
              }
              onPress={() => {
                if (!selectedPropertyId) {
                  if (myProperties.length > 0) {
                    setIsPropertyPickerOpen(true);
                  } else {
                    modal.error({
                      title: "No Property Selected",
                      message: "Please choose a property listing to boost.",
                    });
                  }
                  return;
                }
                handleApplyBoost();
              }}
              loading={isInitiatingCheckout}
            />
          </View>
        )}
      </ScrollView>

      {/* Property Picker Modal (if user owns multiple properties) */}
      <Modal
        visible={isPropertyPickerOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsPropertyPickerOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setIsPropertyPickerOpen(false)}
        >
          <View style={styles.pickerModalContent}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>Select Listing to Boost</Text>
              <TouchableOpacity
                onPress={() => setIsPropertyPickerOpen(false)}
                style={styles.closePickerBtn}
              >
                <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 320 }}>
              {myProperties.length === 0 ? (
                <View style={styles.emptyPickerContainer}>
                  <Ionicons
                    name="home-outline"
                    size={32}
                    color={Palette.neutrals.ash}
                  />
                  <Text style={styles.emptyPickerText}>
                    You have no property listings to boost.
                  </Text>
                </View>
              ) : (
                myProperties.map((p) => {
                  const isSelected = p.id === selectedPropertyId;
                  return (
                    <TouchableOpacity
                      key={p.id}
                      style={[
                        styles.pickerItem,
                        isSelected && styles.pickerItemSelected,
                      ]}
                      onPress={() => {
                        setSelectedPropertyId(p.id);
                        setIsPropertyPickerOpen(false);
                      }}
                    >
                      <Ionicons
                        name={isSelected ? "checkmark-circle" : "ellipse-outline"}
                        size={20}
                        color={
                          isSelected
                            ? Palette.primary.darkGreen
                            : Palette.neutrals.ash
                        }
                      />
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[
                            styles.pickerItemTitle,
                            isSelected && styles.pickerItemTitleSelected,
                          ]}
                          numberOfLines={1}
                        >
                          {p.title}
                        </Text>
                        <Text style={styles.pickerItemSub} numberOfLines={1}>
                          {p.location} • {p.price}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* In-App Paystack Hosted Checkout Modal */}
      <PaystackCheckoutModal
        visible={isCheckoutModalVisible}
        checkoutUrl={checkoutUrl}
        initialReference={checkoutReference}
        planName={activePkg?.title || "Property Boost"}
        amountFormatted={activePkg?.price}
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
    minWidth: 44,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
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
  propertyCardSection: {
    gap: 6,
  },
  propertySectionLabel: {
    fontFamily: "P600",
    fontSize: 12,
    color: Palette.neutrals.ash,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  propertySelectorBox: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    padding: SpacingScale.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  propertySelectorBoxUnselected: {
    borderStyle: "dashed",
    borderColor: Palette.primary.darkGreen,
    backgroundColor: "#F0FDF4",
  },
  propertyIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  propertyIconCircleUnselected: {
    backgroundColor: Palette.neutrals.mist,
  },
  propertyDetailsColumn: {
    flex: 1,
  },
  propertyTitleText: {
    fontFamily: "P700",
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  propertyTitlePlaceholder: {
    color: Palette.primary.darkGreen,
    fontFamily: "P600",
  },
  propertyLocationText: {
    fontFamily: "P400",
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 1,
  },
  activeBoostPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 4,
  },
  activeBoostPillText: {
    fontFamily: "P700",
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  sectionHeader: {
    fontFamily: "P700",
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  actionBtnContainer: {
    marginTop: SpacingScale.sm,
    marginBottom: SpacingScale.xl,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    alignItems: "center",
    justifyContent: "center",
    padding: SpacingScale.lg,
  },
  pickerModalContent: {
    width: "100%",
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    gap: SpacingScale.sm,
  },
  pickerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.border,
  },
  pickerTitle: {
    fontFamily: "P700",
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  closePickerBtn: {
    padding: 4,
  },
  pickerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
  },
  pickerItemSelected: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 10,
  },
  pickerItemTitle: {
    fontFamily: "P600",
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  pickerItemTitleSelected: {
    color: Palette.primary.darkGreen,
  },
  pickerItemSub: {
    fontFamily: "P400",
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  primeCard: {
    backgroundColor: "#FFFBEB",
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1.5,
    borderColor: "#FDE68A",
    gap: 8,
  },
  primeHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  primeBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  primeBadgeText: {
    fontFamily: "P700",
    fontSize: 10,
    color: "#B45309",
    letterSpacing: 0.5,
  },
  primeFreeTag: {
    fontFamily: "P700",
    fontSize: 12,
    color: "#B45309",
  },
  primeTitle: {
    fontFamily: "P700",
    fontSize: 16,
    color: "#78350F",
  },
  primeDescription: {
    fontFamily: "P400",
    fontSize: 12,
    lineHeight: 17,
    color: "#92400E",
  },
  primeBoostBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#D97706",
    borderRadius: 12,
    paddingVertical: 12,
    marginTop: 4,
  },
  primeBoostBtnDisabled: {
    opacity: 0.6,
  },
  primeBoostBtnText: {
    fontFamily: "P700",
    fontSize: 14,
    color: Palette.neutrals.white,
  },
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SpacingScale.lg,
    gap: 8,
  },
  loadingText: {
    fontFamily: "P500",
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  emptyPackagesContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SpacingScale.xl,
    paddingHorizontal: SpacingScale.md,
    gap: 8,
  },
  emptyPackagesText: {
    fontFamily: "P400",
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: "center",
  },
  emptyPickerContainer: {
    paddingVertical: SpacingScale.xl,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  emptyPickerText: {
    fontFamily: "P500",
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: "center",
  },
});

