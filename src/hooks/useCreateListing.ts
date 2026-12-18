/* eslint-disable react-hooks/set-state-in-effect */
import { selectAccountType, selectUser } from "@/features/auth/authSelectors";
import { selectAllProperties } from "@/features/properties/propertiesSelectors";
import { addProperty } from "@/features/properties/propertiesSlice";
import { useLocationPicker } from "@/hooks/useLocationPicker";
import {
  useDeleteInspectionSlotMutation,
  useGetInspectionAvailabilityQuery,
} from "@/services/inspectionApi";
import {
  useCreateInspectionSlotMutation,
  useCreateInspectionSlotsBatchMutation,
} from "@/services/landlordApi";
import {
  useCreatePropertyMutation,
  useGetPropertyByIdQuery,
  useUpdatePropertyMutation,
} from "@/services/propertiesApi";
import {
  CreateCommercialListingPayload,
  CreateHouseListingPayload,
  CreateLandListingPayload,
  CreateOfficeListingPayload,
  CreateOthersListingPayload,
  CreatePropertyPayload,
  CreateWarehouseListingPayload,
  ListingStatus,
  ListingType,
  Property,
} from "@/types/property";
import {
  pickAndUploadImage,
  pickAndUploadMultipleImages,
} from "@/utils/cloudinary";
import {
  DraftInspectionSlotConfig,
  MAX_AVAILABILITY_LIMIT,
  buildBatchSlotPayload,
  buildSingleSlotPayload,
  canConfigureListingAndSlots,
  getSessionScopeKey,
  normalizeAvailabilityResponse,
  splitBatchSlotConfigIntoChunks,
  validateDraftSlotConfig,
} from "@/utils/listingSlots";
import {
  resolveBackendSubtype,
  resolveCategoryDisplayLabel,
} from "@/utils/listingSubtypes";
import { useToast } from "@omnitoast/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export const FREE_LISTING_LIMIT_MODAL_TITLE = "Free Listing Limit Reached";
export const FREE_LISTING_LIMIT_MODAL_MESSAGE =
  "You've reached your free property listing limit. Upgrade your subscription to publish more properties.";
export const FREE_LISTING_LIMIT_UPGRADE_ROUTE = "/(app)/profile/premium";
export const MAX_PROPERTY_DESCRIPTION_LENGTH = 500;

/**
 * Resolves the final `property_description` sent on POST /properties and PATCH /properties/:id.
 * Preserves user-authored description (trimmed & capped at 500 chars) and falls back
 * non-destructively to the existing/auto-generated description when left blank.
 */
export function resolveListingDescription(
  userDescription: string | undefined | null,
  fallbackDescription: string
): string {
  const trimmed = (userDescription || "").trim();
  if (trimmed.length > 0) {
    return trimmed.slice(0, MAX_PROPERTY_DESCRIPTION_LENGTH);
  }
  return (fallbackDescription || "").trim().slice(0, MAX_PROPERTY_DESCRIPTION_LENGTH);
}

/**
 * Extracts a user-friendly error message from RTK Query / backend API error shapes.
 * Supports `{ data: { error, message, errors } }` as well as top-level `error` / `message`.
 */
export function extractPropertyApiErrorMessage(
  err: any,
  fallbackMessage = "An error occurred while creating listing."
): string {
  if (!err) return fallbackMessage;
  if (typeof err === "string" && err.trim()) return err.trim();

  const data = err?.data;
  if (typeof data === "string" && data.trim()) {
    return data.trim();
  }

  const directMsg = data?.error || data?.message;
  if (typeof directMsg === "string" && directMsg.trim()) {
    return directMsg.trim();
  }

  if (data?.errors) {
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      const first = data.errors[0];
      if (typeof first === "string" && first.trim()) return first.trim();
      if (typeof first?.message === "string" && first.message.trim()) {
        return first.message.trim();
      }
    } else if (typeof data.errors === "object") {
      for (const val of Object.values(data.errors)) {
        if (typeof val === "string" && val.trim()) return val.trim();
        if (Array.isArray(val) && typeof val[0] === "string" && val[0].trim()) {
          return val[0].trim();
        }
      }
    }
  }

  const topLevelMsg = err?.error || err?.message;
  if (typeof topLevelMsg === "string" && topLevelMsg.trim()) {
    return topLevelMsg.trim();
  }

  return fallbackMessage;
}

/**
 * Detects whether an HTTP 403 response specifically indicates that the user
 * has reached the free property listing limit (distinguishing it from other 403
 * authorization or account-verification errors).
 */
export function isFreeListingLimitError(err: any): boolean {
  const status =
    err?.status ?? err?.originalStatus ?? err?.httpStatus ?? err?.data?.status;
  if (status !== 403) {
    return false;
  }

  const message = extractPropertyApiErrorMessage(err, "").toLowerCase();
  return (
    message.includes("free property listing limit reached") ||
    message.includes("listing limit reached") ||
    message.includes("upgrade to a listing subscription") ||
    (message.includes("listing limit") && message.includes("upgrade"))
  );
}

/**
 * Resolves the numeric `inspection_fee` for a newly created or updated property,
 * preferring the confirmed backend response value and safely falling back to the
 * submitted numeric fee when omitted without replacing a valid fee with zero.
 */
export function resolveCreatedInspectionFee(
  createdItem: any,
  submittedInspectionFee: number
): number {
  const safeSubmitted =
    typeof submittedInspectionFee === "number" &&
    !Number.isNaN(submittedInspectionFee) &&
    submittedInspectionFee >= 0
      ? submittedInspectionFee
      : 0;

  const rawFromResponse =
    createdItem?.inspection_fee !== undefined &&
    createdItem?.inspection_fee !== null
      ? createdItem.inspection_fee
      : createdItem?.details?.inspection_fee !== undefined &&
        createdItem?.details?.inspection_fee !== null
      ? createdItem.details.inspection_fee
      : undefined;

  if (
    typeof rawFromResponse === "number" &&
    !Number.isNaN(rawFromResponse) &&
    rawFromResponse >= 0
  ) {
    if (rawFromResponse === 0 && safeSubmitted > 0) {
      return safeSubmitted;
    }
    return rawFromResponse;
  }

  if (typeof rawFromResponse === "string" && rawFromResponse.trim() !== "") {
    const parsed = parseInt(rawFromResponse.replace(/[^0-9]/g, ""), 10);
    if (!Number.isNaN(parsed) && parsed >= 0) {
      if (parsed === 0 && safeSubmitted > 0) {
        return safeSubmitted;
      }
      return parsed;
    }
  }

  return safeSubmitted;
}

export function useCreateListing() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const canConfigureSlots = useMemo(
    () => canConfigureListingAndSlots(user, accountType),
    [user, accountType]
  );
  const sessionScopeKey = useMemo(
    () => getSessionScopeKey(user, accountType),
    [user, accountType]
  );

  const searchParams = useLocalSearchParams<{
    edit_id?: string;
    id?: string;
    title?: string;
  }>();
  const editId = searchParams.edit_id || searchParams.id || "";
  const isEditMode = Boolean(editId);

  const {
    data: fetchedProperty,
    isLoading: isLoadingProperty,
    isError: isPropertyError,
    refetch: refetchProperty,
  } = useGetPropertyByIdQuery(editId, { skip: !isEditMode || !canConfigureSlots });

  const {
    data: availabilityResponse,
    isLoading: isLoadingSlots,
    isError: isSlotsError,
    refetch: refetchSlots,
  } = useGetInspectionAvailabilityQuery(
    { property_id: editId, status: "all", limit: MAX_AVAILABILITY_LIMIT },
    { skip: !isEditMode || !editId || !canConfigureSlots }
  );

  const availabilitySummary = useMemo(
    () => normalizeAvailabilityResponse(availabilityResponse),
    [availabilityResponse]
  );

  const reduxProperties = useSelector(selectAllProperties);
  const cachedProperty = useMemo(
    () => (isEditMode ? reduxProperties.find((p) => p.id === editId) : null),
    [isEditMode, reduxProperties, editId]
  );
  const propertyToEdit = fetchedProperty || cachedProperty;

  const [createProperty, { isLoading: isPostingApi }] =
    useCreatePropertyMutation();
  const [updateProperty, { isLoading: isUpdatingApi }] =
    useUpdatePropertyMutation();
  const [createInspectionSlot, { isLoading: isCreatingSingleSlot }] =
    useCreateInspectionSlotMutation();
  const [createInspectionSlotsBatch, { isLoading: isCreatingBatchSlots }] =
    useCreateInspectionSlotsBatchMutation();
  const [deleteInspectionSlot] = useDeleteInspectionSlotMutation();

  const [isDeletingSlotId, setIsDeletingSlotId] = useState<string | null>(null);
  const [isPersistingPostCreateSlots, setIsPersistingPostCreateSlots] =
    useState(false);

  const isSubmitting =
    isPostingApi || isUpdatingApi || isPersistingPostCreateSlots;
  const isSavingLiveSlots = isCreatingSingleSlot || isCreatingBatchSlots;

  const isLandlord = accountType === "Landlord";

  const currentUserName =
    user?.name || (isLandlord ? "Property Owner" : "Verified Agent");
  const currentUserPhone = user?.phone || "+234 800 000 0000";
  const currentUserAvatar = user?.avatar || "";

  // Step state (1: Location & Type, 2: Features & Pricing, 3: Preview)
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Inspection Slot Draft & Modal State
  const [draftSlots, setDraftSlots] = useState<DraftInspectionSlotConfig[]>([]);
  const [slotModalVisible, setSlotModalVisible] = useState(false);
  const [editingDraftSlot, setEditingDraftSlot] =
    useState<DraftInspectionSlotConfig | null>(null);

  const createdPropertyIdRef = useRef<string | null>(null);
  const createdPropertySnapshotRef = useRef<any>(null);
  const persistedDraftTempIdsRef = useRef<Set<string>>(new Set());
  const persistedDraftChunkKeysRef = useRef<Set<string>>(new Set());
  const persistedEditChunkKeysRef = useRef<Set<string>>(new Set());
  const hasDispatchedCreatedPropertyRef = useRef(false);
  const lastSessionScopeRef = useRef<string>(sessionScopeKey);

  // Clear draft slot state and partial creation tracking if user switches account/role or edits another property
  useEffect(() => {
    if (lastSessionScopeRef.current !== sessionScopeKey) {
      lastSessionScopeRef.current = sessionScopeKey;
      setDraftSlots([]);
      setSlotModalVisible(false);
      setEditingDraftSlot(null);
      createdPropertyIdRef.current = null;
      createdPropertySnapshotRef.current = null;
      persistedDraftTempIdsRef.current.clear();
      persistedDraftChunkKeysRef.current.clear();
      persistedEditChunkKeysRef.current.clear();
      hasDispatchedCreatedPropertyRef.current = false;
    }
  }, [sessionScopeKey]);

  useEffect(() => {
    createdPropertyIdRef.current = null;
    createdPropertySnapshotRef.current = null;
    persistedDraftTempIdsRef.current.clear();
    persistedDraftChunkKeysRef.current.clear();
    persistedEditChunkKeysRef.current.clear();
    hasDispatchedCreatedPropertyRef.current = false;
  }, [editId]);

  // Listing Core Classification
  const [listingType, setListingType] = useState<ListingType>("apartment");
  const [listingStatus, setListingStatus] = useState<ListingStatus>("for_rent");
  const [category, setCategory] = useState("Flat / Apartment");
  const [subtype, setSubtype] = useState("flat");

  // Location State
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [street, setStreet] = useState("");
  const [nearestBusStop, setNearestBusStop] = useState("");
  const [houseNumber, setHouseNumber] = useState("");
  const [propertyDescription, setPropertyDescription] = useState("");
  const location = useLocationPicker("");

  // Media
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);

  // Residential Specific Fields (Apartment & House)
  const [hasModernFacilities, setHasModernFacilities] = useState(true);
  const [isStoreyBuilding, setIsStoreyBuilding] = useState(false);
  const [stories, setStories] = useState("1");
  const [bedrooms, setBedrooms] = useState("2");
  const [bathrooms, setBathrooms] = useState("1");
  const [toilets, setToilets] = useState("2");
  const [availableUnits, setAvailableUnits] = useState("1");
  const [isFurnished, setIsFurnished] = useState(false);
  const [hasParking, setHasParking] = useState(true);
  const [parkingSpaces, setParkingSpaces] = useState("2");
  const [isFenced, setIsFenced] = useState(true);
  const [hasSecurityGuard, setHasSecurityGuard] = useState(false);
  const [compound, setCompound] = useState("");
  const [compoundType, setCompoundType] = useState("stamped_concrete");
  const [fencing, setFencing] = useState("wall_fencing");
  const [hasSwimmingPool, setHasSwimmingPool] = useState(false);
  const [hasBq, setHasBq] = useState(false);
  const [waterSystem, setWaterSystem] = useState("Borehole Water");
  const [hoursOfLight, setHoursOfLight] = useState("18-24 Hours");

  // Land Specific Fields
  const [landSizeSqm, setLandSizeSqm] = useState("600");
  const [plotsCount, setPlotsCount] = useState("1");
  const [topography, setTopography] = useState("dry_land");
  const [titleType, setTitleType] = useState("c_of_o");
  const [zoning, setZoning] = useState("residential");
  const [estateName, setEstateName] = useState("");
  const [isCornerPiece, setIsCornerPiece] = useState(false);
  const [roadAccess, setRoadAccess] = useState("tarred_road");

  // Commercial Specific Fields
  const [commercialType, setCommercialType] = useState("retail_shop");
  const [floorAreaSqm, setFloorAreaSqm] = useState("100");
  const [layoutType, setLayoutType] = useState("open_plan");
  const [hasMainRoadFrontage, setHasMainRoadFrontage] = useState(true);
  const [footTrafficLevel, setFootTrafficLevel] = useState("high_density");
  const [pricingModel, setPricingModel] = useState("per_annum");

  // Office Specific Fields
  const [officeType, setOfficeType] = useState("open_plan_floor");
  const [workstationCapacity, setWorkstationCapacity] = useState("12");
  const [meetingRooms, setMeetingRooms] = useState("1");
  const [internetInfra, setInternetInfra] = useState("fiber_optic_ready");
  const [hasElevator, setHasElevator] = useState(false);

  // Warehouse Specific Fields
  const [warehouseType, setWarehouseType] = useState("storage_distribution");
  const [totalCoveredAreaSqm, setTotalCoveredAreaSqm] = useState("500");
  const [clearCeilingHeight, setClearCeilingHeight] = useState("8");
  const [loadingDocksCount, setLoadingDocksCount] = useState("2");
  const [hasThreePhasePower, setHasThreePhasePower] = useState(true);
  const [trailerParkingSpaces, setTrailerParkingSpaces] = useState("4");
  const [roadAccessType, setRoadAccessType] = useState("paved_tarred_industrial_road");

  // Pricing & Financial Breakdown
  const [rent, setRent] = useState("");
  const [agencyFee, setAgencyFee] = useState(isLandlord ? "₦0" : "");
  const [cautionFee, setCautionFee] = useState("");
  const [legalFee, setLegalFee] = useState("");
  const [utilityCost, setUtilityCost] = useState("");
  const [serviceCharge, setServiceCharge] = useState("");
  const [inspectionFee, setInspectionFee] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  // Backward compatibility aliases
  const agentFee = agencyFee;
  const setAgentFee = setAgencyFee;
  const agreementFee = legalFee;
  const setAgreementFee = setLegalFee;

  const hydratedSourceRef = useRef<'none' | 'cache' | 'fetched'>('none');
  const isUserInteractingListingType = useRef(false);

  // Form Hydration for Edit Mode (re-hydrate when authoritative fetchedProperty arrives)
  useEffect(() => {
    const incomingSource = fetchedProperty ? 'fetched' : cachedProperty ? 'cache' : 'none';
    const shouldHydrate =
      isEditMode &&
      propertyToEdit &&
      (hydratedSourceRef.current === 'none' ||
        (hydratedSourceRef.current === 'cache' && incomingSource === 'fetched'));

    if (shouldHydrate) {
      hydratedSourceRef.current = incomingSource;

      const hydratedListingType = (propertyToEdit.listing_type || "apartment") as ListingType;
      if (propertyToEdit.listing_type) {
        setListingType(hydratedListingType);
      }
      if (propertyToEdit.status) {
        setListingStatus(propertyToEdit.status as ListingStatus);
      }

      const rawDetails = (propertyToEdit.details || {}) as Record<string, any>;
      const rawSubtype =
        rawDetails.commercial_type ||
        rawDetails.office_type ||
        rawDetails.warehouse_type ||
        rawDetails.apartment_type ||
        rawDetails.house_type ||
        rawDetails.zoning ||
        propertyToEdit.subtype ||
        "";

      if (rawSubtype) {
        setSubtype(String(rawSubtype));
        if (hydratedListingType === "commercial") {
          setCommercialType(String(rawSubtype));
        } else if (hydratedListingType === "office") {
          setOfficeType(String(rawSubtype));
        } else if (hydratedListingType === "warehouse") {
          setWarehouseType(String(rawSubtype));
        } else if (hydratedListingType === "land") {
          setZoning(String(rawSubtype));
        }
        const displayLabel = resolveCategoryDisplayLabel(hydratedListingType, String(rawSubtype));
        if (displayLabel) {
          setCategory(displayLabel);
        }
      } else if (propertyToEdit.title) {
        setCategory(propertyToEdit.title);
      }

      // Address & Location
      if (propertyToEdit.address) {
        if (propertyToEdit.address.city) setCity(propertyToEdit.address.city);
        if (propertyToEdit.address.area) setArea(propertyToEdit.address.area);
        if (propertyToEdit.address.street) setStreet(propertyToEdit.address.street);
        if (propertyToEdit.address.state) location.handleStateSelect(propertyToEdit.address.state);
        if (propertyToEdit.address.lga) location.setLga(propertyToEdit.address.lga);
      }
      if (propertyToEdit.location && typeof propertyToEdit.location === "object") {
        const loc = propertyToEdit.location as any;
        if (loc.landmark) setNearestBusStop(loc.landmark);
        if (loc.estate_name) setEstateName(loc.estate_name);
      }

      // Description (M-01): prepopulate editable property_description from existing listing
      const existingDesc =
        typeof propertyToEdit.description === "string"
          ? propertyToEdit.description.trim()
          : "";
      if (existingDesc && existingDesc.toLowerCase() !== "property listing") {
        setPropertyDescription(existingDesc.slice(0, MAX_PROPERTY_DESCRIPTION_LENGTH));
      }

      // Remote Images (displayed without treating them as local newly-selected files)
      const remoteImages =
        Array.isArray(propertyToEdit.images) && propertyToEdit.images.length > 0
          ? propertyToEdit.images.filter(Boolean)
          : propertyToEdit.imageUrl
          ? [propertyToEdit.imageUrl]
          : [];
      if (remoteImages.length > 0) {
        setUploadedImages(remoteImages);
      }

      // Pricing & Fees
      if (propertyToEdit.raw_price) {
        setRent(String(propertyToEdit.raw_price));
      } else if (propertyToEdit.price) {
        setRent(String(propertyToEdit.price).replace(/[^\d]/g, ""));
      }
      if (propertyToEdit.caution_fee !== undefined) {
        setCautionFee(String(propertyToEdit.caution_fee).replace(/[^\d]/g, ""));
      }
      if (propertyToEdit.service_charge !== undefined) {
        setServiceCharge(String(propertyToEdit.service_charge).replace(/[^\d]/g, ""));
      }
      if (propertyToEdit.agency_fee !== undefined) {
        setAgencyFee(String(propertyToEdit.agency_fee).replace(/[^\d]/g, ""));
      } else if (propertyToEdit.agency_fee_percent !== undefined) {
        setAgencyFee(`${propertyToEdit.agency_fee_percent}%`);
      }
      if (propertyToEdit.legal_fee !== undefined) {
        setLegalFee(String(propertyToEdit.legal_fee).replace(/[^\d]/g, ""));
      } else if (propertyToEdit.legal_fee_percent !== undefined) {
        setLegalFee(`${propertyToEdit.legal_fee_percent}%`);
      }
      if (propertyToEdit.utility_cost !== undefined) {
        setUtilityCost(String(propertyToEdit.utility_cost).replace(/[^\d]/g, ""));
      }
      if (propertyToEdit.inspection_fee !== undefined) {
        setInspectionFee(String(propertyToEdit.inspection_fee).replace(/[^\d]/g, ""));
      }

      // Specifications
      if (propertyToEdit.bedrooms !== undefined) setBedrooms(String(propertyToEdit.bedrooms));
      if (propertyToEdit.bathrooms !== undefined) setBathrooms(String(propertyToEdit.bathrooms));
      if (propertyToEdit.toilets !== undefined) setToilets(String(propertyToEdit.toilets));
      const existingUnits =
        propertyToEdit.available_units ??
        propertyToEdit.total_units ??
        (propertyToEdit.details as any)?.available_units ??
        (propertyToEdit.details as any)?.total_units;
      if (existingUnits !== undefined && Number(existingUnits) > 0) {
        setAvailableUnits(String(existingUnits));
      }
      if (propertyToEdit.parking_spaces !== undefined) {
        setParkingSpaces(String(propertyToEdit.parking_spaces));
        setHasParking(propertyToEdit.parking_spaces > 0);
      }
      if (propertyToEdit.square_meters !== undefined) setFloorAreaSqm(String(propertyToEdit.square_meters));
      if (propertyToEdit.land_size_sqm !== undefined) setLandSizeSqm(String(propertyToEdit.land_size_sqm));
      if (propertyToEdit.plots_count !== undefined) setPlotsCount(String(propertyToEdit.plots_count));
      if (propertyToEdit.total_covered_area_sqm !== undefined) setTotalCoveredAreaSqm(String(propertyToEdit.total_covered_area_sqm));
      if (propertyToEdit.clear_ceiling_height_meters !== undefined) setClearCeilingHeight(String(propertyToEdit.clear_ceiling_height_meters));
      if (propertyToEdit.workstation_capacity !== undefined) setWorkstationCapacity(String(propertyToEdit.workstation_capacity));
      if (propertyToEdit.loading_docks_count !== undefined) setLoadingDocksCount(String(propertyToEdit.loading_docks_count));
      if (propertyToEdit.has_three_phase_power !== undefined) setHasThreePhasePower(Boolean(propertyToEdit.has_three_phase_power));
      if (propertyToEdit.has_swimming_pool !== undefined) setHasSwimmingPool(Boolean(propertyToEdit.has_swimming_pool));
      if (propertyToEdit.has_elevator !== undefined) setHasElevator(Boolean(propertyToEdit.has_elevator));
      if (propertyToEdit.has_main_road_frontage !== undefined) setHasMainRoadFrontage(Boolean(propertyToEdit.has_main_road_frontage));
      if (propertyToEdit.title_type) setTitleType(propertyToEdit.title_type);
      if (propertyToEdit.zoning) setZoning(propertyToEdit.zoning);
      if (propertyToEdit.pricing_model) setPricingModel(propertyToEdit.pricing_model);
      if (propertyToEdit.powerSupply) setHoursOfLight(propertyToEdit.powerSupply);

      // Amenities
      if (Array.isArray(propertyToEdit.amenities)) {
        const ams = propertyToEdit.amenities.map((a) => a.toLowerCase());
        if (ams.some((a) => a.includes("furnish"))) setIsFurnished(true);
        if (ams.some((a) => a.includes("park"))) setHasParking(true);
        if (ams.some((a) => a.includes("fence"))) setIsFenced(true);
        if (ams.some((a) => a.includes("security") || a.includes("guard"))) setHasSecurityGuard(true);
        if (ams.some((a) => a.includes("borehole") || a.includes("water"))) setWaterSystem("Borehole Water");
      }
    }
  }, [isEditMode, propertyToEdit, location]);

  const handleSelectListingType = (newType: ListingType) => {
    isUserInteractingListingType.current = true;
    setListingType(newType);
  };

  const handleSelectCategory = (selectedLabel: string) => {
    setCategory(selectedLabel);
    const resolvedEnum = resolveBackendSubtype(listingType, selectedLabel);
    if (resolvedEnum) {
      setSubtype(resolvedEnum);
      if (listingType === "commercial") {
        setCommercialType(resolvedEnum);
      } else if (listingType === "office") {
        setOfficeType(resolvedEnum);
      } else if (listingType === "warehouse") {
        setWarehouseType(resolvedEnum);
      } else if (listingType === "land") {
        setZoning(resolvedEnum);
      }
    }
  };

  // Auto-sync category when listingType changes
  useEffect(() => {
    // In edit mode, do not override hydrated data on initial render
    if (isEditMode && !isUserInteractingListingType.current) {
      return;
    }
    switch (listingType) {
      case "apartment":
        setCategory("Flat / Apartment");
        setSubtype("flat");
        if (listingStatus === "for_sale") setListingStatus("for_rent");
        break;
      case "house":
        setCategory("Fully Detached Duplex");
        setSubtype("fully_detached_duplex");
        break;
      case "land":
        setCategory("Residential Land / Plot");
        setSubtype("residential");
        setListingStatus("for_sale");
        break;
      case "commercial":
        setCategory("Commercial Retail Shop");
        setCommercialType("retail_shop");
        setSubtype("retail_shop");
        break;
      case "office":
        setCategory("Open Plan Office");
        setOfficeType("open_plan_floor");
        setSubtype("open_plan_floor");
        break;
      case "warehouse":
        setCategory("Storage & Distribution Warehouse");
        setWarehouseType("storage_distribution");
        setSubtype("storage_distribution");
        break;
      case "others":
        setCategory("Custom / Other Property");
        setSubtype("other_property");
        break;
    }
  }, [listingType, isEditMode]);

  // Sync land size and plots count helper
  const handlePlotsChange = (val: string) => {
    setPlotsCount(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && parsed > 0) {
      setLandSizeSqm(String(Math.round(parsed * 600)));
    }
  };

  const handleLandSizeChange = (val: string) => {
    setLandSizeSqm(val);
    const parsed = parseFloat(val);
    if (!isNaN(parsed) && parsed > 0) {
      setPlotsCount((parsed / 600).toFixed(1).replace(/\.0$/, ""));
    }
  };

  const handleAddImage = async () => {
    const remainingSlots = 8 - uploadedImages.length;
    if (remainingSlots <= 0) {
      toast.info("Maximum 8 photos per property listing");
      return;
    }

    try {
      setIsUploadingImage(true);
      setUploadProgress({ current: 0, total: 0 });

      const finalUrls = await pickAndUploadMultipleImages(remainingSlots, {
        onImagesSelected: (localUris) => {
          setUploadedImages((prev) => [...prev, ...localUris]);
        },
        onSingleSuccess: (localUri, secureUrl) => {
          setUploadedImages((prev) =>
            prev.map((item) => (item === localUri ? secureUrl : item))
          );
        },
        onSingleError: (localUri, error) => {
          setUploadedImages((prev) => prev.filter((item) => item !== localUri));
          toast.error(
            `Photo upload failed: ${error.message || "Network error"}`
          );
        },
        onProgress: (current, total) => {
          setUploadProgress({ current, total });
        },
      });

      if (finalUrls.length > 0) {
        console.log("[Cloudinary Multi-Upload Complete] URLs:", finalUrls);
      }
    } catch (err: any) {
      console.error("[Cloudinary Multi-Upload Error]:", err);
      modal.error({
        title: "Error",
        message: err?.message || "Failed to upload photos. Please try again.",
      });
    } finally {
      setIsUploadingImage(false);
      setUploadProgress(null);
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setUploadedImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleAddCroppedImage = async () => {
    if (uploadedImages.length >= 8) {
      toast.info("Maximum 8 photos per property listing");
      return;
    }

    let tempLocalUri: string | null = null;
    try {
      setIsUploadingImage(true);
      setUploadProgress({ current: 0, total: 1 });

      const secureUrl = await pickAndUploadImage({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
        onImageSelected: (localUri) => {
          tempLocalUri = localUri;
          setUploadedImages((prev) => [...prev, localUri]);
        },
      });

      if (!secureUrl) {
        // User cancelled cropping/picking — leave existing photos untouched
        if (tempLocalUri) {
          setUploadedImages((prev) => prev.filter((item) => item !== tempLocalUri));
        }
        return;
      }

      setUploadedImages((prev) =>
        tempLocalUri
          ? prev.map((item) => (item === tempLocalUri ? secureUrl : item))
          : [...prev, secureUrl]
      );
      setUploadProgress({ current: 1, total: 1 });
      toast.success("Cropped photo uploaded");
    } catch (err: any) {
      if (tempLocalUri) {
        setUploadedImages((prev) => prev.filter((item) => item !== tempLocalUri));
      }
      modal.error({
        title: "Upload Failed",
        message: err?.message || "Failed to crop and upload photo. Please try again.",
      });
    } finally {
      setIsUploadingImage(false);
      setUploadProgress(null);
    }
  };

  const handleReplaceImageWithCrop = (indexToReplace: number) => {
    if (indexToReplace < 0 || indexToReplace >= uploadedImages.length) {
      return;
    }
    const previousUrl = uploadedImages[indexToReplace];

    modal.info({
      title: "Crop & Replace Photo",
      message:
        "Select and crop a new 4:3 photo to replace this image. Your current photo will stay unchanged if you cancel.",
      confirmLabel: "Choose & Crop",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        try {
          setIsUploadingImage(true);
          setUploadProgress({ current: 0, total: 1 });

          const secureUrl = await pickAndUploadImage({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.85,
          });

          if (!secureUrl) {
            // Cancelled — original image remains untouched
            return;
          }

          setUploadedImages((prev) =>
            prev.map((item, idx) =>
              idx === indexToReplace && item === previousUrl ? secureUrl : item
            )
          );
          setUploadProgress({ current: 1, total: 1 });
          toast.success("Photo updated");
        } catch (err: any) {
          modal.error({
            title: "Update Failed",
            message:
              err?.message || "Failed to replace photo. Your original photo was kept.",
          });
        } finally {
          setIsUploadingImage(false);
          setUploadProgress(null);
        }
      },
    });
  };

  const handleOpenAddSlotModal = useCallback(() => {
    if (!canConfigureSlots) {
      modal.error({
        title: "Access Restricted",
        message: "Only Landlord or Agent accounts can configure inspection slots.",
      });
      return;
    }
    setEditingDraftSlot(null);
    setSlotModalVisible(true);
  }, [canConfigureSlots, modal]);

  const handleOpenEditDraftSlot = useCallback(
    (slotConfig: DraftInspectionSlotConfig) => {
      if (!canConfigureSlots) return;
      setEditingDraftSlot(slotConfig);
      setSlotModalVisible(true);
    },
    [canConfigureSlots]
  );

  const handleCloseSlotModal = useCallback(() => {
    setSlotModalVisible(false);
    setEditingDraftSlot(null);
  }, []);

  const handleRemoveDraftSlot = useCallback((tempId: string) => {
    persistedDraftTempIdsRef.current.delete(tempId);
    setDraftSlots((prev) => prev.filter((item) => item.tempId !== tempId));
  }, []);

  const handleSaveSlotConfig = useCallback(
    async (config: DraftInspectionSlotConfig): Promise<boolean> => {
      if (!canConfigureSlots) {
        modal.error({
          title: "Access Restricted",
          message: "Only Landlord or Agent accounts can configure inspection slots.",
        });
        return false;
      }

      const validationErr = validateDraftSlotConfig(config);
      if (validationErr) {
        toast.error(validationErr);
        return false;
      }

      if (isEditMode && editId) {
        try {
          if (config.mode === "single") {
            const response = await createInspectionSlot({
              property_id: editId,
              body: buildSingleSlotPayload(config),
            }).unwrap();

            if ((response as any)?.error || (response as any)?.success === false) {
              modal.error({
                title: "Slot Creation Failed",
                message: extractPropertyApiErrorMessage(
                  { data: response },
                  "Could not add inspection slots to this property."
                ),
              });
              return false;
            }
          } else {
            const chunks = splitBatchSlotConfigIntoChunks(config);
            for (const chunk of chunks) {
              const scopedChunkKey = `${config.tempId}:${chunk.chunkKey}`;
              if (persistedEditChunkKeysRef.current.has(scopedChunkKey)) {
                continue;
              }
              const response = await createInspectionSlotsBatch({
                property_id: editId,
                body: chunk.payload,
              }).unwrap();

              if ((response as any)?.error || (response as any)?.success === false) {
                await refetchSlots();
                modal.error({
                  title: "Slot Creation Failed",
                  message: extractPropertyApiErrorMessage(
                    { data: response },
                    "Could not add inspection slots to this property."
                  ),
                });
                return false;
              }
              persistedEditChunkKeysRef.current.add(scopedChunkKey);
            }
            persistedEditChunkKeysRef.current.clear();
          }

          await refetchSlots();
          toast.success(
            config.mode === "single"
              ? "Inspection slot added!"
              : "Inspection slots created!"
          );
          return true;
        } catch (err: any) {
          await refetchSlots();
          modal.error({
            title: "Slot Creation Failed",
            message: extractPropertyApiErrorMessage(
              err,
              "Failed to add inspection slots. Please check for conflicts."
            ),
          });
          return false;
        }
      }

      setDraftSlots((prev) => {
        const exists = prev.some((item) => item.tempId === config.tempId);
        if (exists) {
          return prev.map((item) => (item.tempId === config.tempId ? config : item));
        }
        return [...prev, config];
      });
      toast.success(
        editingDraftSlot ? "Inspection schedule updated in draft" : "Inspection schedule saved to draft"
      );
      return true;
    },
    [
      canConfigureSlots,
      modal,
      toast,
      isEditMode,
      editId,
      createInspectionSlot,
      createInspectionSlotsBatch,
      refetchSlots,
      editingDraftSlot,
    ]
  );

  const handleDeletePersistedSlot = useCallback(
    async (slotId: string) => {
      if (!canConfigureSlots || !slotId || isDeletingSlotId) return;
      setIsDeletingSlotId(slotId);
      try {
        const res = await deleteInspectionSlot(slotId).unwrap();
        if ((res as any)?.error || (res as any)?.success === false) {
          toast.error(
            extractPropertyApiErrorMessage(
              { data: res },
              "Unable to delete inspection slot."
            )
          );
          return;
        }
        await refetchSlots();
        toast.success("Inspection slot deleted");
      } catch (err: any) {
        toast.error(
          extractPropertyApiErrorMessage(
            err,
            "Failed to delete inspection slot. Please try again."
          )
        );
      } finally {
        setIsDeletingSlotId(null);
      }
    },
    [canConfigureSlots, isDeletingSlotId, deleteInspectionSlot, refetchSlots, toast]
  );

  const handleNextStep = () => {
    if (step === 1) {
      if (!location.stateName || !area) {
        toast.info("Please fill in State and Area before continuing");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!rent) {
        toast.info(
          listingStatus === "for_sale"
            ? "Please enter the sale price before proceeding"
            : "Please enter the rent price before proceeding"
        );
        return;
      }
      if (listingType === "land" && !landSizeSqm && !plotsCount) {
        toast.info("Please specify the land size or number of plots");
        return;
      }
      for (const slotCfg of draftSlots) {
        const slotErr = validateDraftSlotConfig(slotCfg);
        if (slotErr) {
          toast.error(`Inspection schedule error: ${slotErr}`);
          return;
        }
      }
      setStep(3);
    }
  };

  const handlePostListing = async () => {
    if (!canConfigureSlots) {
      modal.error({
        title: "Access Restricted",
        message: "Only Landlord or Agent accounts can create or update listings.",
      });
      return;
    }

    if (!rent) {
      toast.info("Please specify the listing price");
      return;
    }

    if (uploadedImages.length === 0) {
      toast.info("Please upload at least 1 property photo before posting");
      return;
    }

    if (
      isUploadingImage ||
      uploadedImages.some((url) => !url.startsWith("http"))
    ) {
      toast.info("Please wait for photos to finish uploading.");
      return;
    }

    if (!isEditMode) {
      for (const slotCfg of draftSlots) {
        if (persistedDraftTempIdsRef.current.has(slotCfg.tempId)) continue;
        const slotErr = validateDraftSlotConfig(slotCfg);
        if (slotErr) {
          modal.error({
            title: "Invalid Inspection Slot",
            message: slotErr,
          });
          return;
        }
      }
    }

    const numericPrice = parseInt(rent.replace(/[^0-9]/g, ""), 10) || 500000;
    const numericServiceCharge =
      parseInt(serviceCharge.replace(/[^0-9]/g, ""), 10) || 0;
    const numericCautionFee =
      parseInt(cautionFee.replace(/[^0-9]/g, ""), 10) || 0;
    const numericAgencyFee =
      parseInt(agencyFee.replace(/[^0-9]/g, ""), 10) || 0;
    const numericLegalFee = parseInt(legalFee.replace(/[^0-9]/g, ""), 10) || 0;
    const numericInspectionFee = parseInt(inspectionFee.replace(/[^0-9]/g, ""), 10) || 0;
    const numericUtilityCost = parseInt(utilityCost.replace(/[^0-9]/g, ""), 10) || 0;

    // Calculate percentages
    let agencyFeePercent = 0;
    if (numericAgencyFee > 0) {
      agencyFeePercent =
        numericAgencyFee <= 100
          ? numericAgencyFee
          : Math.round((numericAgencyFee / (numericPrice || 1)) * 100);
    }

    let legalFeePercent = 0;
    if (numericLegalFee > 0) {
      legalFeePercent =
        numericLegalFee <= 100
          ? numericLegalFee
          : Math.round((numericLegalFee / (numericPrice || 1)) * 100);
    }

    const autoGeneratedDescription = `Newly listed ${category} in ${area}, ${city || location.lga}, ${location.stateName}. ${
      listingType === "land"
        ? `Size: ${landSizeSqm} sqm (${plotsCount} plot(s)). Title: ${titleType.toUpperCase()}. Topography: ${topography}.`
        : listingType === "warehouse"
        ? `Covered area: ${totalCoveredAreaSqm} sqm with ${clearCeilingHeight}m clear height and ${loadingDocksCount} loading docks.`
        : listingType === "office"
        ? `Office space: ${floorAreaSqm} sqm with ${workstationCapacity} workstations capacity.`
        : listingType === "commercial"
        ? `Commercial space: ${floorAreaSqm} sqm with main road frontage and ${footTrafficLevel} foot traffic.`
        : `Features ${waterSystem}, ${hoursOfLight} power supply, and ${compound || "secured compound"}.`
    }`;

    const resolvedPropertyDescription = resolveListingDescription(
      propertyDescription,
      isEditMode
        ? propertyToEdit?.description || autoGeneratedDescription
        : autoGeneratedDescription
    );

    // Common Base Payload fields
    const resolvedListingTitle =
      category && category.trim()
        ? `${category.trim()}${area ? ` in ${area.trim()}` : ""}`.slice(0, 120)
        : undefined;
    const resolvedPricingModel =
      listingStatus !== "for_sale" ? pricingModel || "per_annum" : undefined;

    const basePayload = {
      ...(resolvedListingTitle ? { title: resolvedListingTitle } : {}),
      ...(resolvedPricingModel ? { pricing_model: resolvedPricingModel } : {}),
      status: listingStatus,
      price: numericPrice,
      inspection_fee: numericInspectionFee,
      utility_cost: numericUtilityCost,
      currency: "NGN",
      address: {
        street: street || "Main Street",
        area: area || "Central Area",
        lga: location.lga || "Local Govt",
        city: city || "City",
        state: location.stateName || "State",
        country: "Nigeria",
      },
      location: {
        neighborhood: area || "",
        landmark: nearestBusStop || "",
        estate_name: estateName || "",
      },
      agent_contact: {
        name: currentUserName,
        phone: currentUserPhone,
        email: user?.email || "",
      },
      property_description: resolvedPropertyDescription,
      images: {
        main: uploadedImages[0],
        gallery: uploadedImages.slice(1),
      },
    };

    let wrappedPayload: CreatePropertyPayload;

    if (listingType === "apartment") {
      wrappedPayload = {
        apartment_listing: {
          ...basePayload,
          apartment_specifications: {
            apartment_type: category.toLowerCase().includes("self")
              ? "self_contain"
              : category.toLowerCase().includes("studio")
              ? "studio"
              : subtype || "flat",
            bedrooms:
              parseInt(bedrooms, 10) || (category.includes("Self") ? 1 : 2),
            bathrooms: parseInt(bathrooms, 10) || 1,
            total_units: Math.max(1, parseInt(availableUnits, 10) || 1),
            available_units: Math.max(1, parseInt(availableUnits, 10) || 1),
            is_serviced: hasModernFacilities,
            is_furnished: isFurnished,
            has_parking: hasParking,
            parking_spaces: parseInt(parkingSpaces, 10) || 1,
            is_fenced: isFenced,
            has_security: hasSecurityGuard,
            service_charge: numericServiceCharge,
            caution_fee: numericCautionFee,
            agency_fee_percent: agencyFeePercent,
            legal_fee_percent: legalFeePercent,
            power_backup: hoursOfLight,
            water_source: waterSystem,
          },
        },
      };
    } else if (listingType === "house") {
      wrappedPayload = {
        house_listing: {
          ...basePayload,
          house_specifications: {
            house_type: subtype || "fully_detached_duplex",
            bedrooms: parseInt(bedrooms, 10) || 4,
            bathrooms: parseInt(bathrooms, 10) || 4,
            toilets: parseInt(toilets, 10) || 5,
            stories: parseInt(stories, 10) || 2,
            is_serviced: hasModernFacilities,
            is_furnished: isFurnished,
            parking_spaces: parseInt(parkingSpaces, 10) || 4,
            has_swimming_pool: hasSwimmingPool,
            has_bq: hasBq,
            compound_type: compoundType,
            fencing: fencing,
            service_charge: numericServiceCharge,
            caution_fee: numericCautionFee,
            agency_fee_percent: agencyFeePercent,
            legal_fee_percent: legalFeePercent,
            power_backup: hoursOfLight,
            water_source: waterSystem,
          },
        },
      } as CreateHouseListingPayload;
    } else if (listingType === "land") {
      wrappedPayload = {
        land_listing: {
          ...basePayload,
          status: listingStatus === "for_rent" ? "for_sale" : listingStatus,
          land_specifications: {
            land_size_sqm: parseFloat(landSizeSqm) || 600,
            plots_count: parseFloat(plotsCount) || 1,
            topography: topography,
            title_type: titleType || "c_of_o",
            zoning: zoning || "residential",
            is_in_estate: !!estateName,
            estate_name: estateName || undefined,
            is_corner_piece: isCornerPiece,
            road_access: roadAccess,
            is_fenced: isFenced,
          },
        },
      } as CreateLandListingPayload;
      } else if (listingType === "commercial") {
      const resolvedCommercialType =
        resolveBackendSubtype("commercial", category) ||
        commercialType ||
        subtype ||
        "retail_shop";
      wrappedPayload = {
        commercial_listing: {
          ...basePayload,
          commercial_specifications: {
            commercial_type: resolvedCommercialType,
            floor_area_sqm: parseFloat(floorAreaSqm) || 100,
            layout_type: layoutType || "open_plan",
            has_main_road_frontage: hasMainRoadFrontage,
            foot_traffic_level: footTrafficLevel || "high_density",
            parking_spaces: parseInt(parkingSpaces, 10) || 4,
            has_elevator: hasElevator,
            pricing_model: pricingModel || "per_annum",
            service_charge: numericServiceCharge,
            caution_fee: numericCautionFee,
            agency_fee_percent: agencyFeePercent,
            legal_fee_percent: legalFeePercent,
          },
        },
      } as CreateCommercialListingPayload;
    } else if (listingType === "office") {
      wrappedPayload = {
        office_listing: {
          ...basePayload,
          office_specifications: {
            office_type: officeType || "open_plan_floor",
            floor_area_sqm: parseFloat(floorAreaSqm) || 100,
            workstation_capacity: parseInt(workstationCapacity, 10) || 12,
            meeting_rooms: parseInt(meetingRooms, 10) || 1,
            internet_infrastructure: internetInfra || "fiber_optic_ready",
            has_elevator: hasElevator,
            parking_spaces: parseInt(parkingSpaces, 10) || 4,
            pricing_model: pricingModel || "per_annum",
            service_charge: numericServiceCharge,
            caution_fee: numericCautionFee,
            agency_fee_percent: agencyFeePercent,
            legal_fee_percent: legalFeePercent,
          },
        },
      } as CreateOfficeListingPayload;
    } else if (listingType === "warehouse") {
      // Warehouse
      wrappedPayload = {
        warehouse_listing: {
          ...basePayload,
          warehouse_specifications: {
            warehouse_type: warehouseType || "storage_distribution",
            total_covered_area_sqm: parseFloat(totalCoveredAreaSqm) || 500,
            clear_ceiling_height_meters: parseFloat(clearCeilingHeight) || 8,
            loading_docks_count: parseInt(loadingDocksCount, 10) || 2,
            has_three_phase_power: hasThreePhasePower,
            trailer_parking_spaces: parseInt(trailerParkingSpaces, 10) || 4,
            road_access_type: roadAccessType,
            pricing_model: pricingModel || "per_annum",
            service_charge: numericServiceCharge,
            caution_fee: numericCautionFee,
            agency_fee_percent: agencyFeePercent,
            legal_fee_percent: legalFeePercent,
          },
        },
      } as CreateWarehouseListingPayload;
    } else {
      // Others (B-01: flat payload per Postman CREATE LISTING (OTHERS))
      const resolvedOtherCategory =
        resolveBackendSubtype("others", category) || subtype || "other_property";
      wrappedPayload = {
        listing_type: "others",
        ...(resolvedListingTitle ? { title: resolvedListingTitle } : {}),
        ...(resolvedPricingModel ? { pricing_model: resolvedPricingModel } : {}),
        status: listingStatus,
        price: numericPrice,
        currency: "NGN",
        property_description: basePayload.property_description,
        address: basePayload.address,
        location: {
          neighborhood: area || "",
          landmark: nearestBusStop || "",
          estate_name: estateName || "",
        },
        images: basePayload.images,
        inspection_fee: numericInspectionFee,
        caution_fee: numericCautionFee,
        caution_deposit: numericCautionFee,
        service_charge: numericServiceCharge,
        utility_cost: numericUtilityCost,
        legal_fee: numericLegalFee,
        agency_fee: numericAgencyFee,
        other_specifications: {
          custom_category: resolvedOtherCategory,
          specifications: {
            ...(parseInt(bedrooms, 10) > 0 ? { bedrooms: parseInt(bedrooms, 10) } : {}),
            ...(parseInt(bathrooms, 10) > 0 ? { bathrooms: parseInt(bathrooms, 10) } : {}),
            is_serviced: hasModernFacilities,
            is_furnished: isFurnished,
            has_parking: hasParking,
            parking_spaces: parseInt(parkingSpaces, 10) || 0,
            is_fenced: isFenced,
            has_security: hasSecurityGuard,
            power_backup: hoursOfLight,
            water_source: waterSystem,
            compound_type: compound,
            service_charge: numericServiceCharge,
            caution_fee: numericCautionFee,
            agency_fee_percent: agencyFeePercent,
            legal_fee_percent: legalFeePercent,
          },
        },
      } as CreateOthersListingPayload;
    }

    if (isEditMode) {
      // Build PATCH payload according to Postman docs (PATCH /api/v1/properties/:id)
      const updatePayload: Record<string, any> = {
        ...(resolvedListingTitle ? { title: resolvedListingTitle } : {}),
        ...(resolvedPricingModel ? { pricing_model: resolvedPricingModel } : {}),
        status: listingStatus,
        price: numericPrice,
        inspection_fee: numericInspectionFee,
        currency: "NGN",
        property_description:
          basePayload.property_description ||
          propertyToEdit?.description ||
          `${category} at ${area}`,
        address: basePayload.address,
        location: {
          neighborhood: area || "",
          landmark: nearestBusStop || "",
          estate_name: estateName || "",
        },
        caution_fee: numericCautionFee,
        caution_deposit: numericCautionFee,
        service_charge: numericServiceCharge,
        utility_cost: numericUtilityCost,
        agency_fee_percent: agencyFeePercent,
        legal_fee_percent: legalFeePercent,
      };

      if (uploadedImages.length > 0) {
        updatePayload.images = {
          main: uploadedImages[0],
          gallery: uploadedImages.slice(1),
        };
      }

      // Polymorphic subtype specifications
      if (listingType === "apartment") {
        updatePayload.apartment_specifications = {
          apartment_type: resolveBackendSubtype("apartment", subtype),
          bedrooms: parseInt(bedrooms, 10) || 2,
          bathrooms: parseInt(bathrooms, 10) || 1,
          toilets: parseInt(toilets, 10) || 2,
          total_units: Math.max(1, parseInt(availableUnits, 10) || 1),
          available_units: Math.max(1, parseInt(availableUnits, 10) || 1),
          is_serviced: hasModernFacilities,
          furnished: isFurnished ? "furnished" : "unfurnished",
          parking_spaces: parseInt(parkingSpaces, 10) || 2,
          has_parking: hasParking,
          is_fenced: isFenced,
          has_security: hasSecurityGuard,
          has_bq: hasBq,
          water_source: waterSystem,
          power_backup: hoursOfLight,
          caution_fee: numericCautionFee,
          service_charge: numericServiceCharge,
          agency_fee_percent: agencyFeePercent,
          legal_fee_percent: legalFeePercent,
        };
      } else if (listingType === "house") {
        updatePayload.house_specifications = {
          house_type: resolveBackendSubtype("house", subtype),
          bedrooms: parseInt(bedrooms, 10) || 4,
          bathrooms: parseInt(bathrooms, 10) || 4,
          toilets: parseInt(toilets, 10) || 5,
          stories: parseInt(stories, 10) || 2,
          is_serviced: hasModernFacilities,
          furnished: isFurnished ? "furnished" : "unfurnished",
          parking_spaces: parseInt(parkingSpaces, 10) || 4,
          has_swimming_pool: hasSwimmingPool,
          has_bq: hasBq,
          compound_type: compoundType,
          fencing: fencing,
          power_backup: hoursOfLight,
          water_source: waterSystem,
          caution_fee: numericCautionFee,
          service_charge: numericServiceCharge,
          agency_fee_percent: agencyFeePercent,
          legal_fee_percent: legalFeePercent,
        };
      } else if (listingType === "land") {
        updatePayload.land_specifications = {
          land_size_sqm: parseFloat(landSizeSqm) || 600,
          plots_count: parseFloat(plotsCount) || 1,
          topography: topography || "dry_land",
          title_type: titleType || "c_of_o",
          zoning: zoning || "residential",
          estate_name: estateName || "",
          is_corner_piece: isCornerPiece,
          road_access: roadAccess || "tarred_road",
          is_fenced: isFenced,
        };
        updatePayload.legal_disclosures = {
          title_type: titleType,
          title_status: "verified",
          zoning: zoning,
        };
      } else if (listingType === "commercial") {
        const resolvedCommercialType =
          resolveBackendSubtype("commercial", category) ||
          commercialType ||
          subtype ||
          "retail_shop";
        updatePayload.commercial_specifications = {
          commercial_type: resolvedCommercialType,
          floor_area_sqm: parseFloat(floorAreaSqm) || 100,
          layout_type: layoutType || "open_plan",
          has_main_road_frontage: hasMainRoadFrontage,
          foot_traffic_level: footTrafficLevel || "high_density",
          pricing_model: pricingModel || "per_annum",
          service_charge: numericServiceCharge,
          caution_fee: numericCautionFee,
          agency_fee_percent: agencyFeePercent,
          legal_fee_percent: legalFeePercent,
        };
      } else if (listingType === "office") {
        updatePayload.office_specifications = {
          office_type: officeType || "open_plan_floor",
          floor_area_sqm: parseFloat(floorAreaSqm) || 100,
          workstation_capacity: parseInt(workstationCapacity, 10) || 12,
          meeting_rooms: parseInt(meetingRooms, 10) || 1,
          internet_infrastructure: internetInfra || "fiber_optic_ready",
          has_elevator: hasElevator,
          parking_spaces: parseInt(parkingSpaces, 10) || 4,
          pricing_model: pricingModel || "per_annum",
          service_charge: numericServiceCharge,
          caution_fee: numericCautionFee,
          agency_fee_percent: agencyFeePercent,
          legal_fee_percent: legalFeePercent,
        };
      } else if (listingType === "warehouse") {
        updatePayload.warehouse_specifications = {
          warehouse_type: warehouseType || "storage_distribution",
          total_covered_area_sqm: parseFloat(totalCoveredAreaSqm) || 500,
          clear_ceiling_height_meters: parseFloat(clearCeilingHeight) || 8,
          loading_docks_count: parseInt(loadingDocksCount, 10) || 2,
          has_three_phase_power: hasThreePhasePower,
          trailer_parking_spaces: parseInt(trailerParkingSpaces, 10) || 4,
          road_access_type: roadAccessType,
          pricing_model: pricingModel || "per_annum",
          service_charge: numericServiceCharge,
          caution_fee: numericCautionFee,
          agency_fee_percent: agencyFeePercent,
          legal_fee_percent: legalFeePercent,
        };
      } else if (listingType === "others") {
        updatePayload.other_specifications = {
          custom_category:
            resolveBackendSubtype("others", category) || subtype || "other_property",
          specifications: {},
        };
      }

      try {
        console.log(
          `[Updating Property ${editId} via PATCH /properties/:id]:`,
          JSON.stringify(updatePayload, null, 2)
        );
        const res = await updateProperty({
          id: editId,
          data: updatePayload,
        }).unwrap();
        console.log("[Backend API Property Update Response]:", res);

        if ((res as any)?.error || (res as any)?.success === false) {
          modal.error({
            title: "Update Failed",
            message: extractPropertyApiErrorMessage(
              { data: res },
              "Failed to update property listing. Please try again."
            ),
          });
          return;
        }

        if (propertyToEdit) {
          const updatedItem = (res as any)?.data;
          const resolvedUpdatedFee = resolveCreatedInspectionFee(
            updatedItem,
            numericInspectionFee
          );
          dispatch(
            addProperty({
              ...propertyToEdit,
              status: listingStatus,
              description: resolvedPropertyDescription,
              raw_price: numericPrice,
              price: `₦${numericPrice.toLocaleString()}`,
              bedrooms: parseInt(bedrooms, 10) || propertyToEdit.bedrooms,
              bathrooms: parseInt(bathrooms, 10) || propertyToEdit.bathrooms,
              inspection_fee: resolvedUpdatedFee,
              caution_fee: numericCautionFee,
              service_charge: numericServiceCharge,
              agency_fee_percent: agencyFeePercent,
              legal_fee_percent: legalFeePercent,
              ...(uploadedImages.length > 0
                ? {
                    imageUrl: uploadedImages[0],
                    images: uploadedImages,
                    imageCount: uploadedImages.length,
                  }
                : {}),
            })
          );
        }

        modal.success({
          title: "Success",
          message:
            (res as any)?.message || "Property listing updated successfully!",
        });
        router.back();
        return;
      } catch (err: any) {
        console.error("[API Update Property Error]:", err);
        modal.error({
          title: "Update Failed",
          message: extractPropertyApiErrorMessage(
            err,
            "Failed to update property listing. Please try again."
          ),
        });
        return;
      }
    }

    try {
      let createdItem = createdPropertySnapshotRef.current;
      let createMessage = "Listing created successfully!";

      if (!createdPropertyIdRef.current) {
        console.log(
          `[Posting ${listingType.toUpperCase()} Listing to Backend API]:`,
          JSON.stringify(wrappedPayload, null, 2)
        );
        const res = await createProperty(wrappedPayload).unwrap();
        console.log("[Backend API Property Creation Response]:", res);

        if ((res as any)?.error || (res as any)?.success === false) {
          const syntheticErr = {
            status: (res as any)?.status ?? (res as any)?.code,
            data: res,
          };
          if (isFreeListingLimitError(syntheticErr)) {
            modal.info({
              title: FREE_LISTING_LIMIT_MODAL_TITLE,
              message: FREE_LISTING_LIMIT_MODAL_MESSAGE,
              confirmLabel: "Upgrade Subscription",
              cancelLabel: "Cancel",
              onConfirm: () => {
                router.push(FREE_LISTING_LIMIT_UPGRADE_ROUTE as any);
              },
              onCancel: () => {},
            });
            return;
          }

          modal.error({
            title: "Error",
            message: extractPropertyApiErrorMessage(
              syntheticErr,
              "Failed to create listing. Please try again."
            ),
          });
          return;
        }

        createdItem = res?.data;
        createMessage = res?.message || createMessage;
        const backendId =
          typeof (createdItem as any)?.id === "string" && (createdItem as any).id.trim()
            ? (createdItem as any).id.trim()
            : typeof (res as any)?.id === "string" && (res as any).id.trim()
            ? (res as any).id.trim()
            : "";

        if (backendId) {
          createdPropertyIdRef.current = backendId;
          createdPropertySnapshotRef.current = createdItem;
        }
      }

      const resolvedPropertyId = createdPropertyIdRef.current;
      const resolvedInspectionFee = resolveCreatedInspectionFee(
        createdItem,
        numericInspectionFee
      );

      if (!hasDispatchedCreatedPropertyRef.current) {
        hasDispatchedCreatedPropertyRef.current = true;
        const fallbackLocalId = `local-listing-${area || "property"}`;
        const newProperty: Property = {
          id: resolvedPropertyId || fallbackLocalId,
          owner_id: (createdItem as any)?.owner_id || user?.id,
          listing_type: listingType,
          status: listingStatus,
          title: `${category} at ${area}`,
          price: rent,
          raw_price: numericPrice,
          inspection_fee: resolvedInspectionFee,
          currency: "NGN",
          description:
            (createdItem as any)?.property_description ||
            basePayload.property_description,
          location: `${area}, ${city || location.lga}, ${location.stateName}`,
          address: basePayload.address,
          agentName: currentUserName,
          agentAvatar: currentUserAvatar,
          agentPhone: currentUserPhone,
          timePosted: "Just now",
          imageCount: uploadedImages.length,
          imageUrl: uploadedImages[0],
          images: uploadedImages,
          bedrooms:
            listingType === "apartment" || listingType === "house"
              ? parseInt(bedrooms, 10) || 2
              : undefined,
          bathrooms:
            listingType === "apartment" || listingType === "house"
              ? parseInt(bathrooms, 10) || 1
              : undefined,
          powerSupply: hoursOfLight,
          land_size_sqm:
            listingType === "land" ? parseFloat(landSizeSqm) : undefined,
          plots_count:
            listingType === "land" ? parseFloat(plotsCount) : undefined,
          title_type: listingType === "land" ? titleType : undefined,
          floor_area_sqm:
            listingType === "commercial" || listingType === "office"
              ? parseFloat(floorAreaSqm)
              : undefined,
          total_covered_area_sqm:
            listingType === "warehouse"
              ? parseFloat(totalCoveredAreaSqm)
              : undefined,
          clear_ceiling_height_meters:
            listingType === "warehouse"
              ? parseFloat(clearCeilingHeight)
              : undefined,
          loading_docks_count:
            listingType === "warehouse"
              ? parseInt(loadingDocksCount, 10)
              : undefined,
          workstation_capacity:
            listingType === "office"
              ? parseInt(workstationCapacity, 10)
              : undefined,
          has_three_phase_power:
            listingType === "warehouse" ? hasThreePhasePower : undefined,
          has_swimming_pool:
            listingType === "house" ? hasSwimmingPool : undefined,
          has_elevator:
            listingType === "commercial" || listingType === "office"
              ? hasElevator
              : undefined,
          has_main_road_frontage:
            listingType === "commercial" ? hasMainRoadFrontage : undefined,
          caution_fee: numericCautionFee,
          service_charge: numericServiceCharge,
          agency_fee_percent: agencyFeePercent,
          legal_fee_percent: legalFeePercent,
          pricing_model: pricingModel,
          amenities: [
            isFurnished ? "Furnished" : "Unfurnished",
            hasParking ? "Parking Space" : "No Parking",
            isFenced ? "Fenced Perimeter" : "",
            hasSecurityGuard ? "Security Guard" : "",
            hasModernFacilities ? "Serviced / Modern" : "",
            waterSystem,
            compound,
            "Prepaid Meter",
          ].filter(Boolean),
        };

        dispatch(addProperty(newProperty));
      }

      const pendingSlots = draftSlots.filter(
        (cfg) => !persistedDraftTempIdsRef.current.has(cfg.tempId)
      );

      if (pendingSlots.length > 0) {
        if (!resolvedPropertyId) {
          createdPropertyIdRef.current = null;
          createdPropertySnapshotRef.current = null;
          persistedDraftTempIdsRef.current.clear();
          hasDispatchedCreatedPropertyRef.current = false;
          modal.info({
            title: "Listing Created",
            message:
              "Your property was listed, but inspection slots could not be attached automatically because the server did not return a property ID. You can add slots from My Listings.",
          });
          router.back();
          return;
        }

        setIsPersistingPostCreateSlots(true);
        try {
          for (const slotCfg of pendingSlots) {
            if (slotCfg.mode === "single") {
              const slotRes = await createInspectionSlot({
                property_id: resolvedPropertyId,
                body: buildSingleSlotPayload(slotCfg),
              }).unwrap();

              if ((slotRes as any)?.error || (slotRes as any)?.success === false) {
                throw { data: slotRes };
              }
            } else {
              const chunks = splitBatchSlotConfigIntoChunks(slotCfg);
              for (const chunk of chunks) {
                const scopedChunkKey = `${slotCfg.tempId}:${chunk.chunkKey}`;
                if (persistedDraftChunkKeysRef.current.has(scopedChunkKey)) {
                  continue;
                }
                const slotRes = await createInspectionSlotsBatch({
                  property_id: resolvedPropertyId,
                  body: chunk.payload || buildBatchSlotPayload(slotCfg),
                }).unwrap();

                if ((slotRes as any)?.error || (slotRes as any)?.success === false) {
                  throw { data: slotRes };
                }

                persistedDraftChunkKeysRef.current.add(scopedChunkKey);
              }
            }

            persistedDraftTempIdsRef.current.add(slotCfg.tempId);
          }
        } catch (slotErr: any) {
          const remainingCount = draftSlots.filter(
            (cfg) => !persistedDraftTempIdsRef.current.has(cfg.tempId)
          ).length;
          const detail = extractPropertyApiErrorMessage(
            slotErr,
            "One or more inspection slot schedules could not be saved."
          );
          modal.info({
            title: "Listing Published (Slots Pending)",
            message: `Your property listing is live, but ${remainingCount} inspection schedule(s) failed to publish: ${detail}`,
            confirmLabel: "Retry Remaining Slots",
            cancelLabel: "Finish Anyway",
            onConfirm: () => {
              void handlePostListing();
            },
            onCancel: () => {
              createdPropertyIdRef.current = null;
              createdPropertySnapshotRef.current = null;
              persistedDraftTempIdsRef.current.clear();
              persistedDraftChunkKeysRef.current.clear();
              hasDispatchedCreatedPropertyRef.current = false;
              router.back();
            },
          });
          return;
        } finally {
          setIsPersistingPostCreateSlots(false);
        }
      }

      const attachedSlotsCount = draftSlots.length;
      createdPropertyIdRef.current = null;
      createdPropertySnapshotRef.current = null;
      persistedDraftTempIdsRef.current.clear();
      persistedDraftChunkKeysRef.current.clear();
      hasDispatchedCreatedPropertyRef.current = false;

      modal.success({
        title: "Success",
        message:
          attachedSlotsCount > 0
            ? "Listing and inspection slots created successfully!"
            : createMessage,
      });
      router.back();
    } catch (err: any) {
      console.error("[API Create Property Error]:", err);
      if (isFreeListingLimitError(err)) {
        modal.info({
          title: FREE_LISTING_LIMIT_MODAL_TITLE,
          message: FREE_LISTING_LIMIT_MODAL_MESSAGE,
          confirmLabel: "Upgrade Subscription",
          cancelLabel: "Cancel",
          onConfirm: () => {
            router.push(FREE_LISTING_LIMIT_UPGRADE_ROUTE as any);
          },
          onCancel: () => {},
        });
        return;
      }

      modal.error({
        title: "Error",
        message: extractPropertyApiErrorMessage(
          err,
          "An error occurred while creating listing."
        ),
      });
    }
  };

  return {
    step,
    setStep,
    canConfigureSlots,
    isLandlord,
    currentUserName,
    currentUserPhone,
    currentUserAvatar,
    uploadedImages,
    // Type & Classification
    listingType,
    setListingType: handleSelectListingType,
    listingStatus,
    setListingStatus,
    category,
    setCategory: handleSelectCategory,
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
    setLandSizeSqm: handleLandSizeChange,
    plotsCount,
    setPlotsCount: handlePlotsChange,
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
    isPreviewOpen,
    setIsPreviewOpen,
    // Edit Mode State & Meta
    isEditMode,
    editId,
    isLoadingProperty,
    isPropertyError,
    refetchProperty,
    existingProperty: propertyToEdit,
    // Inspection Slots & Modal
    draftSlots,
    persistedSlots: availabilitySummary.slots,
    availableSlotsCount: availabilitySummary.availableSlots,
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
    // Media & Lifecycle
    propertyDescription,
    setPropertyDescription,
    isUploadingImage,
    uploadProgress,
    isPostingApi: isSubmitting,
    handleAddImage,
    handleAddCroppedImage,
    handleReplaceImageWithCrop,
    handleRemoveImage,
    handleNextStep,
    handlePostListing,
    router,
  };
}
