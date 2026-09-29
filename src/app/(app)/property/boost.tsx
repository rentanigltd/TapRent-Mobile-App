import { PaystackCheckoutModal } from "@/components/billing/PaystackCheckoutModal";
import { BoostPackageCard } from "@/components/property/boost/BoostPackageCard";
import { AppButton } from "@/components/ui/app-button";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { useBoostListing } from "@/hooks/useBoostListing";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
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
    selectedPackage,
    setSelectedPackage,
    activePkg,
    selectedProperty,
    selectedPropertyId,
    setSelectedPropertyId,
    myProperties,
    boostStatus,
    isInitiatingCheckout,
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
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Boost Property Listing</Text>
        <TouchableOpacity
          onPress={() =>
            modal.info({
              title: "Boost Property Listing",
              message:
                "Boosted listings receive top search placement and up to 10x more tenant inquiries via Paystack-secured promotion.",
            })
          }
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name="sparkles-outline"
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
            style={styles.propertySelectorBox}
            activeOpacity={0.8}
            onPress={() => {
              if (myProperties.length > 1) {
                setIsPropertyPickerOpen(true);
              }
            }}
          >
            <View style={styles.propertyIconCircle}>
              <Ionicons
                name="business"
                size={20}
                color={Palette.primary.darkGreen}
              />
            </View>
            <View style={styles.propertyDetailsColumn}>
              <Text style={styles.propertyTitleText} numberOfLines={1}>
                {selectedProperty?.title || "No listing selected"}
              </Text>
              <Text style={styles.propertyLocationText} numberOfLines={1}>
                {selectedProperty?.location || "Choose from your properties"}
              </Text>
            </View>
            {myProperties.length > 1 ? (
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

        {/* Package Selector */}
        <Text style={styles.sectionHeader}>Choose a Boost Package</Text>

        {boostPackages.map((pkg) => (
          <BoostPackageCard
            key={pkg.id}
            pkg={pkg}
            isSelected={selectedPackage === pkg.id}
            onSelect={setSelectedPackage}
          />
        ))}

        {/* Action Button */}
        <View style={styles.actionBtnContainer}>
          <AppButton
            title={`Activate Boost (${activePkg?.price})`}
            onPress={handleApplyBoost}
            loading={isInitiatingCheckout}
          />
        </View>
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
              {myProperties.map((p) => {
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
              })}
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
  propertyIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  propertyDetailsColumn: {
    flex: 1,
  },
  propertyTitleText: {
    fontFamily: "P700",
    fontSize: 14,
    color: Palette.neutrals.ink,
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
});
