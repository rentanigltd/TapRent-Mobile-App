import { selectAccountType, selectUser } from "@/features/auth/authSelectors";
import { addProperty } from "@/features/properties/propertiesSlice";
import { useLocationPicker } from "@/hooks/useLocationPicker";
import { useCreatePropertyMutation } from "@/services/propertiesApi";
import {
  CreateCommercialListingPayload,
  CreateHouseListingPayload,
  CreateLandListingPayload,
  CreateOfficeListingPayload,
  CreatePropertyPayload,
  CreateWarehouseListingPayload,
  ListingStatus,
  ListingType,
  Property,
} from "@/types/property";
import { pickAndUploadMultipleImages } from "@/utils/cloudinary";
import { useToast } from "@omnitoast/native";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export function useCreateListing() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast, modal } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const [createProperty, { isLoading: isPostingApi }] =
    useCreatePropertyMutation();

  const isLandlord = accountType === "Landlord";

  const currentUserName =
    user?.name || (isLandlord ? "Property Owner" : "Verified Agent");
  const currentUserPhone = user?.phone || "+234 800 000 0000";
  const currentUserAvatar = user?.avatar || "";

  // Step state (1: Location & Type, 2: Features & Pricing, 3: Preview)
  const [step, setStep] = useState<1 | 2 | 3>(1);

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

  // Auto-sync category when listingType changes
  useEffect(() => {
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
    }
  }, [listingType]);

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
      setStep(3);
    }
  };

  const handlePostListing = async () => {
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

    const numericPrice = parseInt(rent.replace(/[^0-9]/g, ""), 10) || 500000;
    const numericServiceCharge =
      parseInt(serviceCharge.replace(/[^0-9]/g, ""), 10) || 0;
    const numericCautionFee =
      parseInt(cautionFee.replace(/[^0-9]/g, ""), 10) || 0;
    const numericAgencyFee =
      parseInt(agencyFee.replace(/[^0-9]/g, ""), 10) || 0;
    const numericLegalFee = parseInt(legalFee.replace(/[^0-9]/g, ""), 10) || 0;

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

    // Common Base Payload fields
    const basePayload = {
      status: listingStatus,
      price: numericPrice,
      currency: "NGN",
      address: {
        street: street || "Main Street",
        area: area || "Central Area",
        lga: location.lga || "Local Govt",
        city: city || "City",
        state: location.stateName || "State",
        country: "Nigeria",
      },
      agent_contact: {
        name: currentUserName,
        phone: currentUserPhone,
        email: user?.email || "",
      },
      property_description: `Newly listed ${category} in ${area}, ${city || location.lga}, ${location.stateName}. ${
        listingType === "land"
          ? `Size: ${landSizeSqm} sqm (${plotsCount} plot(s)). Title: ${titleType.toUpperCase()}. Topography: ${topography}.`
          : listingType === "warehouse"
          ? `Covered area: ${totalCoveredAreaSqm} sqm with ${clearCeilingHeight}m clear height and ${loadingDocksCount} loading docks.`
          : listingType === "office"
          ? `Office space: ${floorAreaSqm} sqm with ${workstationCapacity} workstations capacity.`
          : listingType === "commercial"
          ? `Commercial space: ${floorAreaSqm} sqm with main road frontage and ${footTrafficLevel} foot traffic.`
          : `Features ${waterSystem}, ${hoursOfLight} power supply, and ${compound || "secured compound"}.`
      }`,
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
      wrappedPayload = {
        commercial_listing: {
          ...basePayload,
          commercial_specifications: {
            commercial_type: commercialType || "retail_shop",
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
    } else {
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
    }

    try {
      console.log(
        `[Posting ${listingType.toUpperCase()} Listing to Backend API]:`,
        JSON.stringify(wrappedPayload, null, 2)
      );
      const res = await createProperty(wrappedPayload).unwrap();
      console.log("[Backend API Property Creation Response]:", res);

      if ((res as any)?.error || (res as any)?.success === false) {
        modal.error({
          title: "Error",
          message:
            (res as any)?.message ||
            (res as any)?.error ||
            "Failed to create listing. Please try again.",
        });
        return;
      }

      const createdItem = res?.data;

      // Construct rich normalized Property for immediate Redux store dispatch
      const newProperty: Property = {
        id: (createdItem as any)?.id || Date.now().toString(),
        listing_type: listingType,
        status: listingStatus,
        title: `${category} at ${area}`,
        price: rent,
        raw_price: numericPrice,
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
      modal.success({
        title: "Success",
        message: res?.message || "Listing created successfully!",
      });
      router.back();
    } catch (err: any) {
      console.error("[API Create Property Error]:", err);
      modal.error({
        title: "Error",
        message:
          err?.data?.message ||
          err?.message ||
          "An error occurred while creating listing.",
      });
    }
  };

  return {
    step,
    setStep,
    isLandlord,
    currentUserName,
    currentUserPhone,
    currentUserAvatar,
    uploadedImages,
    // Type & Classification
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
    // Media & Lifecycle
    isUploadingImage,
    uploadProgress,
    isPostingApi,
    handleAddImage,
    handleRemoveImage,
    handleNextStep,
    handlePostListing,
    router,
  };
}
