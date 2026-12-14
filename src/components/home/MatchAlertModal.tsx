import { LocationPicker } from "@/components/ui/location-picker";
import { getAmenitiesForCategory } from "@/constants/propertyAmenities";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { useLocationPicker } from "@/hooks/useLocationPicker";
import { useGetEntitlementsQuery } from "@/services/billingApi";
import {
  useCreateMatchAlertMutation,
  useDeleteMatchAlertMutation,
  useGetMatchAlertFilterOptionsQuery,
} from "@/services/matchAlertApi";
import {
  CreateMatchAlertPayload,
  MatchAlert,
  PropertyFeaturesCriteria,
} from "@/types/matchAlert";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

interface MatchAlertModalProps {
  visible: boolean;
  onClose: () => void;
  alertToEdit?: MatchAlert | null;
}

const CATEGORY_OPTIONS = [
  "House",
  "Land",
  "Apartment",
  "Duplex",
  "Commercial",
  "Office",
  "Warehouse",
  "Estate",
  "Others",
];

const LISTING_PURPOSE_OPTIONS = [
  { label: "Any", value: "" },
  { label: "For Rent", value: "for_rent" },
  { label: "For Sale", value: "for_sale" },
  { label: "Short Let", value: "short_let" },
  { label: "Lease", value: "lease" },
  { label: "Others", value: "others" },
];

const DEFAULT_AMENITIES = [
  "24/7 Security",
  "Borehole Water",
  "Swimming Pool",
  "Gym / Fitness Center",
  "CCTV Surveillance",
  "Dedicated Parking",
  "Fibre Optic Internet",
  "Prepaid Electricity Meter",
  "Estate Security Patrol",
  "Children Playground",
  "Elevator",
];

const FURNISHING_OPTIONS = [
  { label: "Any", value: "" },
  { label: "Unfurnished", value: "unfurnished" },
  { label: "Semi-Furnished", value: "semi_furnished" },
  { label: "Fully Furnished", value: "furnished" },
];

const BEDROOM_OPTIONS = [1, 2, 3, 4, 5];

const mapCategoryToListingType = (cat: string): string => {
  const lower = cat.toLowerCase();
  if (lower === "house") return "house";
  if (lower === "land") return "land";
  if (lower === "apartment") return "apartment";
  if (lower === "duplex") return "duplex";
  if (lower === "commercial") return "commercial";
  if (lower === "office") return "office";
  if (lower === "warehouse") return "warehouse";
  if (lower === "estate") return "estate";
  return "other";
};

export const MatchAlertModal: React.FC<MatchAlertModalProps> = ({
  visible,
  onClose,
  alertToEdit,
}) => {
  const router = useRouter();
  const { toast, modal } = useToast();
  const [createMatchAlert, { isLoading: isSaving }] =
    useCreateMatchAlertMutation();
  const [deleteMatchAlert] = useDeleteMatchAlertMutation();

  // Entitlement checking: determine whether user has TAPRENT Premium / Prime Access for match alerts
  const { data: entitlementsRes, refetch: refetchEntitlements } =
    useGetEntitlementsQuery(undefined, {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
    });

  useEffect(() => {
    if (visible) {
      refetchEntitlements();
    }
  }, [visible, refetchEntitlements]);

  const entitlements: any[] = Array.isArray(entitlementsRes)
    ? entitlementsRes
    : Array.isArray((entitlementsRes as any)?.data)
      ? (entitlementsRes as any).data
      : [];
  const hasActiveMatchOrPrime = entitlements.some(
    (e: any) =>
      (e.service_code === "match_alerts" || e.service_code === "prime_access") &&
      (e.has_access || e.status === "active") &&
      e.status !== "expired" &&
      e.status !== "inactive"
  );
  const isSubscriberTier = Boolean(
    hasActiveMatchOrPrime || alertToEdit?.is_subscribed_tier
  );

  const {
    stateName: preferredState,
    lga: preferredLga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
    setLga: setPreferredLga,
  } = useLocationPicker("");

  const [selectedCategory, setSelectedCategory] = useState("Apartment");
  const [selectedPurpose, setSelectedPurpose] = useState<string>("");
  const [city, setCity] = useState("");
  const [minBudget, setMinBudget] = useState("");
  const [maxBudget, setMaxBudget] = useState("");
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [selectedBedrooms, setSelectedBedrooms] = useState<number | null>(null);
  const [selectedBathrooms, setSelectedBathrooms] = useState<number | null>(null);
  const [selectedFurnishing, setSelectedFurnishing] = useState<string>("");
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const scrollViewRef = useRef<ScrollView>(null);
  const { height: windowHeight } = useWindowDimensions();

  // Dynamic filter options from server matching listing_type
  const activeListingType = mapCategoryToListingType(selectedCategory);
  const { data: filterOptionsRes } = useGetMatchAlertFilterOptionsQuery(
    { listing_type: activeListingType },
    { skip: !visible }
  );

  const filterOptions = filterOptionsRes?.data;
  const availableAmenities = React.useMemo(() => {
    if (filterOptions?.amenities && filterOptions.amenities.length > 0) {
      return filterOptions.amenities;
    }
    return getAmenitiesForCategory(selectedCategory);
  }, [filterOptions?.amenities, selectedCategory]);

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow",
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide",
      () => {
        setKeyboardHeight(0);
      }
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!visible) {
      setKeyboardHeight(0);
    } else if (alertToEdit) {
      if (alertToEdit.state) handleStateSelect(alertToEdit.state);
      if (alertToEdit.lga) setPreferredLga(alertToEdit.lga);
      if (alertToEdit.listing_type) {
        const catFormatted =
          alertToEdit.listing_type.charAt(0).toUpperCase() +
          alertToEdit.listing_type.slice(1);
        setSelectedCategory(catFormatted);
      }
      setCity(alertToEdit.city || alertToEdit.neighborhood || "");
      setSelectedPurpose(alertToEdit.listing_purpose || alertToEdit.status || "");
      setMinBudget(alertToEdit.min_price ? String(alertToEdit.min_price) : "");
      setMaxBudget(alertToEdit.max_price ? String(alertToEdit.max_price) : "");
      setSelectedAmenities(alertToEdit.amenities || []);
      if (alertToEdit.property_features?.min_bedrooms) {
        setSelectedBedrooms(alertToEdit.property_features.min_bedrooms);
      } else {
        setSelectedBedrooms(null);
      }
      if (alertToEdit.property_features?.min_bathrooms) {
        setSelectedBathrooms(alertToEdit.property_features.min_bathrooms);
      } else {
        setSelectedBathrooms(null);
      }
      if (alertToEdit.property_features?.furnishing) {
        setSelectedFurnishing(alertToEdit.property_features.furnishing);
      } else {
        setSelectedFurnishing("");
      }
    } else {
      // Reset form on clean open
      setCity("");
      setSelectedPurpose("");
      setMinBudget("");
      setMaxBudget("");
      setSelectedAmenities([]);
      setSelectedBedrooms(null);
      setSelectedBathrooms(null);
      setSelectedFurnishing("");
    }
  }, [visible, alertToEdit]);

  const maxSheetHeight =
    keyboardHeight > 0
      ? Math.max(
        windowHeight -
        keyboardHeight -
        (Platform.OS === "android" ? 24 : 44),
        260
      )
      : windowHeight * 0.88;

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((a) => a !== amenity)
        : [...prev, amenity]
    );
  };

  const handlePromptUpgrade = () => {
    modal.info({
      title: "TAPRENT Premium Feature",
      message:
        "Granular filters including price range bounds (Min & Max), neighborhood search, bedroom count, furnishing, and amenities require a TAPRENT Premium subscription.",
      confirmLabel: "Upgrade to Premium",
      cancelLabel: "Not Now",
      onConfirm: () => {
        onClose();
        router.push({
          pathname: "/(app)/profile/premium",
          params: { serviceCode: "match_alerts" },
        } as any);
      },
    });
  };

  const handleSaveAlert = async () => {
    if (!preferredState) {
      toast.error("Please select a State.");
      return;
    }
    if (!city.trim() && !preferredLga) {
      toast.error("Please enter a City or select an LGA.");
      return;
    }

    const listingType = mapCategoryToListingType(selectedCategory);
    const trimmedCity = city.trim();
    const locationParts = [trimmedCity, preferredLga, preferredState].filter(Boolean);
    const purposeLabel = LISTING_PURPOSE_OPTIONS.find((p) => p.value === selectedPurpose)?.label;
    const purposeSuffix = selectedPurpose && purposeLabel ? ` (${purposeLabel})` : "";
    const title = `${selectedCategory}${purposeSuffix} in ${locationParts.join(", ")}`;

    // Clean numeric price inputs
    const cleanMin = minBudget.replace(/[^0-9]/g, "");
    const cleanMax = maxBudget.replace(/[^0-9]/g, "");
    const minPriceNum = cleanMin ? Number(cleanMin) : undefined;
    const maxPriceNum = cleanMax ? Number(cleanMax) : undefined;

    if (minPriceNum && maxPriceNum && minPriceNum > maxPriceNum) {
      toast.error("Minimum budget cannot be greater than maximum budget.");
      return;
    }

    // Build payload: State + City (optional LGA) + Listing Purpose are available for all tiers
    const payload: CreateMatchAlertPayload = {
      title,
      state: preferredState,
      ...(trimmedCity ? { city: trimmedCity } : {}),
      ...(preferredLga ? { lga: preferredLga } : {}),
      listing_type: listingType,
      ...(selectedPurpose ? { listing_purpose: selectedPurpose } : {}),
    };

    if (isSubscriberTier) {
      if (trimmedCity) {
        payload.neighborhood = trimmedCity;
      }
      if (minPriceNum !== undefined) {
        payload.min_price = minPriceNum;
      }
      if (maxPriceNum !== undefined) {
        payload.max_price = maxPriceNum;
      }
      if (selectedAmenities.length > 0) {
        payload.amenities = selectedAmenities;
      }
      const features: PropertyFeaturesCriteria = {};
      if (selectedBedrooms !== null) {
        features.min_bedrooms = selectedBedrooms;
      }
      if (selectedBathrooms !== null) {
        features.min_bathrooms = selectedBathrooms;
      }
      if (selectedFurnishing) {
        features.furnishing = selectedFurnishing;
      }
      if (Object.keys(features).length > 0) {
        payload.property_features = features;
      }
    }

    try {
      if (alertToEdit) {
        // Safe non-destructive update: create replacement first, clean up old alert upon success
        try {
          await createMatchAlert(payload).unwrap();
          await deleteMatchAlert(alertToEdit.id).unwrap().catch(() => { });
        } catch (createErr: any) {
          const errMsg = (
            createErr?.data?.message ||
            createErr?.data?.error ||
            ""
          ).toLowerCase();
          const isLimitErr =
            createErr?.status === 403 &&
            (errMsg.includes("limit") || errMsg.includes("free accounts"));

          if (isLimitErr) {
            // Free account limit (1 active alert): perform atomic replacement with fallback restoration
            await deleteMatchAlert(alertToEdit.id).unwrap();
            try {
              await createMatchAlert(payload).unwrap();
            } catch (secondErr) {
              // Restore old alert if second creation fails
              const rollbackPayload: CreateMatchAlertPayload = {
                title: alertToEdit.title,
                state: alertToEdit.state,
                lga: alertToEdit.lga,
                listing_type: alertToEdit.listing_type,
                neighborhood: alertToEdit.neighborhood,
                min_price: alertToEdit.min_price,
                max_price: alertToEdit.max_price,
                amenities: alertToEdit.amenities,
                property_features: alertToEdit.property_features,
              };
              await createMatchAlert(rollbackPayload)
                .unwrap()
                .catch(() => { });
              throw secondErr;
            }
          } else {
            throw createErr;
          }
        }
      } else {
        await createMatchAlert(payload).unwrap();
      }

      modal.success({
        title: "Success",
        message: alertToEdit
          ? "Match Alert updated successfully!"
          : "Match Alert created! You will be notified when matching listings are posted.",
      });
      onClose();
    } catch (err: any) {
      const status = err?.status;
      const errorMsg =
        err?.data?.message ||
        err?.data?.error ||
        "Failed to save match alert";
      const lowerMsg = errorMsg.toLowerCase();

      if (
        status === 403 ||
        lowerMsg.includes("free accounts") ||
        lowerMsg.includes("limit") ||
        lowerMsg.includes("premium")
      ) {
        if (
          lowerMsg.includes("advanced") ||
          lowerMsg.includes("filter") ||
          lowerMsg.includes("price bounds")
        ) {
          modal.info({
            title: "Premium Feature Required",
            message:
              "Advanced filters (price bounds, amenities, detailed features, neighborhood) require a TAPRENT Premium subscription.",
            confirmLabel: "Upgrade to Premium",
            cancelLabel: "Dismiss",
            onConfirm: () => {
              onClose();
              router.push({
                pathname: "/(app)/profile/premium",
                params: { serviceCode: "match_alerts" },
              } as any);
            },
          });
        } else {
          modal.info({
            title: "Match Alert Limit Reached",
            message:
              "Free accounts can have 1 active match alert. You can manage or delete existing alerts in My Alerts, or upgrade to TAPRENT Premium for up to 10 alerts.",
            confirmLabel: "View My Alerts",
            cancelLabel: "Upgrade Now",
            onConfirm: () => {
              onClose();
              router.push("/(app)/tenant/match-alerts");
            },
            onCancel: () => {
              onClose();
              router.push({
                pathname: "/(app)/profile/premium",
                params: { serviceCode: "match_alerts" },
              } as any);
            },
          });
        }
      } else {
        modal.error({
          title: "Error",
          message: errorMsg,
        });
      }
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={() => {
        Keyboard.dismiss();
        onClose();
      }}
    >
      <TouchableOpacity
        style={[
          styles.modalOverlay,
          Platform.OS === "android" &&
          keyboardHeight > 0 && { paddingBottom: keyboardHeight },
        ]}
        activeOpacity={1}
        onPress={() => {
          Keyboard.dismiss();
          onClose();
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardContainer}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={[styles.modalSheet, { maxHeight: maxSheetHeight }]}
            onPress={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.titleRow}>
                <Ionicons
                  name="notifications-outline"
                  size={22}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.title}>
                  {alertToEdit ? "Edit Match Alert" : "Create Match Alert"}
                </Text>
              </View>

              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
              >
                <TouchableOpacity
                  onPress={() => {
                    Keyboard.dismiss();
                    onClose();
                    router.push("/(app)/tenant/match-alerts");
                  }}
                  style={styles.manageAlertsBtn}
                  activeOpacity={0.75}
                >
                  <Ionicons
                    name="list-outline"
                    size={15}
                    color={Palette.primary.darkGreen}
                  />
                  <Text style={styles.manageAlertsBtnText}>My Alerts</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    Keyboard.dismiss();
                    onClose();
                  }}
                  style={styles.closeBtn}
                >
                  <Ionicons
                    name="close"
                    size={22}
                    color={Palette.neutrals.ink}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Info Banner Tooltip */}
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                <Text style={{ fontFamily: "P700" }}>How it works: </Text>
                Save your location and preferences. TAPRENT will automatically
                send instant push and email alerts the moment a matching
                property is listed!
              </Text>
            </View>

            <ScrollView
              ref={scrollViewRef}
              style={styles.formScroll}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Preferred State & City (with Optional LGA) */}
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <LocationPicker
                    label="State"
                    placeholder="Select State"
                    value={preferredState}
                    options={statesList}
                    isLoading={isLoadingStates}
                    onSelect={handleStateSelect}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>City / Area</Text>
                  <TextInput
                    style={styles.input}
                    value={city}
                    onChangeText={setCity}
                    placeholder="e.g. Lekki, Wuse, Ikeja"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>

              <LocationPicker
                label="LGA (Optional)"
                placeholder="Select LGA (optional)"
                value={preferredLga}
                options={lgasList}
                isLoading={isLoadingLgas}
                onSelect={setPreferredLga}
              />

              {/* Property Purpose (For Rent, For Sale, Short Let, Lease, Others) */}
              <Text style={styles.fieldLabel}>Property Purpose</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryWrap}
              >
                {LISTING_PURPOSE_OPTIONS.map((purpose) => {
                  const isSelected = selectedPurpose === purpose.value;
                  return (
                    <TouchableOpacity
                      key={purpose.label}
                      style={[
                        styles.catChip,
                        isSelected && styles.catChipActive,
                      ]}
                      onPress={() => setSelectedPurpose(purpose.value)}
                    >
                      <Text
                        style={[
                          styles.catChipText,
                          isSelected && styles.catChipTextActive,
                        ]}
                      >
                        {purpose.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Target Category */}
              <Text style={styles.fieldLabel}>Property Category</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryWrap}
              >
                {CATEGORY_OPTIONS.map((cat) => {
                  const isSelected = selectedCategory === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[
                        styles.catChip,
                        isSelected && styles.catChipActive,
                      ]}
                      onPress={() => setSelectedCategory(cat)}
                    >
                      <Text
                        style={[
                          styles.catChipText,
                          isSelected && styles.catChipTextActive,
                        ]}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              {/* Advanced Filters Section */}
              <View style={styles.sectionDivider} />

              <View style={styles.advancedSectionHeader}>
                <View style={styles.advancedTitleRow}>
                  <Text style={styles.sectionTitle}>Advanced Filters</Text>
                  {isSubscriberTier ? (
                    <View style={styles.unlockedBadge}>
                      <Ionicons
                        name="ribbon-outline"
                        size={12}
                        color={Palette.accent.darkGold}
                      />
                      <Text style={styles.unlockedBadgeText}>
                        Premium Unlocked
                      </Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.lockedBadge}
                      onPress={handlePromptUpgrade}
                      activeOpacity={0.7}
                    >
                      <Ionicons
                        name="lock-closed"
                        size={11}
                        color={Palette.accent.gold}
                      />
                      <Text style={styles.lockedBadgeText}>TAPRENT Premium</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {isSubscriberTier ? (
                // Subscriber Active Advanced Controls
                <View style={styles.advancedControlsWrap}>
                  {/* Price Bounds: Min & Max Annual Budget */}
                  <Text style={styles.fieldLabel}>Annual Budget Range (₦)</Text>
                  <View style={styles.row}>
                    <View style={{ flex: 1 }}>
                      <TextInput
                        style={styles.input}
                        value={minBudget}
                        onChangeText={setMinBudget}
                        placeholder="Min (e.g. 1,000,000)"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="numeric"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <TextInput
                        style={styles.input}
                        value={maxBudget}
                        onChangeText={setMaxBudget}
                        placeholder="Max (e.g. 4,500,000)"
                        placeholderTextColor="#9CA3AF"
                        keyboardType="numeric"
                      />
                    </View>
                  </View>

                  {/* Bedrooms & Furnishing (Hidden for Land) */}
                  {selectedCategory !== 'Land' && (
                    <>
                      <Text style={styles.fieldLabel}>Bedrooms</Text>
                      <View style={styles.pillRow}>
                        <TouchableOpacity
                          style={[
                            styles.bedroomPill,
                            selectedBedrooms === null && styles.bedroomPillActive,
                          ]}
                          onPress={() => setSelectedBedrooms(null)}
                        >
                          <Text
                            style={[
                              styles.bedroomPillText,
                              selectedBedrooms === null &&
                              styles.bedroomPillTextActive,
                            ]}
                          >
                            Any
                          </Text>
                        </TouchableOpacity>
                        {BEDROOM_OPTIONS.map((num) => {
                          const isBedActive = selectedBedrooms === num;
                          return (
                            <TouchableOpacity
                              key={num}
                              style={[
                                styles.bedroomPill,
                                isBedActive && styles.bedroomPillActive,
                              ]}
                              onPress={() =>
                                setSelectedBedrooms(isBedActive ? null : num)
                              }
                            >
                              <Text
                                style={[
                                  styles.bedroomPillText,
                                  isBedActive && styles.bedroomPillTextActive,
                                ]}
                              >
                                {num}
                                {num === 5 ? "+" : ""}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>

                      <Text style={styles.fieldLabel}>Bathrooms</Text>
                      <View style={styles.pillRow}>
                        <TouchableOpacity
                          style={[
                            styles.bedroomPill,
                            selectedBathrooms === null && styles.bedroomPillActive,
                          ]}
                          onPress={() => setSelectedBathrooms(null)}
                        >
                          <Text
                            style={[
                              styles.bedroomPillText,
                              selectedBathrooms === null &&
                              styles.bedroomPillTextActive,
                            ]}
                          >
                            Any
                          </Text>
                        </TouchableOpacity>
                        {BEDROOM_OPTIONS.map((num) => {
                          const isBathActive = selectedBathrooms === num;
                          return (
                            <TouchableOpacity
                              key={`bath-${num}`}
                              style={[
                                styles.bedroomPill,
                                isBathActive && styles.bedroomPillActive,
                              ]}
                              onPress={() =>
                                setSelectedBathrooms(isBathActive ? null : num)
                              }
                            >
                              <Text
                                style={[
                                  styles.bedroomPillText,
                                  isBathActive && styles.bedroomPillTextActive,
                                ]}
                              >
                                {num}
                                {num === 5 ? "+" : ""}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>

                      {/* Furnishing Status */}
                      <Text style={styles.fieldLabel}>Furnishing</Text>
                      <View style={styles.pillRow}>
                        {FURNISHING_OPTIONS.map((f) => {
                          const isFurnActive = selectedFurnishing === f.value;
                          return (
                            <TouchableOpacity
                              key={f.value}
                              style={[
                                styles.bedroomPill,
                                isFurnActive && styles.bedroomPillActive,
                              ]}
                              onPress={() => setSelectedFurnishing(f.value)}
                            >
                              <Text
                                style={[
                                  styles.bedroomPillText,
                                  isFurnActive && styles.bedroomPillTextActive,
                                ]}
                              >
                                {f.label}
                              </Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </>
                  )}

                  {/* Amenities */}
                  <Text style={styles.fieldLabel}>Amenities & Features</Text>
                  <View style={styles.amenityWrap}>
                    {availableAmenities.map((amenity) => {
                      const isAmenityActive =
                        selectedAmenities.includes(amenity);
                      return (
                        <TouchableOpacity
                          key={amenity}
                          style={[
                            styles.amenityChip,
                            isAmenityActive && styles.amenityChipActive,
                          ]}
                          onPress={() => toggleAmenity(amenity)}
                        >
                          <Ionicons
                            name={
                              isAmenityActive
                                ? "checkmark-circle"
                                : "add-circle-outline"
                            }
                            size={14}
                            color={
                              isAmenityActive
                                ? Palette.neutrals.white
                                : Palette.neutrals.charcoal
                            }
                          />
                          <Text
                            style={[
                              styles.amenityChipText,
                              isAmenityActive && styles.amenityChipTextActive,
                            ]}
                          >
                            {amenity}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              ) : (
                // Free Tier Teaser Card
                <TouchableOpacity
                  style={styles.premiumTeaserCard}
                  activeOpacity={0.85}
                  onPress={handlePromptUpgrade}
                >
                  <View style={styles.teaserLeft}>
                    <View style={styles.teaserIconCircle}>
                      <Ionicons
                        name="sparkles"
                        size={18}
                        color={Palette.accent.gold}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.teaserTitle}>
                        Unlock Granular Matching Filters
                      </Text>
                      <Text style={styles.teaserSubtitle}>
                        Price bounds (Min/Max), Neighborhoods, Bedrooms,
                        Furnishing, and Amenities (24/7 Power, Borehole, Pool)
                        require TAPRENT Premium.
                      </Text>
                    </View>
                  </View>

                  <View style={styles.teaserBtn}>
                    <Text style={styles.teaserBtnText}>Upgrade</Text>
                    <Ionicons
                      name="chevron-forward"
                      size={14}
                      color={Palette.accent.darkGold}
                    />
                  </View>
                </TouchableOpacity>
              )}

              {/* Save Button */}
              <TouchableOpacity
                style={styles.saveBtn}
                activeOpacity={0.85}
                onPress={handleSaveAlert}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Match Preference</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </TouchableOpacity>
        </KeyboardAvoidingView>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  keyboardContainer: {
    width: "100%",
    justifyContent: "flex-end",
  },
  modalSheet: {
    width: "100%",
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SpacingScale.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SpacingScale.md,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  closeBtn: {
    padding: 4,
  },
  manageAlertsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  manageAlertsBtnText: {
    fontSize: 12,
    fontFamily: "P600",
    color: Palette.primary.darkGreen,
  },
  infoBox: {
    backgroundColor: "#FEF3C7",
    borderRadius: 12,
    padding: SpacingScale.md,
    flexDirection: "row",
    gap: 10,
    marginBottom: SpacingScale.md,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  infoText: {
    ...Typography.bodyS,
    fontFamily: "P400",
    color: "#92400E",
    flex: 1,
    fontSize: 12.5,
    lineHeight: 18,
  },
  formScroll: {
    flexShrink: 1,
    marginBottom: SpacingScale.xs,
  },
  scrollContent: {
    paddingBottom: SpacingScale.xl,
  },
  fieldLabel: {
    ...Typography.caption,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    marginBottom: 6,
    marginTop: 10,
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  input: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 12,
    ...Typography.bodyS,
    fontFamily: "P500",
    color: Palette.neutrals.ink,
  },
  categoryWrap: {
    flexDirection: "row",
    gap: 8,
    paddingVertical: 4,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  catChipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  catChipText: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  catChipTextActive: {
    color: Palette.neutrals.white,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 14,
  },
  advancedSectionHeader: {
    marginBottom: 8,
  },
  advancedTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  unlockedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Palette.accent.paleGold,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.accent.gold,
  },
  unlockedBadgeText: {
    fontSize: 11,
    fontFamily: "P700",
    color: Palette.accent.darkGold,
  },
  lockedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  lockedBadgeText: {
    fontSize: 11,
    fontFamily: "P700",
    color: "#B45309",
  },
  advancedControlsWrap: {
    gap: 2,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginVertical: 4,
  },
  bedroomPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  bedroomPillActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  bedroomPillText: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  bedroomPillTextActive: {
    color: Palette.neutrals.white,
  },
  amenityWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginVertical: 4,
  },
  amenityChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  amenityChipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  amenityChipText: {
    fontSize: 11.5,
    fontFamily: "P500",
    color: Palette.neutrals.ink,
  },
  amenityChipTextActive: {
    color: Palette.neutrals.white,
    fontFamily: "P600",
  },
  premiumTeaserCard: {
    backgroundColor: "#FFFBEB",
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: "#FDE68A",
    marginVertical: 8,
    gap: 10,
  },
  teaserLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  teaserIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
  },
  teaserTitle: {
    ...Typography.caption,
    fontFamily: "P700",
    color: "#92400E",
    fontSize: 13,
    marginBottom: 2,
  },
  teaserSubtitle: {
    ...Typography.caption,
    fontFamily: "P400",
    color: "#B45309",
    fontSize: 11.5,
    lineHeight: 16,
  },
  teaserBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-end",
    gap: 4,
    backgroundColor: Palette.accent.paleGold,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.accent.gold,
  },
  teaserBtnText: {
    fontSize: 11.5,
    fontFamily: "P700",
    color: Palette.accent.darkGold,
  },
  saveBtn: {
    marginTop: SpacingScale.xl,
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.white,
  },
});
