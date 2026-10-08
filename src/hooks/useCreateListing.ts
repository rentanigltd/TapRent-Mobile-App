import { selectAccountType, selectUser } from "@/features/auth/authSelectors";
import { addProperty } from "@/features/properties/propertiesSlice";
import { useLocationPicker } from "@/hooks/useLocationPicker";
import { useCreatePropertyMutation } from "@/services/propertiesApi";
import { Property } from "@/types/property";
import { pickAndUploadMultipleImages } from "@/utils/cloudinary";
import { useToast } from "@omnitoast/native";
import { useRouter } from "expo-router";
import { useState } from "react";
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

  // Step state
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Form State
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [category, setCategory] = useState("");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [street, setStreet] = useState("");
  const [nearestBusStop, setNearestBusStop] = useState("");
  const [houseNumber, setHouseNumber] = useState("");

  // Location Hook
  const location = useLocationPicker("");

  const [hasModernFacilities, setHasModernFacilities] = useState(true);
  const [isStoreyBuilding, setIsStoreyBuilding] = useState(false);
  const [bedrooms, setBedrooms] = useState("2");
  const [bathrooms, setBathrooms] = useState("1");
  const [isFurnished, setIsFurnished] = useState(false);
  const [hasParking, setHasParking] = useState(true);
  const [isFenced, setIsFenced] = useState(true);
  const [hasSecurityGuard, setHasSecurityGuard] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const [compound, setCompound] = useState("");
  const [waterSystem, setWaterSystem] = useState("");
  const [hoursOfLight, setHoursOfLight] = useState("");
  const [rent, setRent] = useState("");
  const [agencyFee, setAgencyFee] = useState(isLandlord ? "₦0" : "");
  const [cautionFee, setCautionFee] = useState("");
  const [legalFee, setLegalFee] = useState("");
  const [utilityCost, setUtilityCost] = useState("");
  const [serviceCharge, setServiceCharge] = useState("");
  const [inspectionFee, setInspectionFee] = useState("");

  // Backward compatibility aliases
  const agentFee = agencyFee;
  const setAgentFee = setAgencyFee;
  const agreementFee = legalFee;
  const setAgreementFee = setLegalFee;

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);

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
          // Display local URIs INSTANTLY on UI
          setUploadedImages((prev) => [...prev, ...localUris]);
        },
        onSingleSuccess: (localUri, secureUrl) => {
          // Replace localUri with Cloudinary secureUrl progressively
          setUploadedImages((prev) =>
            prev.map((item) => (item === localUri ? secureUrl : item)),
          );
        },
        onSingleError: (localUri, error) => {
          // Remove failed local URI from UI
          setUploadedImages((prev) => prev.filter((item) => item !== localUri));
          toast.error(
            `Photo upload failed: ${error.message || "Network error"}`,
          );
        },
        onProgress: (current, total) => {
          setUploadProgress({ current, total });
        },
      });

      if (finalUrls.length > 0) {
        console.log("[Cloudinary Multi-Upload Complete] URLs:", finalUrls);
        // toast.success(
        //   finalUrls.length === 1
        //     ? 'Photo uploaded to Cloudinary successfully!'
        //     : `${finalUrls.length} photos uploaded to Cloudinary successfully!`
        // );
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
      if (!category || !location.stateName || !area) {
        toast.info("Please fill in required property details in Step 1");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!rent) {
        toast.info("Please enter the rent price before proceeding to preview");
        return;
      }
      setStep(3);
    }
  };

  const handlePostListing = async () => {
    if (!category || !rent) {
      toast.info("Please fill in required listing details");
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

    const numericRent = parseInt(rent.replace(/[^0-9]/g, ""), 10) || 200000;
    const numericServiceCharge =
      parseInt(serviceCharge.replace(/[^0-9]/g, ""), 10) || 0;
    const numericCautionFee =
      parseInt(cautionFee.replace(/[^0-9]/g, ""), 10) || 0;
    const numericAgencyFee =
      parseInt(agencyFee.replace(/[^0-9]/g, ""), 10) || 0;
    const numericLegalFee = parseInt(legalFee.replace(/[^0-9]/g, ""), 10) || 0;

    // Calculate percentage for backend apartment_specifications schema
    let agencyFeePercent = 0;
    if (numericAgencyFee > 0) {
      agencyFeePercent =
        numericAgencyFee <= 100
          ? numericAgencyFee
          : Math.round((numericAgencyFee / (numericRent || 1)) * 100);
    }

    let legalFeePercent = 0;
    if (numericLegalFee > 0) {
      legalFeePercent =
        numericLegalFee <= 100
          ? numericLegalFee
          : Math.round((numericLegalFee / (numericRent || 1)) * 100);
    }

    const payload = {
      apartment_listing: {
        status: "for_rent",
        price: numericRent,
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
        property_description: `Newly listed ${category} in ${area}, ${city}, ${location.stateName}. Features ${waterSystem}, ${hoursOfLight} power supply, and ${compound} compound.`,
        images: {
          main: uploadedImages[0],
          gallery: uploadedImages.slice(1),
        },
        apartment_specifications: {
          apartment_type: category.toLowerCase().includes("self")
            ? "self_contain"
            : "flat",
          bedrooms:
            parseInt(bedrooms, 10) || (category.includes("Self") ? 1 : 2),
          bathrooms: parseInt(bathrooms, 10) || 1,
          is_serviced: hasModernFacilities,
          is_furnished: isFurnished,
          has_parking: hasParking,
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

    try {
      console.log(
        "[Posting Property Listing to Backend API]:",
        JSON.stringify(payload, null, 2),
      );
      const res = await createProperty(payload).unwrap();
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

      const newProperty: Property = {
        id: (createdItem as any)?.id || Date.now().toString(),
        title: `${category} at ${area}`,
        price: rent,
        description:
          (createdItem as any)?.property_description ||
          `Newly listed ${category} in ${area}, ${city}, ${location.stateName}.`,
        location: `${area}, ${city}, ${location.stateName}`,
        agentName: currentUserName,
        agentAvatar: currentUserAvatar,
        agentPhone: currentUserPhone,
        timePosted: "Just now",
        imageCount: uploadedImages.length,
        imageUrl: uploadedImages[0],
        images: uploadedImages,
        bedrooms: parseInt(bedrooms, 10) || (category.includes("Self") ? 1 : 2),
        bathrooms: parseInt(bathrooms, 10) || 1,
        powerSupply: hoursOfLight,
        amenities: [
          isFurnished ? "Furnished" : "Unfurnished",
          hasParking ? "Parking Space" : "No Parking",
          isFenced ? "Fenced Compound" : "",
          hasSecurityGuard ? "Security Guard" : "",
          hasModernFacilities ? "Modern Facilities" : "",
          waterSystem,
          compound,
          "Prepaid Meter",
        ].filter(Boolean),
      };

      dispatch(addProperty(newProperty));
      modal.success({
        title: "Success",
        message: res?.message || "",
      });
      router.back();
    } catch (err: any) {
      console.error("[API Create Property Error]:", err);
      const errorMessage = err.message;
      modal.error({
        title: "Error",
        message: errorMessage,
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
  };
}
