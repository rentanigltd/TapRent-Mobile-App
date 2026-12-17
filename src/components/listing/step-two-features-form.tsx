import { InspectionPayoutNoticeCard } from "@/components/billing/InspectionPayoutNoticeCard";
import { ConfigureSlotsCard } from "@/components/listing/ConfigureSlotsCard";
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import { useGetEntitlementsQuery } from "@/services/billingApi";
import { InspectionSlot } from "@/types/inspection";
import { ListingStatus, ListingType } from "@/types/property";
import { extractInspectionFeeRules } from "@/utils/billingHelpers";
import { DraftInspectionSlotConfig } from "@/utils/listingSlots";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useMemo } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface StepTwoFeaturesFormProps {
  isLandlord: boolean;
  listingType?: ListingType;
  listingStatus?: ListingStatus;
  // Residential & Apartment
  hasModernFacilities: boolean;
  setHasModernFacilities: (val: boolean) => void;
  isStoreyBuilding: boolean;
  setIsStoreyBuilding: (val: boolean) => void;
  stories?: string;
  setStories?: (val: string) => void;
  bedrooms?: string;
  setBedrooms?: (val: string) => void;
  bathrooms?: string;
  setBathrooms?: (val: string) => void;
  toilets?: string;
  setToilets?: (val: string) => void;
  availableUnits?: string;
  setAvailableUnits?: (val: string) => void;
  isFurnished?: boolean;
  setIsFurnished?: (val: boolean) => void;
  hasParking?: boolean;
  setHasParking?: (val: boolean) => void;
  parkingSpaces?: string;
  setParkingSpaces?: (val: string) => void;
  isFenced?: boolean;
  setIsFenced?: (val: boolean) => void;
  hasSecurityGuard?: boolean;
  setHasSecurityGuard?: (val: boolean) => void;
  compound: string;
  setCompound: (val: string) => void;
  compoundType?: string;
  setCompoundType?: (val: string) => void;
  fencing?: string;
  setFencing?: (val: string) => void;
  hasSwimmingPool?: boolean;
  setHasSwimmingPool?: (val: boolean) => void;
  hasBq?: boolean;
  setHasBq?: (val: boolean) => void;
  waterSystem: string;
  setWaterSystem: (val: string) => void;
  hoursOfLight: string;
  setHoursOfLight: (val: string) => void;

  // Land specific
  landSizeSqm?: string;
  setLandSizeSqm?: (val: string) => void;
  plotsCount?: string;
  setPlotsCount?: (val: string) => void;
  topography?: string;
  setTopography?: (val: string) => void;
  titleType?: string;
  setTitleType?: (val: string) => void;
  zoning?: string;
  setZoning?: (val: string) => void;
  estateName?: string;
  setEstateName?: (val: string) => void;
  isCornerPiece?: boolean;
  setIsCornerPiece?: (val: boolean) => void;
  roadAccess?: string;
  setRoadAccess?: (val: string) => void;

  // Commercial specific
  commercialType?: string;
  setCommercialType?: (val: string) => void;
  floorAreaSqm?: string;
  setFloorAreaSqm?: (val: string) => void;
  layoutType?: string;
  setLayoutType?: (val: string) => void;
  hasMainRoadFrontage?: boolean;
  setHasMainRoadFrontage?: (val: boolean) => void;
  footTrafficLevel?: string;
  setFootTrafficLevel?: (val: string) => void;
  pricingModel?: string;
  setPricingModel?: (val: string) => void;

  // Office specific
  officeType?: string;
  setOfficeType?: (val: string) => void;
  workstationCapacity?: string;
  setWorkstationCapacity?: (val: string) => void;
  meetingRooms?: string;
  setMeetingRooms?: (val: string) => void;
  internetInfra?: string;
  setInternetInfra?: (val: string) => void;
  hasElevator?: boolean;
  setHasElevator?: (val: boolean) => void;

  // Warehouse specific
  warehouseType?: string;
  setWarehouseType?: (val: string) => void;
  totalCoveredAreaSqm?: string;
  setTotalCoveredAreaSqm?: (val: string) => void;
  clearCeilingHeight?: string;
  setClearCeilingHeight?: (val: string) => void;
  loadingDocksCount?: string;
  setLoadingDocksCount?: (val: string) => void;
  hasThreePhasePower?: boolean;
  setHasThreePhasePower?: (val: boolean) => void;
  trailerParkingSpaces?: string;
  setTrailerParkingSpaces?: (val: string) => void;
  roadAccessType?: string;
  setRoadAccessType?: (val: string) => void;

  // Financials
  rent: string;
  setRent: (val: string) => void;
  agencyFee?: string;
  setAgencyFee?: (val: string) => void;
  agentFee?: string;
  setAgentFee?: (val: string) => void;
  cautionFee: string;
  setCautionFee: (val: string) => void;
  legalFee?: string;
  setLegalFee?: (val: string) => void;
  agreementFee?: string;
  setAgreementFee?: (val: string) => void;
  utilityCost?: string;
  setUtilityCost?: (val: string) => void;
  serviceCharge: string;
  setServiceCharge: (val: string) => void;
  inspectionFee: string;
  setInspectionFee: (val: string) => void;
  slotConfigured?: boolean;
  onConfigureSlots: () => void;
  isEditMode?: boolean;
  draftSlots?: readonly DraftInspectionSlotConfig[];
  persistedSlots?: readonly InspectionSlot[];
  availableSlotsCount?: number;
  isLoadingSlots?: boolean;
  isSlotsError?: boolean;
  isDeletingSlotId?: string | null;
  onRetryLoadSlots?: () => void;
  onEditDraftSlot?: (slot: DraftInspectionSlotConfig) => void;
  onRemoveDraftSlot?: (tempId: string) => void;
  onDeletePersistedSlot?: (slotId: string) => void;
  onBackStep: () => void;
  onPreviewPress?: () => void;
  onPostListing: () => void;
  isPostingApi: boolean;
}

interface SegmentedControlProps {
  options: { label: string; value: boolean }[];
  value: boolean;
  onChange: (val: boolean) => void;
}

function SegmentedControl({ options, value, onChange }: SegmentedControlProps) {
  return (
    <View style={styles.segmentedContainer}>
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <TouchableOpacity
            key={opt.label}
            style={[styles.segmentedBtn, isActive && styles.segmentedBtnActive]}
            onPress={() => onChange(opt.value)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.segmentedText,
                isActive && styles.segmentedTextActive,
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

interface MultiOptionChipsProps<T extends string> {
  options: { label: string; value: T }[];
  value: T;
  onChange: (val: T) => void;
}

function MultiOptionChips<T extends string>({
  options,
  value,
  onChange,
}: MultiOptionChipsProps<T>) {
  return (
    <View style={styles.chipsWrap}>
      {options.map((opt) => {
        const isActive = value === opt.value;
        return (
          <TouchableOpacity
            key={opt.value}
            style={[styles.chipPill, isActive && styles.chipPillActive]}
            onPress={() => onChange(opt.value)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.chipPillText,
                isActive && styles.chipPillTextActive,
              ]}
            >
              {opt.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export function StepTwoFeaturesForm({
  isLandlord,
  listingType = "apartment",
  listingStatus = "for_rent",
  hasModernFacilities,
  setHasModernFacilities,
  isStoreyBuilding,
  setIsStoreyBuilding,
  stories = "1",
  setStories,
  bedrooms = "2",
  setBedrooms,
  bathrooms = "1",
  setBathrooms,
  toilets = "2",
  setToilets,
  availableUnits = "1",
  setAvailableUnits,
  isFurnished = false,
  setIsFurnished,
  hasParking = true,
  setHasParking,
  parkingSpaces = "2",
  setParkingSpaces,
  isFenced = true,
  setIsFenced,
  hasSecurityGuard = false,
  setHasSecurityGuard,
  compound,
  setCompound,
  compoundType = "stamped_concrete",
  setCompoundType,
  fencing = "wall_fencing",
  setFencing,
  hasSwimmingPool = false,
  setHasSwimmingPool,
  hasBq = false,
  setHasBq,
  waterSystem,
  setWaterSystem,
  hoursOfLight,
  setHoursOfLight,

  // Land
  landSizeSqm = "600",
  setLandSizeSqm,
  plotsCount = "1",
  setPlotsCount,
  topography = "dry_land",
  setTopography,
  titleType = "c_of_o",
  setTitleType,
  zoning = "residential",
  setZoning,
  estateName = "",
  setEstateName,
  isCornerPiece = false,
  setIsCornerPiece,
  roadAccess = "tarred_road",
  setRoadAccess,

  // Commercial
  floorAreaSqm = "100",
  setFloorAreaSqm,
  layoutType = "open_plan",
  setLayoutType,
  hasMainRoadFrontage = true,
  setHasMainRoadFrontage,
  footTrafficLevel = "high_density",
  setFootTrafficLevel,
  pricingModel = "per_annum",
  setPricingModel,

  // Office
  workstationCapacity = "12",
  setWorkstationCapacity,
  meetingRooms = "1",
  setMeetingRooms,
  internetInfra = "fiber_optic_ready",
  setInternetInfra,
  hasElevator = false,
  setHasElevator,

  // Warehouse
  totalCoveredAreaSqm = "500",
  setTotalCoveredAreaSqm,
  clearCeilingHeight = "8",
  setClearCeilingHeight,
  loadingDocksCount = "2",
  setLoadingDocksCount,
  hasThreePhasePower = true,
  setHasThreePhasePower,
  trailerParkingSpaces = "4",
  setTrailerParkingSpaces,
  roadAccessType = "paved_tarred_industrial_road",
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
  onConfigureSlots,
  isEditMode = false,
  draftSlots = [],
  persistedSlots = [],
  availableSlotsCount,
  isLoadingSlots = false,
  isSlotsError = false,
  isDeletingSlotId = null,
  onRetryLoadSlots,
  onEditDraftSlot,
  onRemoveDraftSlot,
  onDeletePersistedSlot,
  onBackStep,
  onPreviewPress,
  onPostListing,
  isPostingApi,
}: StepTwoFeaturesFormProps) {
  const effectiveAgencyFee = agencyFee !== undefined ? agencyFee : agentFee ?? "";
  const effectiveSetAgencyFee = setAgencyFee || setAgentFee || (() => {});
  const effectiveLegalFee = legalFee !== undefined ? legalFee : agreementFee ?? "";
  const effectiveSetLegalFee = setLegalFee || setAgreementFee || (() => {});
  const effectiveUtilityCost = utilityCost ?? "";
  const effectiveSetUtilityCost = setUtilityCost || (() => {});

  const { data: billingEntitlements = [] } = useGetEntitlementsQuery();
  const inspectionFeeRules = useMemo(
    () => extractInspectionFeeRules(billingEntitlements),
    [billingEntitlements]
  );
  const parsedInspectionFee = useMemo(() => {
    const cleaned = String(inspectionFee || "").replace(/[^0-9.]/g, "");
    const num = parseFloat(cleaned);
    return Number.isFinite(num) && num > 0 ? num : 0;
  }, [inspectionFee]);

  const isSale = listingStatus === "for_sale";
  const priceHeroLabel = isSale
    ? "Total Sale Price"
    : pricingModel === "biannual"
    ? "6-Month Rent Price"
    : pricingModel === "quarterly"
    ? "3-Month Rent Price"
    : pricingModel === "monthly"
    ? "Monthly Rental Price"
    : pricingModel === "daily"
    ? "Daily Rate"
    : pricingModel === "per_sqm_per_annum"
    ? "Rate Per Sqm / Annum"
    : "Annual Rent Price";

  return (
    <View style={styles.mainWrapper}>
      {/* ============================================================== */}
      {/* 1. TYPE-SPECIFIC SPECIFICATIONS CARD */}
      {/* ============================================================== */}
      {listingType === "land" ? (
        /* --- LAND SPECIFICATIONS CARD --- */
        <View style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerIconBg}>
              <Ionicons name="map" size={18} color={Palette.primary.darkGreen} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Land Dimensions & Title</Text>
              <Text style={styles.cardSubtitle}>Size, plot count, documentation & zoning</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Land Size (sqm) *</Text>
              <View style={styles.inputIconWrapper}>
                <Ionicons name="crop-outline" size={16} color={Palette.neutrals.ash} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  value={landSizeSqm}
                  onChangeText={setLandSizeSqm}
                  placeholder="e.g. 600"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Plots Count</Text>
              <View style={styles.inputIconWrapper}>
                <Ionicons name="layers-outline" size={16} color={Palette.neutrals.ash} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  value={plotsCount}
                  onChangeText={setPlotsCount}
                  placeholder="e.g. 1"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          {/* Title Document Type */}
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Title Document *</Text>
            <MultiOptionChips
              options={[
                { label: "C of O", value: "c_of_o" },
                { label: "Gov's Consent", value: "governors_consent" },
                { label: "Gazette", value: "gazette" },
                { label: "Excision", value: "excision" },
                { label: "Deed of Assign.", value: "deed_of_assignment" },
              ]}
              value={titleType}
              onChange={(val) => setTitleType?.(val)}
            />
          </View>

          {/* Topography */}
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Topography</Text>
            <MultiOptionChips
              options={[
                { label: "Dry Land", value: "dry_land" },
                { label: "Table Land", value: "table_land" },
                { label: "Mixed", value: "mixed" },
                { label: "Swampy / Wetland", value: "swampy" },
              ]}
              value={topography}
              onChange={(val) => setTopography?.(val)}
            />
          </View>

          {/* Zoning */}
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Land Zoning</Text>
            <MultiOptionChips
              options={[
                { label: "Residential", value: "residential" },
                { label: "Commercial", value: "commercial" },
                { label: "Mixed-Use", value: "mixed_use" },
                { label: "Industrial", value: "industrial" },
                { label: "Agricultural", value: "agricultural" },
              ]}
              value={zoning}
              onChange={(val) => setZoning?.(val)}
            />
          </View>

          {/* Estate Name & Road Access */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Estate Name (if inside)</Text>
              <TextInput
                style={styles.input}
                value={estateName}
                onChangeText={setEstateName}
                placeholder="e.g. Carlton Gate"
                placeholderTextColor={Palette.neutrals.ash}
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Corner Piece Plot?</Text>
              <SegmentedControl
                options={[
                  { label: "Regular", value: false },
                  { label: "Corner", value: true },
                ]}
                value={!!isCornerPiece}
                onChange={(val) => setIsCornerPiece?.(val)}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Fenced Perimeter?</Text>
              <SegmentedControl
                options={[
                  { label: "Unfenced", value: false },
                  { label: "Fenced", value: true },
                ]}
                value={!!isFenced}
                onChange={(val) => setIsFenced?.(val)}
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Road Access</Text>
              <TextInput
                style={styles.input}
                value={roadAccess}
                onChangeText={setRoadAccess}
                placeholder="e.g. Tarred / Interlocked"
                placeholderTextColor={Palette.neutrals.ash}
              />
            </View>
          </View>
        </View>
      ) : listingType === "commercial" ? (
        /* --- COMMERCIAL SPECIFICATIONS CARD --- */
        <View style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerIconBg}>
              <Ionicons name="storefront" size={18} color={Palette.primary.darkGreen} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Commercial Specifications</Text>
              <Text style={styles.cardSubtitle}>Area, layout, frontage & customer access</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Floor Area (sqm) *</Text>
              <View style={styles.inputIconWrapper}>
                <Ionicons name="cube-outline" size={16} color={Palette.neutrals.ash} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  value={floorAreaSqm}
                  onChangeText={setFloorAreaSqm}
                  placeholder="e.g. 120"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Main Road Frontage?</Text>
              <SegmentedControl
                options={[
                  { label: "No", value: false },
                  { label: "Yes", value: true },
                ]}
                value={!!hasMainRoadFrontage}
                onChange={(val) => setHasMainRoadFrontage?.(val)}
              />
            </View>
          </View>

          {/* Layout Type */}
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Space Layout</Text>
            <MultiOptionChips
              options={[
                { label: "Open Plan", value: "open_plan" },
                { label: "Partitioned", value: "partitioned" },
                { label: "Semi-Partitioned", value: "semi_partitioned" },
                { label: "Shell & Core", value: "shell_and_core" },
              ]}
              value={layoutType}
              onChange={(val) => setLayoutType?.(val)}
            />
          </View>

          {/* Foot Traffic Level */}
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Foot Traffic Density</Text>
            <MultiOptionChips
              options={[
                { label: "High Density", value: "high_density" },
                { label: "Moderate", value: "medium" },
                { label: "Quiet / Low", value: "low" },
              ]}
              value={footTrafficLevel}
              onChange={(val) => setFootTrafficLevel?.(val)}
            />
          </View>

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Customer Parking Spaces</Text>
              <TextInput
                style={styles.input}
                value={parkingSpaces}
                onChangeText={setParkingSpaces}
                placeholder="e.g. 6"
                placeholderTextColor={Palette.neutrals.ash}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Elevator Available?</Text>
              <SegmentedControl
                options={[
                  { label: "No", value: false },
                  { label: "Yes", value: true },
                ]}
                value={!!hasElevator}
                onChange={(val) => setHasElevator?.(val)}
              />
            </View>
          </View>
        </View>
      ) : listingType === "office" ? (
        /* --- OFFICE SPECIFICATIONS CARD --- */
        <View style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerIconBg}>
              <Ionicons name="briefcase" size={18} color={Palette.primary.darkGreen} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Office Specifications</Text>
              <Text style={styles.cardSubtitle}>Workstation capacity, meetings & connectivity</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Floor Area (sqm) *</Text>
              <View style={styles.inputIconWrapper}>
                <Ionicons name="cube-outline" size={16} color={Palette.neutrals.ash} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  value={floorAreaSqm}
                  onChangeText={setFloorAreaSqm}
                  placeholder="e.g. 150"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Workstation Capacity</Text>
              <View style={styles.inputIconWrapper}>
                <Ionicons name="people-outline" size={16} color={Palette.neutrals.ash} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  value={workstationCapacity}
                  onChangeText={setWorkstationCapacity}
                  placeholder="e.g. 15"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Meeting Rooms</Text>
              <TextInput
                style={styles.input}
                value={meetingRooms}
                onChangeText={setMeetingRooms}
                placeholder="e.g. 2"
                placeholderTextColor={Palette.neutrals.ash}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Elevator Available?</Text>
              <SegmentedControl
                options={[
                  { label: "No", value: false },
                  { label: "Yes", value: true },
                ]}
                value={!!hasElevator}
                onChange={(val) => setHasElevator?.(val)}
              />
            </View>
          </View>

          {/* Internet Infrastructure */}
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Internet Infrastructure</Text>
            <MultiOptionChips
              options={[
                { label: "Fiber Optic Ready", value: "fiber_optic_ready" },
                { label: "Pre-Wired Cat6", value: "pre_wired_cat6" },
                { label: "Satellite Friendly", value: "satellite_friendly" },
                { label: "None", value: "none" },
              ]}
              value={internetInfra}
              onChange={(val) => setInternetInfra?.(val)}
            />
          </View>
        </View>
      ) : listingType === "warehouse" ? (
        /* --- WAREHOUSE SPECIFICATIONS CARD --- */
        <View style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerIconBg}>
              <Ionicons name="cube" size={18} color={Palette.primary.darkGreen} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Warehouse & Industrial Specs</Text>
              <Text style={styles.cardSubtitle}>Clear height, loading docks & 3-phase power</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Total Covered Area (sqm) *</Text>
              <View style={styles.inputIconWrapper}>
                <Ionicons name="scan-outline" size={16} color={Palette.neutrals.ash} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  value={totalCoveredAreaSqm}
                  onChangeText={setTotalCoveredAreaSqm}
                  placeholder="e.g. 800"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Clear Ceiling Height (m)</Text>
              <View style={styles.inputIconWrapper}>
                <Ionicons name="resize-outline" size={16} color={Palette.neutrals.ash} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  value={clearCeilingHeight}
                  onChangeText={setClearCeilingHeight}
                  placeholder="e.g. 9"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Loading Docks Count</Text>
              <TextInput
                style={styles.input}
                value={loadingDocksCount}
                onChangeText={setLoadingDocksCount}
                placeholder="e.g. 2"
                placeholderTextColor={Palette.neutrals.ash}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Trailer Parking Spaces</Text>
              <TextInput
                style={styles.input}
                value={trailerParkingSpaces}
                onChangeText={setTrailerParkingSpaces}
                placeholder="e.g. 4"
                placeholderTextColor={Palette.neutrals.ash}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>3-Phase Industrial Power?</Text>
              <SegmentedControl
                options={[
                  { label: "No", value: false },
                  { label: "Yes (3-Phase)", value: true },
                ]}
                value={!!hasThreePhasePower}
                onChange={(val) => setHasThreePhasePower?.(val)}
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Heavy Duty Access Road?</Text>
              <SegmentedControl
                options={[
                  { label: "Unpaved", value: false },
                  { label: "Paved Tarred", value: true },
                ]}
                value={roadAccessType.includes("tarred")}
                onChange={(val) =>
                  setRoadAccessType?.(
                    val
                      ? "paved_tarred_industrial_road"
                      : "graded_laterite"
                  )
                }
              />
            </View>
          </View>
        </View>
      ) : (
        /* --- RESIDENTIAL (APARTMENT & HOUSE) SPECIFICATIONS CARD --- */
        <View style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerIconBg}>
              <Ionicons name="home" size={18} color={Palette.primary.darkGreen} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>
                {listingType === "house" ? "House Specifications" : "Apartment Specifications"}
              </Text>
              <Text style={styles.cardSubtitle}>Bedrooms, bathrooms & utilities</Text>
            </View>
          </View>

          {/* Bedrooms Chips */}
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Number of Bedrooms</Text>
            <View style={styles.chipRow}>
              {["1", "2", "3", "4", "5+"].map((num) => {
                const isActive = bedrooms === num;
                return (
                  <TouchableOpacity
                    key={num}
                    style={[styles.bedroomChip, isActive && styles.bedroomChipActive]}
                    onPress={() => setBedrooms?.(num)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.bedroomChipText, isActive && styles.bedroomChipTextActive]}>
                      {num} {num === "1" ? "Bed" : "Beds"}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Apartment Available Units */}
          {listingType === "apartment" && (
            <View style={styles.fieldBlock}>
              <Text style={styles.label}>Number of Available Units</Text>
              <View style={styles.inputIconWrapper}>
                <Ionicons name="layers-outline" size={16} color={Palette.neutrals.ash} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  value={availableUnits}
                  onChangeText={(val) => setAvailableUnits?.(val.replace(/[^0-9]/g, ""))}
                  placeholder="e.g. 4"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
            </View>
          )}

          {/* Bathrooms & Stories / Storey Building */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Bathrooms</Text>
              <View style={styles.inputIconWrapper}>
                <Ionicons name="water-outline" size={16} color={Palette.neutrals.ash} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  value={bathrooms}
                  onChangeText={setBathrooms}
                  placeholder="e.g. 2"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.fieldHalf}>
              <Text style={styles.label}>
                {listingType === "house" ? "Stories (Floors)" : "Storey Building?"}
              </Text>
              {listingType === "house" ? (
                <View style={styles.inputIconWrapper}>
                  <Ionicons name="business-outline" size={16} color={Palette.neutrals.ash} style={styles.inputIcon} />
                  <TextInput
                    style={styles.inputWithIcon}
                    value={stories}
                    onChangeText={setStories}
                    placeholder="e.g. 2"
                    placeholderTextColor={Palette.neutrals.ash}
                    keyboardType="numeric"
                  />
                </View>
              ) : (
                <SegmentedControl
                  options={[
                    { label: "No", value: false },
                    { label: "Yes", value: true },
                  ]}
                  value={isStoreyBuilding}
                  onChange={setIsStoreyBuilding}
                />
              )}
            </View>
          </View>

          {/* Water & Power */}
          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Hours of Light / Day</Text>
              <View style={styles.inputIconWrapper}>
                <Ionicons name="flash-outline" size={16} color={Palette.neutrals.ash} style={styles.inputIcon} />
                <TextInput
                  style={styles.inputWithIcon}
                  value={hoursOfLight}
                  onChangeText={setHoursOfLight}
                  placeholder="e.g. 20 Hours"
                  placeholderTextColor={Palette.neutrals.ash}
                />
              </View>
            </View>

            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Water Supply</Text>
              <TextInput
                style={styles.input}
                value={waterSystem}
                onChangeText={setWaterSystem}
                placeholder="e.g. Borehole Water"
                placeholderTextColor={Palette.neutrals.ash}
              />
            </View>
          </View>
        </View>
      )}

      {/* ============================================================== */}
      {/* 2. AMENITIES & FEATURES CARD (For Houses, Apartments & Commercial) */}
      {/* ============================================================== */}
      {listingType !== "land" && (
        <View style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerIconBg}>
              <Ionicons name="shield-checkmark-outline" size={18} color={Palette.primary.darkGreen} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Amenities & Security Features</Text>
              <Text style={styles.cardSubtitle}>Perimeter fencing, parking & facilities</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Furnishing</Text>
              <SegmentedControl
                options={[
                  { label: "Unfurnished", value: false },
                  { label: "Furnished", value: true },
                ]}
                value={!!isFurnished}
                onChange={(val) => setIsFurnished?.(val)}
              />
            </View>

            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Parking Space</Text>
              <SegmentedControl
                options={[
                  { label: "None", value: false },
                  { label: "Available", value: true },
                ]}
                value={!!hasParking}
                onChange={(val) => setHasParking?.(val)}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Fenced Compound</Text>
              <SegmentedControl
                options={[
                  { label: "Unfenced", value: false },
                  { label: "Fenced", value: true },
                ]}
                value={!!isFenced}
                onChange={(val) => setIsFenced?.(val)}
              />
            </View>

            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Security Guard</Text>
              <SegmentedControl
                options={[
                  { label: "No Guard", value: false },
                  { label: "Guarded", value: true },
                ]}
                value={!!hasSecurityGuard}
                onChange={(val) => setHasSecurityGuard?.(val)}
              />
            </View>
          </View>

          {/* House extra features: Swimming pool & BQ */}
          {listingType === "house" && (
            <View style={styles.row}>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Swimming Pool</Text>
                <SegmentedControl
                  options={[
                    { label: "No", value: false },
                    { label: "Yes", value: true },
                  ]}
                  value={!!hasSwimmingPool}
                  onChange={(val) => setHasSwimmingPool?.(val)}
                />
              </View>

              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Boys&apos; Quarters (BQ)</Text>
                <SegmentedControl
                  options={[
                    { label: "No", value: false },
                    { label: "Yes", value: true },
                  ]}
                  value={!!hasBq}
                  onChange={(val) => setHasBq?.(val)}
                />
              </View>
            </View>
          )}

          <View style={styles.row}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Modern Facilities</Text>
              <SegmentedControl
                options={[
                  { label: "Standard", value: false },
                  { label: "Modern", value: true },
                ]}
                value={hasModernFacilities}
                onChange={setHasModernFacilities}
              />
            </View>

            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Compound Info</Text>
              <TextInput
                style={styles.input}
                value={compound}
                onChangeText={setCompound}
                placeholder="e.g. Gated & Paved"
                placeholderTextColor={Palette.neutrals.ash}
              />
            </View>
          </View>
        </View>
      )}

      {/* ============================================================== */}
      {/* 3. PRICING & FEE BREAKDOWN CARD */}
      {/* ============================================================== */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeader}>
          <View style={styles.headerIconBg}>
            <Ionicons name="wallet" size={18} color={Palette.primary.darkGreen} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Pricing & Fee Breakdown</Text>
            <Text style={styles.cardSubtitle}>
              {isSale
                ? "Specify property price and legal / documentation fees"
                : "Specify rent and applicable fees"}
            </Text>
          </View>
        </View>

        {/* Price Terms / Pricing Model for all non-sale listings */}
        {!isSale && (
          <View style={styles.fieldBlock}>
            <Text style={styles.label}>Price Terms</Text>
            <MultiOptionChips
              options={[
                { label: "Per Year", value: "per_annum" },
                { label: "6 Months", value: "biannual" },
                { label: "3 Months", value: "quarterly" },
                { label: "Monthly", value: "monthly" },
                { label: "Daily", value: "daily" },
                ...(listingType === "commercial" ||
                listingType === "office" ||
                listingType === "warehouse"
                  ? [{ label: "Per Sqm / Annum", value: "per_sqm_per_annum" }]
                  : []),
              ]}
              value={pricingModel}
              onChange={(val) => setPricingModel?.(val)}
            />
          </View>
        )}

        {/* Hero Price Input */}
        <View style={styles.heroRentCard}>
          <Text style={styles.heroRentLabel}>{priceHeroLabel}</Text>
          <View style={styles.heroRentInputRow}>
            <View style={styles.currencyBadge}>
              <Text style={styles.currencyBadgeText}>₦</Text>
            </View>
            <TextInput
              style={styles.heroRentInput}
              value={rent}
              onChangeText={setRent}
              placeholder={isSale ? "e.g. 45,000,000" : "e.g. 1,500,000"}
              placeholderTextColor={Palette.neutrals.ash}
              keyboardType="numeric"
            />
          </View>
        </View>

        <Text style={styles.subHeading}>Additional Fees & Levies</Text>

        <View style={styles.row}>
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>
              {listingType === "land" ? "Survey / Demarcation Fee" : "Caution Fee"}
            </Text>
            <TextInput
              style={styles.input}
              value={cautionFee}
              onChangeText={setCautionFee}
              placeholder={listingType === "land" ? "e.g. ₦150,000" : "e.g. ₦50,000"}
              placeholderTextColor={Palette.neutrals.ash}
            />
          </View>

          <View style={styles.fieldHalf}>
            <Text style={styles.label}>
              Agency Fee {isLandlord ? "(Direct)" : ""}
            </Text>
            {isLandlord ? (
              <View style={[styles.input, styles.disabledInputView]}>
                <Ionicons name="checkmark-circle" size={14} color={Palette.primary.darkGreen} />
                <Text style={styles.disabledInputText}>₦0 (Direct Listing)</Text>
              </View>
            ) : (
              <TextInput
                style={styles.input}
                value={effectiveAgencyFee}
                onChangeText={effectiveSetAgencyFee}
                placeholder="e.g. ₦50,000 or 10%"
                placeholderTextColor={Palette.neutrals.ash}
              />
            )}
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>
              {listingType === "land" ? "Deed / Legal Drafting" : "Legal / Agreement Fee"}
            </Text>
            <TextInput
              style={styles.input}
              value={effectiveLegalFee}
              onChangeText={effectiveSetLegalFee}
              placeholder="e.g. ₦50,000 or 5%"
              placeholderTextColor={Palette.neutrals.ash}
            />
          </View>

          <View style={styles.fieldHalf}>
            <Text style={styles.label}>
              {listingType === "land" ? "Development Levy" : "Service Charge"}
            </Text>
            <TextInput
              style={styles.input}
              value={serviceCharge}
              onChangeText={setServiceCharge}
              placeholder="e.g. ₦20,000"
              placeholderTextColor={Palette.neutrals.ash}
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Utility / Other Cost</Text>
            <TextInput
              style={styles.input}
              value={effectiveUtilityCost}
              onChangeText={effectiveSetUtilityCost}
              placeholder="e.g. ₦15,000"
              placeholderTextColor={Palette.neutrals.ash}
            />
          </View>

          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Inspection Fee</Text>
            <TextInput
              style={styles.input}
              value={inspectionFee}
              onChangeText={setInspectionFee}
              placeholder="e.g. ₦2,000"
              placeholderTextColor={Palette.neutrals.ash}
            />
          </View>
        </View>

        {/* Host Inspection Payout & Platform Fee Disclosure (M-15) */}
        <InspectionPayoutNoticeCard
          grossFee={parsedInspectionFee}
          feeRules={inspectionFeeRules}
        />
      </View>

      {/* ============================================================== */}
      {/* 3B. INSPECTION AVAILABILITY SLOTS (OPTIONAL) */}
      {/* ============================================================== */}
      <ConfigureSlotsCard
        isEditMode={isEditMode}
        draftSlots={draftSlots}
        persistedSlots={persistedSlots}
        availableSlotsCount={availableSlotsCount}
        isLoadingSlots={isLoadingSlots}
        isSlotsError={isSlotsError}
        isDeletingSlotId={isDeletingSlotId}
        onRetryLoadSlots={onRetryLoadSlots}
        onOpenAddSlot={onConfigureSlots}
        onEditDraftSlot={onEditDraftSlot ?? (() => {})}
        onRemoveDraftSlot={onRemoveDraftSlot ?? (() => {})}
        onDeletePersistedSlot={onDeletePersistedSlot}
      />

      {/* ============================================================== */}
      {/* 4. FOOTER ACTION BUTTONS */}
      {/* ============================================================== */}
      <View style={styles.actionBtnRow}>
        <TouchableOpacity
          style={styles.backStepBtn}
          onPress={onBackStep}
          activeOpacity={0.85}
        >
          <Ionicons name="arrow-back" size={18} color={Palette.primary.darkGreen} />
          <Text style={styles.backStepBtnText}>Back</Text>
        </TouchableOpacity>

        {Boolean(onPreviewPress) && (
          <TouchableOpacity
            style={styles.previewBtn}
            onPress={onPreviewPress}
            activeOpacity={0.85}
          >
            <Ionicons name="eye-outline" size={18} color={Palette.primary.darkGreen} />
            <Text style={styles.previewBtnText}>Preview</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.postBtnFlex, isPostingApi && { opacity: 0.75 }]}
          onPress={onPostListing}
          disabled={isPostingApi}
          activeOpacity={0.85}
        >
          {isPostingApi ? (
            <ActivityIndicator color={Palette.neutrals.white} />
          ) : (
            <>
              <Text style={styles.postBtnText}>Proceed to Preview</Text>
              <Ionicons name="arrow-forward" size={18} color={Palette.neutrals.white} />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mainWrapper: {
    gap: SpacingScale.md,
    paddingBottom: SpacingScale.lg,
  },
  sectionCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    paddingBottom: SpacingScale.xs + 2,
    marginBottom: 2,
  },
  headerIconBg: {
    width: 36,
    height: 36,
    borderRadius: Radii.sm,
    backgroundColor: Surface.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  cardSubtitle: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  fieldBlock: {
    gap: 6,
  },
  row: {
    flexDirection: "row",
    gap: SpacingScale.md,
  },
  fieldHalf: {
    flex: 1,
    gap: 5,
  },
  label: {
    ...Typography.labelM,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  subHeading: {
    ...Typography.labelM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    marginTop: 4,
    fontSize: 12,
    letterSpacing: 0.2,
  },
  input: {
    minHeight: 46,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    backgroundColor: Surface.subtle,
    paddingHorizontal: 12,
    fontFamily: "P400",
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  inputIconWrapper: {
    minHeight: 46,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    backgroundColor: Surface.subtle,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
  },
  inputIcon: {
    marginRight: 6,
  },
  inputWithIcon: {
    flex: 1,
    fontFamily: "P400",
    fontSize: 14,
    color: Palette.neutrals.ink,
    paddingVertical: 0,
  },
  disabledInputView: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Surface.tint,
    borderColor: Surface.hairline,
  },
  disabledInputText: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  chipRow: {
    flexDirection: "row",
    gap: 6,
  },
  bedroomChip: {
    flex: 1,
    minHeight: TouchTarget.min,
    borderRadius: Radii.sm,
    backgroundColor: Surface.subtle,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  bedroomChipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  bedroomChipText: {
    fontSize: 12,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  bedroomChipTextActive: {
    color: Palette.neutrals.white,
    fontFamily: "P700",
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chipPill: {
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.sm,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: "center",
    justifyContent: "center",
  },
  chipPillActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  chipPillText: {
    fontSize: 12,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  chipPillTextActive: {
    color: Palette.neutrals.white,
    fontFamily: "P700",
  },
  segmentedContainer: {
    flexDirection: "row",
    minHeight: TouchTarget.min,
    backgroundColor: Surface.subtle,
    borderRadius: Radii.sm,
    padding: 3,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  segmentedBtn: {
    flex: 1,
    borderRadius: Radii.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentedBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  segmentedText: {
    fontSize: 12,
    fontFamily: "P600",
    color: Palette.neutrals.ash,
  },
  segmentedTextActive: {
    color: Palette.neutrals.white,
    fontFamily: "P700",
  },
  heroRentCard: {
    backgroundColor: Surface.tint,
    borderRadius: Radii.md,
    padding: SpacingScale.sm + 2,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 6,
  },
  heroRentLabel: {
    ...Typography.labelM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  heroRentInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  currencyBadge: {
    width: 40,
    minHeight: 46,
    borderRadius: Radii.sm,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  currencyBadgeText: {
    color: Palette.neutrals.white,
    fontFamily: "P700",
    fontSize: 18,
  },
  heroRentInput: {
    flex: 1,
    minHeight: 46,
    backgroundColor: Surface.card,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    paddingHorizontal: 12,
    fontFamily: "P700",
    fontSize: 16,
    color: Palette.primary.darkGreen,
  },
  actionBtnRow: {
    flexDirection: "row",
    gap: SpacingScale.sm,
    marginTop: SpacingScale.xs,
  },
  backStepBtn: {
    minHeight: 50,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: Surface.card,
  },
  backStepBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 13,
  },
  previewBtn: {
    minHeight: 50,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Surface.tint,
    paddingHorizontal: SpacingScale.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  previewBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 13,
  },
  postBtnFlex: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
    minHeight: 50,
    borderRadius: Radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  postBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.white,
    fontSize: 14,
  },
});
