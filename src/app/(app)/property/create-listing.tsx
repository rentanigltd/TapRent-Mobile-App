import { BatchInspectionSlotModal } from "@/components/landlord/BatchInspectionSlotModal";
import { PropertyImagesPicker } from "@/components/listing/property-images-picker";
import { StepHeader } from "@/components/listing/step-header";
import { StepOneLocationForm } from "@/components/listing/step-one-location-form";
import { StepThreePreviewForm } from "@/components/listing/step-three-preview";
import { StepTwoFeaturesForm } from "@/components/listing/step-two-features-form";
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import { useCreateListing } from "@/hooks/useCreateListing";
import Ionicons from "@react-native-vector-icons/ionicons";
import { StatusBar } from "expo-status-bar";
import React from "react";
import {
  ActivityIndicator,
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
  const {
    step,
    setStep,
    canConfigureSlots,
    isLandlord,
    currentUserName,
    currentUserPhone,
    currentUserAvatar,
    uploadedImages,
    // Classification
    listingType,
    setListingType,
    listingStatus,
    setListingStatus,
    category,
    setCategory,
    subtype,
    setSubtype,
    // Location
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
    propertyDescription,
    setPropertyDescription,
    location,
    // Residential & Specs
    hasModernFacilities,
    setHasModernFacilities,
    isStoreyBuilding,
    setIsStoreyBuilding,
    stories,
    setStories,
    bedrooms,
    setBedrooms,
    bathrooms,
    setBathrooms,
    toilets,
    setToilets,
    availableUnits,
    setAvailableUnits,
    isFurnished,
    setIsFurnished,
    hasParking,
    setHasParking,
    parkingSpaces,
    setParkingSpaces,
    isFenced,
    setIsFenced,
    hasSecurityGuard,
    setHasSecurityGuard,
    compound,
    setCompound,
    compoundType,
    setCompoundType,
    fencing,
    setFencing,
    hasSwimmingPool,
    setHasSwimmingPool,
    hasBq,
    setHasBq,
    waterSystem,
    setWaterSystem,
    hoursOfLight,
    setHoursOfLight,
    // Land
    landSizeSqm,
    setLandSizeSqm,
    plotsCount,
    setPlotsCount,
    topography,
    setTopography,
    titleType,
    setTitleType,
    zoning,
    setZoning,
    estateName,
    setEstateName,
    isCornerPiece,
    setIsCornerPiece,
    roadAccess,
    setRoadAccess,
    // Commercial
    commercialType,
    setCommercialType,
    floorAreaSqm,
    setFloorAreaSqm,
    layoutType,
    setLayoutType,
    hasMainRoadFrontage,
    setHasMainRoadFrontage,
    footTrafficLevel,
    setFootTrafficLevel,
    pricingModel,
    setPricingModel,
    // Office
    officeType,
    setOfficeType,
    workstationCapacity,
    setWorkstationCapacity,
    meetingRooms,
    setMeetingRooms,
    internetInfra,
    setInternetInfra,
    hasElevator,
    setHasElevator,
    // Warehouse
    warehouseType,
    setWarehouseType,
    totalCoveredAreaSqm,
    setTotalCoveredAreaSqm,
    clearCeilingHeight,
    setClearCeilingHeight,
    loadingDocksCount,
    setLoadingDocksCount,
    hasThreePhasePower,
    setHasThreePhasePower,
    trailerParkingSpaces,
    setTrailerParkingSpaces,
    roadAccessType,
    setRoadAccessType,
    // Financials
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
    handleAddImage,
    handleAddCroppedImage,
    handleReplaceImageWithCrop,
    handleRemoveImage,
    handleNextStep,
    handlePostListing,
    isEditMode,
    isLoadingProperty,
    isPropertyError,
    refetchProperty,
    existingProperty,
    draftSlots,
    persistedSlots,
    availableSlotsCount,
    isLoadingSlots,
    isSlotsError,
    refetchSlots,
    slotModalVisible,
    editingDraftSlot,
    isDeletingSlotId,
    isSavingLiveSlots,
    handleOpenAddSlotModal,
    handleOpenEditDraftSlot,
    handleCloseSlotModal,
    handleSaveSlotConfig,
    handleRemoveDraftSlot,
    handleDeletePersistedSlot,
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
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() =>
            step === 3 ? setStep(2) : step === 2 ? setStep(1) : router.back()
          }
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel={step > 1 ? "Previous step" : "Go back"}
        >
          <Ionicons
            name="arrow-back"
            size={22}
            color={Palette.neutrals.ink}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {isEditMode
            ? step === 3
              ? "Preview Changes"
              : "Edit Listing"
            : step === 3
            ? "Preview Listing"
            : "New Listing"}
        </Text>
        {canConfigureSlots ? (
          <TouchableOpacity
            onPress={step < 3 ? handleNextStep : handlePostListing}
            style={styles.iconBtn}
            activeOpacity={0.7}
            disabled={isPostingApi}
            accessibilityRole="button"
            accessibilityLabel={
              step < 3
                ? "Next step"
                : isEditMode
                ? "Save listing changes"
                : "Publish listing"
            }
          >
            <Ionicons
              name={step < 3 ? "arrow-forward" : "checkmark-sharp"}
              size={22}
              color={Palette.primary.darkGreen}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.iconBtn} />
        )}
      </View>

      {!canConfigureSlots ? (
        <View style={styles.statusStateContainer}>
          <View style={styles.statusStateCard}>
            <View style={styles.statusIconWrap}>
              <Ionicons name="lock-closed-outline" size={32} color={Palette.primary.darkGreen} />
            </View>
            <Text style={styles.statusStateTitle}>Access Restricted</Text>
            <Text style={styles.statusStateText}>
              Only Landlord or Agent accounts can create property listings or configure inspection slots.
            </Text>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={() => router.back()}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Text style={styles.retryBtnText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : isEditMode && isLoadingProperty && !existingProperty ? (
        <View style={styles.statusStateContainer}>
          <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
          <Text style={styles.statusStateText}>Loading property details for editing...</Text>
        </View>
      ) : isEditMode && isPropertyError && !existingProperty ? (
        <View style={styles.statusStateContainer}>
          <View style={styles.statusStateCard}>
            <View style={[styles.statusIconWrap, styles.statusIconWrapError]}>
              <Ionicons name="alert-circle-outline" size={32} color={Palette.semantic.error} />
            </View>
            <Text style={styles.statusStateTitle}>Unable to Load Property</Text>
            <Text style={styles.statusStateText}>
              Could not retrieve listing details. Please check your network connection.
            </Text>
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={() => refetchProperty?.()}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Retry loading property"
            >
              <Text style={styles.retryBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <>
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
                onAddCroppedImage={handleAddCroppedImage}
                onReplaceImageWithCrop={handleReplaceImageWithCrop}
                onRemoveImage={handleRemoveImage}
              />

              {/* Step 1 Component: Location & Basic Form */}
              <StepOneLocationForm
                listingType={listingType}
                setListingType={setListingType}
                listingStatus={listingStatus}
                setListingStatus={setListingStatus}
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
                propertyDescription={propertyDescription}
                setPropertyDescription={setPropertyDescription}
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
              listingType={listingType}
              listingStatus={listingStatus}
              hasModernFacilities={hasModernFacilities}
              setHasModernFacilities={setHasModernFacilities}
              isStoreyBuilding={isStoreyBuilding}
              setIsStoreyBuilding={setIsStoreyBuilding}
              stories={stories}
              setStories={setStories}
              bedrooms={bedrooms}
              setBedrooms={setBedrooms}
              bathrooms={bathrooms}
              setBathrooms={setBathrooms}
              toilets={toilets}
              setToilets={setToilets}
              availableUnits={availableUnits}
              setAvailableUnits={setAvailableUnits}
              isFurnished={isFurnished}
              setIsFurnished={setIsFurnished}
              hasParking={hasParking}
              setHasParking={setHasParking}
              parkingSpaces={parkingSpaces}
              setParkingSpaces={setParkingSpaces}
              isFenced={isFenced}
              setIsFenced={setIsFenced}
              hasSecurityGuard={hasSecurityGuard}
              setHasSecurityGuard={setHasSecurityGuard}
              compound={compound}
              setCompound={setCompound}
              compoundType={compoundType}
              setCompoundType={setCompoundType}
              fencing={fencing}
              setFencing={setFencing}
              hasSwimmingPool={hasSwimmingPool}
              setHasSwimmingPool={setHasSwimmingPool}
              hasBq={hasBq}
              setHasBq={setHasBq}
              waterSystem={waterSystem}
              setWaterSystem={setWaterSystem}
              hoursOfLight={hoursOfLight}
              setHoursOfLight={setHoursOfLight}
              // Land
              landSizeSqm={landSizeSqm}
              setLandSizeSqm={setLandSizeSqm}
              plotsCount={plotsCount}
              setPlotsCount={setPlotsCount}
              topography={topography}
              setTopography={setTopography}
              titleType={titleType}
              setTitleType={setTitleType}
              zoning={zoning}
              setZoning={setZoning}
              estateName={estateName}
              setEstateName={setEstateName}
              isCornerPiece={isCornerPiece}
              setIsCornerPiece={setIsCornerPiece}
              roadAccess={roadAccess}
              setRoadAccess={setRoadAccess}
              // Commercial
              commercialType={commercialType}
              setCommercialType={setCommercialType}
              floorAreaSqm={floorAreaSqm}
              setFloorAreaSqm={setFloorAreaSqm}
              layoutType={layoutType}
              setLayoutType={setLayoutType}
              hasMainRoadFrontage={hasMainRoadFrontage}
              setHasMainRoadFrontage={setHasMainRoadFrontage}
              footTrafficLevel={footTrafficLevel}
              setFootTrafficLevel={setFootTrafficLevel}
              pricingModel={pricingModel}
              setPricingModel={setPricingModel}
              // Office
              officeType={officeType}
              setOfficeType={setOfficeType}
              workstationCapacity={workstationCapacity}
              setWorkstationCapacity={setWorkstationCapacity}
              meetingRooms={meetingRooms}
              setMeetingRooms={setMeetingRooms}
              internetInfra={internetInfra}
              setInternetInfra={setInternetInfra}
              hasElevator={hasElevator}
              setHasElevator={setHasElevator}
              // Warehouse
              warehouseType={warehouseType}
              setWarehouseType={setWarehouseType}
              totalCoveredAreaSqm={totalCoveredAreaSqm}
              setTotalCoveredAreaSqm={setTotalCoveredAreaSqm}
              clearCeilingHeight={clearCeilingHeight}
              setClearCeilingHeight={setClearCeilingHeight}
              loadingDocksCount={loadingDocksCount}
              setLoadingDocksCount={setLoadingDocksCount}
              hasThreePhasePower={hasThreePhasePower}
              setHasThreePhasePower={setHasThreePhasePower}
              trailerParkingSpaces={trailerParkingSpaces}
              setTrailerParkingSpaces={setTrailerParkingSpaces}
              roadAccessType={roadAccessType}
              setRoadAccessType={setRoadAccessType}
              // Financials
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
              slotConfigured={draftSlots.length > 0 || persistedSlots.length > 0}
              onConfigureSlots={handleOpenAddSlotModal}
              isEditMode={isEditMode}
              draftSlots={draftSlots}
              persistedSlots={persistedSlots}
              availableSlotsCount={availableSlotsCount}
              isLoadingSlots={isLoadingSlots}
              isSlotsError={isSlotsError}
              isDeletingSlotId={isDeletingSlotId}
              onRetryLoadSlots={refetchSlots}
              onEditDraftSlot={handleOpenEditDraftSlot}
              onRemoveDraftSlot={handleRemoveDraftSlot}
              onDeletePersistedSlot={handleDeletePersistedSlot}
              onBackStep={() => setStep(1)}
              onPreviewPress={() => setStep(3)}
              onPostListing={handleNextStep}
              isPostingApi={isPostingApi}
            />
          ) : (
            /* Step 3 Component: Full Page Pre-Publish Preview */
            <StepThreePreviewForm
              isLandlord={isLandlord}
              listingType={listingType}
              listingStatus={listingStatus}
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
              propertyDescription={propertyDescription}
              hasModernFacilities={hasModernFacilities}
              isStoreyBuilding={isStoreyBuilding}
              stories={stories}
              bedrooms={bedrooms}
              bathrooms={bathrooms}
              isFurnished={isFurnished}
              hasParking={hasParking}
              isFenced={isFenced}
              hasSecurityGuard={hasSecurityGuard}
              compound={compound}
              waterSystem={waterSystem}
              hoursOfLight={hoursOfLight}
              hasSwimmingPool={hasSwimmingPool}
              hasBq={hasBq}
              // Land
              landSizeSqm={landSizeSqm}
              plotsCount={plotsCount}
              titleType={titleType}
              topography={topography}
              zoning={zoning}
              estateName={estateName}
              isCornerPiece={isCornerPiece}
              roadAccess={roadAccess}
              // Commercial
              floorAreaSqm={floorAreaSqm}
              layoutType={layoutType}
              hasMainRoadFrontage={hasMainRoadFrontage}
              footTrafficLevel={footTrafficLevel}
              pricingModel={pricingModel}
              // Office
              workstationCapacity={workstationCapacity}
              meetingRooms={meetingRooms}
              internetInfra={internetInfra}
              hasElevator={hasElevator}
              // Warehouse
              totalCoveredAreaSqm={totalCoveredAreaSqm}
              clearCeilingHeight={clearCeilingHeight}
              loadingDocksCount={loadingDocksCount}
              hasThreePhasePower={hasThreePhasePower}
              trailerParkingSpaces={trailerParkingSpaces}
              roadAccessType={roadAccessType}
              // Financials
              rent={rent}
              agencyFee={agencyFee}
              agentFee={agentFee}
              cautionFee={cautionFee}
              legalFee={legalFee}
              agreementFee={agreementFee}
              utilityCost={utilityCost}
              serviceCharge={serviceCharge}
              inspectionFee={inspectionFee}
              draftSlots={draftSlots}
              persistedSlots={persistedSlots}
              onEditStep={(targetStep) => setStep(targetStep)}
              onPostListing={handlePostListing}
              isPostingApi={isPostingApi}
              isEditMode={isEditMode}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      <BatchInspectionSlotModal
        visible={slotModalVisible}
        propertyTitle={category ? `${category} Listing` : "New Listing"}
        initialMode={editingDraftSlot?.mode || "batch"}
        initialConfig={editingDraftSlot}
        onClose={handleCloseSlotModal}
        onSaveDraft={handleSaveSlotConfig}
      />
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Radii.pill,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: "center",
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  statusStateContainer: {
    flex: 1,
    backgroundColor: Surface.canvas,
    alignItems: "center",
    justifyContent: "center",
    padding: SpacingScale.xl,
    gap: SpacingScale.md,
  },
  statusStateCard: {
    width: "100%",
    maxWidth: 340,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.lg,
    alignItems: "center",
    gap: SpacingScale.sm,
  },
  statusIconWrap: {
    width: 56,
    height: 56,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SpacingScale.xs,
  },
  statusIconWrapError: {
    backgroundColor: Surface.subtle,
  },
  statusStateTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    textAlign: "center",
  },
  statusStateText: {
    ...Typography.bodyM,
    color: Palette.neutrals.charcoal,
    textAlign: "center",
    maxWidth: 280,
  },
  retryBtn: {
    marginTop: SpacingScale.sm,
    minHeight: TouchTarget.min,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.sm,
    borderRadius: Radii.md,
    alignItems: "center",
    justifyContent: "center",
  },
  retryBtnText: {
    ...Typography.bodyM,
    color: Palette.neutrals.white,
    fontFamily: "P600",
  },
});
