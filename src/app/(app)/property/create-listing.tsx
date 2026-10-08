import { PropertyImagesPicker } from "@/components/listing/property-images-picker";
import { StepHeader } from "@/components/listing/step-header";
import { StepOneLocationForm } from "@/components/listing/step-one-location-form";
import { StepThreePreviewForm } from "@/components/listing/step-three-preview";
import { StepTwoFeaturesForm } from "@/components/listing/step-two-features-form";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { useCreateListing } from "@/hooks/useCreateListing";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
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
    currentUserName,
    currentUserPhone,
    currentUserAvatar,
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
          onPress={() =>
            step === 3 ? setStep(2) : step === 2 ? setStep(1) : router.back()
          }
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {step === 3 ? "Preview Listing" : "New Listing"}
        </Text>
        <TouchableOpacity
          onPress={step < 3 ? handleNextStep : handlePostListing}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name={step < 3 ? "arrow-forward" : "checkmark-sharp"}
            size={22}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
      </View>

      {/* 3-Step Progress Indicator Component */}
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
          ) : step === 2 ? (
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
              onPreviewPress={() => setStep(3)}
              onPostListing={handleNextStep}
              isPostingApi={isPostingApi}
            />
          ) : (
            /* Step 3 Component: Full Page Pre-Publish Preview */
            <StepThreePreviewForm
              isLandlord={isLandlord}
              currentUserName={currentUserName}
              currentUserPhone={currentUserPhone}
              currentUserAvatar={currentUserAvatar}
              uploadedImages={uploadedImages}
              category={category}
              stateName={stateName}
              lga={lga}
              city={city}
              area={area}
              street={street}
              houseNumber={houseNumber}
              nearestBusStop={nearestBusStop}
              hasModernFacilities={hasModernFacilities}
              isStoreyBuilding={isStoreyBuilding}
              bedrooms={bedrooms}
              bathrooms={bathrooms}
              isFurnished={isFurnished}
              hasParking={hasParking}
              isFenced={isFenced}
              hasSecurityGuard={hasSecurityGuard}
              compound={compound}
              waterSystem={waterSystem}
              hoursOfLight={hoursOfLight}
              rent={rent}
              agencyFee={agencyFee}
              agentFee={agentFee}
              cautionFee={cautionFee}
              legalFee={legalFee}
              agreementFee={agreementFee}
              utilityCost={utilityCost}
              serviceCharge={serviceCharge}
              inspectionFee={inspectionFee}
              onEditStep={(targetStep) => setStep(targetStep)}
              onPostListing={handlePostListing}
              isPostingApi={isPostingApi}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>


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
});

