import { PropertyImagesPicker } from "@/components/listing/property-images-picker";
import { StepHeader } from "@/components/listing/step-header";
import { StepOneLocationForm } from "@/components/listing/step-one-location-form";
import { StepTwoFeaturesForm } from "@/components/listing/step-two-features-form";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { useCreateListing } from "@/hooks/useCreateListing";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CreateListingScreen() {
  const [slotModalVisible, setSlotModalVisible] = useState(false);
  const [slotConfigured, setSlotConfigured] = useState(false);

  const {
    step,
    setStep,
    isLandlord,
    uploadedImages,
    category,
    setCategory,
    city,
    setCity,
    area,
    setArea,
    street,
    setStreet,
    nearestBusStop,
    setNearestBusStop,
    houseNumber,
    setHouseNumber,
    hasModernFacilities,
    setHasModernFacilities,
    isStoreyBuilding,
    setIsStoreyBuilding,
    bedrooms,
    setBedrooms,
    bathrooms,
    setBathrooms,
    isFurnished,
    setIsFurnished,
    hasParking,
    setHasParking,
    isFenced,
    setIsFenced,
    hasSecurityGuard,
    setHasSecurityGuard,
    isPreviewOpen,
    setIsPreviewOpen,
    compound,
    setCompound,
    waterSystem,
    setWaterSystem,
    hoursOfLight,
    setHoursOfLight,
    rent,
    setRent,
    agencyFee,
    setAgencyFee,
    agentFee,
    setAgentFee,
    cautionFee,
    setCautionFee,
    legalFee,
    setLegalFee,
    agreementFee,
    setAgreementFee,
    utilityCost,
    setUtilityCost,
    serviceCharge,
    setServiceCharge,
    inspectionFee,
    setInspectionFee,
    isUploadingImage,
    uploadProgress,
    isPostingApi,
    location,
    handleAddImage,
    handleRemoveImage,
    handleNextStep,
    handlePostListing,
    router,
  } = useCreateListing();

  const {
    stateName,
    statesList,
    isLoadingStates,
    handleStateSelect,
    lga,
    lgasList,
    isLoadingLgas,
    setLga,
  } = location;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => (step === 2 ? setStep(1) : router.back())}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Listing</Text>
        <TouchableOpacity
          onPress={step === 1 ? handleNextStep : handlePostListing}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name={step === 1 ? "arrow-forward" : "checkmark-sharp"}
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
      </View>

      {/* 2-Step Progress Indicator Component */}
      <StepHeader step={step} setStep={setStep} onNextStep={handleNextStep} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {step === 1 ? (
            <>
              {/* Step 1 Component: Property Images Picker */}
              <PropertyImagesPicker
                uploadedImages={uploadedImages}
                isUploadingImage={isUploadingImage}
                uploadProgress={uploadProgress}
                onAddImage={handleAddImage}
                onRemoveImage={handleRemoveImage}
              />

              {/* Step 1 Component: Location & Basic Form */}
              <StepOneLocationForm
                category={category}
                setCategory={setCategory}
                city={city}
                setCity={setCity}
                area={area}
                setArea={setArea}
                street={street}
                setStreet={setStreet}
                nearestBusStop={nearestBusStop}
                setNearestBusStop={setNearestBusStop}
                houseNumber={houseNumber}
                setHouseNumber={setHouseNumber}
                stateName={stateName}
                statesList={statesList}
                isLoadingStates={isLoadingStates}
                handleStateSelect={handleStateSelect}
                lga={lga}
                lgasList={lgasList}
                isLoadingLgas={isLoadingLgas}
                setLga={setLga}
                onNextStep={handleNextStep}
              />
            </>
          ) : (
            /* Step 2 Component: Features, Pricing & Fee Breakdown Form */
            <StepTwoFeaturesForm
              isLandlord={isLandlord}
              hasModernFacilities={hasModernFacilities}
              setHasModernFacilities={setHasModernFacilities}
              isStoreyBuilding={isStoreyBuilding}
              setIsStoreyBuilding={setIsStoreyBuilding}
              bedrooms={bedrooms}
              setBedrooms={setBedrooms}
              bathrooms={bathrooms}
              setBathrooms={setBathrooms}
              isFurnished={isFurnished}
              setIsFurnished={setIsFurnished}
              hasParking={hasParking}
              setHasParking={setHasParking}
              isFenced={isFenced}
              setIsFenced={setIsFenced}
              hasSecurityGuard={hasSecurityGuard}
              setHasSecurityGuard={setHasSecurityGuard}
              compound={compound}
              setCompound={setCompound}
              waterSystem={waterSystem}
              setWaterSystem={setWaterSystem}
              hoursOfLight={hoursOfLight}
              setHoursOfLight={setHoursOfLight}
              rent={rent}
              setRent={setRent}
              agencyFee={agencyFee}
              setAgencyFee={setAgencyFee}
              agentFee={agentFee}
              setAgentFee={setAgentFee}
              cautionFee={cautionFee}
              setCautionFee={setCautionFee}
              legalFee={legalFee}
              setLegalFee={setLegalFee}
              agreementFee={agreementFee}
              setAgreementFee={setAgreementFee}
              utilityCost={utilityCost}
              setUtilityCost={setUtilityCost}
              serviceCharge={serviceCharge}
              setServiceCharge={setServiceCharge}
              inspectionFee={inspectionFee}
              setInspectionFee={setInspectionFee}
              slotConfigured={slotConfigured}
              onConfigureSlots={() => setSlotModalVisible(true)}
              onBackStep={() => setStep(1)}
              onPreviewPress={() => setIsPreviewOpen(true)}
              onPostListing={handlePostListing}
              isPostingApi={isPostingApi}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Pre-Publish Preview Modal (Document Item 5.6) */}
      <Modal
        visible={isPreviewOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setIsPreviewOpen(false)}
      >
        <View style={styles.previewOverlay}>
          <View style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Ionicons name="eye" size={20} color={Palette.primary.darkGreen} />
                <Text style={styles.previewTitle}>Pre-Publish Preview</Text>
              </View>
              <TouchableOpacity onPress={() => setIsPreviewOpen(false)}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {uploadedImages.length > 0 ? (
                <View style={styles.previewImageContainer}>
                  <Image source={{ uri: uploadedImages[0] }} style={styles.previewImage} />
                  <View style={styles.previewImageBadge}>
                    <Text style={styles.previewImageBadgeText}>
                      1 of {uploadedImages.length} Photos
                    </Text>
                  </View>
                </View>
              ) : null}

              <Text style={styles.previewPropertyTitle}>
                {category || "Property"} at {area || "Location"}, {city || location.stateName}
              </Text>
              <Text style={styles.previewPropertyPrice}>{rent || "₦0"}</Text>

              <View style={styles.specsGrid}>
                <View style={styles.specItem}>
                  <Text style={styles.specLabel}>Bedrooms:</Text>
                  <Text style={styles.specVal}>{bedrooms} Beds</Text>
                </View>
                <View style={styles.specItem}>
                  <Text style={styles.specLabel}>Bathrooms:</Text>
                  <Text style={styles.specVal}>{bathrooms} Baths</Text>
                </View>
                <View style={styles.specItem}>
                  <Text style={styles.specLabel}>Furnishing:</Text>
                  <Text style={styles.specVal}>{isFurnished ? "Furnished" : "Unfurnished"}</Text>
                </View>
                <View style={styles.specItem}>
                  <Text style={styles.specLabel}>Parking:</Text>
                  <Text style={styles.specVal}>{hasParking ? "Dedicated Parking" : "No Parking"}</Text>
                </View>
                <View style={styles.specItem}>
                  <Text style={styles.specLabel}>Compound:</Text>
                  <Text style={styles.specVal}>{isFenced ? "Fenced & Gated" : "Unfenced"}</Text>
                </View>
                <View style={styles.specItem}>
                  <Text style={styles.specLabel}>Security:</Text>
                  <Text style={styles.specVal}>{hasSecurityGuard ? "Guard On-Site" : "No Guard"}</Text>
                </View>
                <View style={styles.specItem}>
                  <Text style={styles.specLabel}>Power Backup:</Text>
                  <Text style={styles.specVal}>{hoursOfLight || "20+ Hours"}</Text>
                </View>
                <View style={styles.specItem}>
                  <Text style={styles.specLabel}>Water Source:</Text>
                  <Text style={styles.specVal}>{waterSystem || "Running Water"}</Text>
                </View>
              </View>

              <View style={styles.previewActionsRow}>
                <TouchableOpacity
                  style={styles.previewBackBtn}
                  onPress={() => setIsPreviewOpen(false)}
                >
                  <Text style={styles.previewBackBtnText}>Edit Details</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.previewConfirmBtn}
                  onPress={() => {
                    setIsPreviewOpen(false);
                    handlePostListing();
                  }}
                >
                  <Text style={styles.previewConfirmBtnText}>Confirm & Post Listing</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Batch Inspection Slot Modal */}
      {/* <BatchInspectionSlotModal
        visible={slotModalVisible}
        onClose={() => setSlotModalVisible(false)}
        propertyId="new-listing-temp"
        propertyTitle={`${category} at ${area}`}
        onSuccess={() => setSlotConfigured(true)}
      /> */}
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
    flexGrow: 1,
    backgroundColor: "#F7F9F7",
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  previewOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  previewCard: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SpacingScale.lg,
    maxHeight: "90%",
  },
  previewHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SpacingScale.md,
  },
  previewTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  previewImageContainer: {
    position: "relative",
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 12,
  },
  previewImage: {
    width: "100%",
    height: 180,
    backgroundColor: "#E5E7EB",
  },
  previewImageBadge: {
    position: "absolute",
    bottom: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  previewImageBadgeText: {
    fontSize: 11,
    fontFamily: "P600",
    color: "#FFFFFF",
  },
  previewPropertyTitle: {
    fontSize: 16,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  previewPropertyPrice: {
    fontSize: 18,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    marginBottom: 14,
  },
  specsGrid: {
    backgroundColor: "#F9FAFB",
    borderRadius: 14,
    padding: SpacingScale.md,
    gap: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: SpacingScale.md,
  },
  specItem: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  specLabel: {
    fontSize: 13,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
  },
  specVal: {
    fontSize: 13,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  previewActionsRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 8,
    marginBottom: 16,
  },
  previewBackBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  previewBackBtnText: {
    fontSize: 14,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  previewConfirmBtn: {
    flex: 2,
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  previewConfirmBtnText: {
    fontSize: 14,
    fontFamily: "P700",
    color: "#FFFFFF",
  },
});
