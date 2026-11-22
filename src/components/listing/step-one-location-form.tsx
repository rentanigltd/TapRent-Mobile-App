import { LocationPicker } from "@/components/ui/location-picker";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { ListingStatus, ListingType } from "@/types/property";
import Ionicons from "@react-native-vector-icons/ionicons";
import React from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

interface StepOneLocationFormProps {
  listingType?: ListingType;
  setListingType?: (type: ListingType) => void;
  listingStatus?: ListingStatus;
  setListingStatus?: (status: ListingStatus) => void;
  category: string;
  setCategory: (val: string) => void;
  city: string;
  setCity: (val: string) => void;
  area: string;
  setArea: (val: string) => void;
  street: string;
  setStreet: (val: string) => void;
  nearestBusStop: string;
  setNearestBusStop: (val: string) => void;
  houseNumber: string;
  setHouseNumber: (val: string) => void;
  propertyDescription?: string;
  setPropertyDescription?: (val: string) => void;
  maxDescriptionLength?: number;
  stateName: string;
  statesList: any[];
  isLoadingStates: boolean;
  handleStateSelect: (state: any) => void;
  lga: string;
  lgasList: any[];
  isLoadingLgas: boolean;
  setLga: (lga: any) => void;
  onNextStep: () => void;
}

const LISTING_TYPE_OPTIONS: {
  type: ListingType;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  hint: string;
}[] = [
  {
    type: "apartment",
    label: "Apartment",
    icon: "business-outline",
    hint: "Flats & Self-contains",
  },
  {
    type: "house",
    label: "House",
    icon: "home-outline",
    hint: "Duplexes & Bungalows",
  },
  {
    type: "land",
    label: "Land / Plot",
    icon: "map-outline",
    hint: "Plots & Acreages",
  },
  {
    type: "commercial",
    label: "Commercial",
    icon: "storefront-outline",
    hint: "Shops & Plazas",
  },
  {
    type: "office",
    label: "Office Space",
    icon: "briefcase-outline",
    hint: "Suites & Coworking",
  },
  {
    type: "warehouse",
    label: "Warehouse",
    icon: "cube-outline",
    hint: "Storage & Industrial",
  },
];

const SUBTYPES_BY_LISTING_TYPE: Record<ListingType, string[]> = {
  apartment: [
    "Self-contain",
    "Studio Apartment",
    "1 Bedroom Flat",
    "2 Bedroom Flat",
    "3 Bedroom Flat",
    "Penthouse",
    "Maisonette",
    "Flat / Apartment",
  ],
  house: [
    "Fully Detached Duplex",
    "Semi-Detached Duplex",
    "Terraced Duplex",
    "Detached Bungalow",
    "Semi-Detached Bungalow",
    "Townhouse / Villa",
  ],
  land: [
    "Residential Land / Plot",
    "Commercial Land",
    "Mixed-Use Land",
    "Industrial Land",
    "Agricultural Land",
  ],
  commercial: [
    "Commercial Retail Shop",
    "Plaza Complex Unit",
    "Shopping Mall Unit",
    "Car / Auto Showroom",
    "Event Center / Hall",
    "Restaurant & Bar Space",
    "Hospitality / Hotel Facility",
  ],
  office: [
    "Open Plan Office Floor",
    "Private Office Suite",
    "Serviced Executive Office",
    "Shared Coworking Desk",
    "Entire Commercial Building",
  ],
  warehouse: [
    "Storage & Distribution Warehouse",
    "Industrial Manufacturing Facility",
    "Cold Storage Warehouse",
    "Logistics & Transit Hub",
    "Open Storage Yard",
  ],
};

const STATUS_OPTIONS: { label: string; value: ListingStatus }[] = [
  { label: "For Rent", value: "for_rent" },
  { label: "For Sale", value: "for_sale" },
  { label: "Lease", value: "lease" },
  { label: "Short Let", value: "short_let" },
];

export function StepOneLocationForm({
  listingType = "apartment",
  setListingType,
  listingStatus = "for_rent",
  setListingStatus,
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
  propertyDescription = "",
  setPropertyDescription,
  maxDescriptionLength = 500,
  stateName,
  statesList,
  isLoadingStates,
  handleStateSelect,
  lga,
  lgasList,
  isLoadingLgas,
  setLga,
  onNextStep,
}: StepOneLocationFormProps) {
  const baseSubtypes = SUBTYPES_BY_LISTING_TYPE[listingType] || SUBTYPES_BY_LISTING_TYPE.apartment;
  const currentSubtypes =
    category && !baseSubtypes.includes(category)
      ? [category, ...baseSubtypes]
      : baseSubtypes;

  const handleTypeSelect = (selectedType: ListingType) => {
    setListingType?.(selectedType);
    const defaultSub = SUBTYPES_BY_LISTING_TYPE[selectedType]?.[0] || "Property";
    setCategory(defaultSub);
  };

  return (
    <View style={styles.formContainer}>
      {/* 1. SELECT LISTING TYPE (6-CARD GRID) */}
      <View style={styles.sectionHeaderRow}>
        <View style={styles.headerIconBg}>
          <Ionicons name="grid-outline" size={16} color={Palette.primary.darkGreen} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.formSectionHeading}>Property Type & Listing Purpose</Text>
          <Text style={styles.sectionSubtext}>Select the category that matches your listing</Text>
        </View>
      </View>

      <View style={styles.typeGrid}>
        {LISTING_TYPE_OPTIONS.map((item) => {
          const isSelected = listingType === item.type;
          return (
            <TouchableOpacity
              key={item.type}
              style={[styles.typeCard, isSelected && styles.typeCardActive]}
              onPress={() => handleTypeSelect(item.type)}
              activeOpacity={0.8}
            >
              <View style={[styles.typeIconWrapper, isSelected && styles.typeIconWrapperActive]}>
                <Ionicons
                  name={item.icon}
                  size={20}
                  color={isSelected ? Palette.neutrals.white : Palette.primary.darkGreen}
                />
              </View>
              <Text style={[styles.typeLabel, isSelected && styles.typeLabelActive]}>
                {item.label}
              </Text>
              <Text style={[styles.typeHint, isSelected && styles.typeHintActive]} numberOfLines={1}>
                {item.hint}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 2. LISTING PURPOSE (FOR RENT / FOR SALE / LEASE / SHORT LET) */}
      <View style={styles.statusSection}>
        <Text style={styles.label}>Listing Purpose</Text>
        <View style={styles.statusChipsRow}>
          {STATUS_OPTIONS.map((statusOpt) => {
            const isSelected = listingStatus === statusOpt.value;
            return (
              <TouchableOpacity
                key={statusOpt.value}
                style={[styles.statusChip, isSelected && styles.statusChipActive]}
                onPress={() => setListingStatus?.(statusOpt.value)}
                activeOpacity={0.8}
              >
                <Text style={[styles.statusChipText, isSelected && styles.statusChipTextActive]}>
                  {statusOpt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 3. DYNAMIC SUBTYPE / SUBCATEGORY SELECTOR */}
      <View style={styles.row}>
        <View style={styles.fieldFull}>
          <LocationPicker
            label={`${listingType.charAt(0).toUpperCase() + listingType.slice(1)} Sub-Type`}
            placeholder={`Select ${listingType} sub-type`}
            value={category}
            options={currentSubtypes}
            onSelect={setCategory}
          />
        </View>
      </View>

      {/* 4. LOCATION DETAILS SECTION */}
      <View style={[styles.sectionHeaderRow, { marginTop: SpacingScale.sm }]}>
        <View style={styles.headerIconBg}>
          <Ionicons name="location-outline" size={16} color={Palette.primary.darkGreen} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.formSectionHeading}>Location & Address Details</Text>
          <Text style={styles.sectionSubtext}>Accurate location helps clients find your listing</Text>
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <LocationPicker
            label="State"
            placeholder="Select State"
            value={stateName}
            options={statesList}
            isLoading={isLoadingStates}
            onSelect={handleStateSelect}
          />
        </View>
        <View style={styles.fieldHalf}>
          <LocationPicker
            label="LGA"
            placeholder="Select LGA"
            value={lga}
            options={lgasList}
            isLoading={isLoadingLgas}
            onSelect={setLga}
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>City / Town</Text>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="e.g. Ikeja, Ibadan"
            placeholderTextColor="#9CA3AF"
          />
        </View>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>Area / Neighborhood *</Text>
          <TextInput
            style={styles.input}
            value={area}
            onChangeText={setArea}
            placeholder="e.g. Lekki Phase 1"
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>Street Name</Text>
          <TextInput
            style={styles.input}
            value={street}
            onChangeText={setStreet}
            placeholder="e.g. Admiralty Way"
            placeholderTextColor="#9CA3AF"
          />
        </View>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>House / Plot Number</Text>
          <TextInput
            style={styles.input}
            value={houseNumber}
            onChangeText={setHouseNumber}
            placeholder="e.g. 14B or Plot 5"
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.fieldFull}>
          <Text style={styles.label}>Nearest Bus Stop / Landmark</Text>
          <TextInput
            style={styles.input}
            value={nearestBusStop}
            onChangeText={setNearestBusStop}
            placeholder="e.g. Near Ebeano Supermarket"
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      {/* 5. PROPERTY DESCRIPTION (M-01) */}
      {setPropertyDescription && (
        <View style={styles.descriptionSection}>
          <View style={styles.descriptionHeaderRow}>
            <Text style={styles.label}>Property Description</Text>
            <Text
              style={[
                styles.charCounter,
                propertyDescription.length >= maxDescriptionLength &&
                  styles.charCounterLimit,
              ]}
            >
              {propertyDescription.length}/{maxDescriptionLength}
            </Text>
          </View>
          <TextInput
            style={styles.descriptionInput}
            value={propertyDescription}
            onChangeText={(text) =>
              setPropertyDescription(text.slice(0, maxDescriptionLength))
            }
            placeholder="Describe key highlights, access roads, utilities, or terms..."
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={4}
            maxLength={maxDescriptionLength}
            textAlignVertical="top"
          />
          <Text style={styles.descriptionHelper}>
            Leave blank to auto-generate a summary from your property specs. Property title is generated from property type and area.
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.postBtn}
        onPress={onNextStep}
        activeOpacity={0.85}
      >
        <Text style={styles.postBtnText}>Proceed to Features & Pricing</Text>
        <Ionicons name="arrow-forward" size={18} color={Palette.neutrals.white} style={{ marginLeft: 6 }} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    paddingBottom: SpacingScale.xs + 2,
    marginBottom: 2,
  },
  headerIconBg: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  formSectionHeading: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  sectionSubtext: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  typeGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  typeCard: {
    width: "31.5%",
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#E5E7EB",
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  typeCardActive: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
    shadowColor: Palette.primary.darkGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  typeIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  typeIconWrapperActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  typeLabel: {
    fontSize: 12,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    textAlign: "center",
  },
  typeLabelActive: {
    color: Palette.primary.darkGreen,
  },
  typeHint: {
    fontSize: 9,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    textAlign: "center",
  },
  typeHintActive: {
    color: Palette.primary.forestGreen,
  },
  statusSection: {
    gap: 6,
  },
  statusChipsRow: {
    flexDirection: "row",
    gap: 6,
  },
  statusChip: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  statusChipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  statusChipText: {
    fontSize: 12,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  statusChipTextActive: {
    color: Palette.neutrals.white,
    fontFamily: "P700",
  },
  row: {
    flexDirection: "row",
    gap: SpacingScale.md,
  },
  fieldHalf: {
    flex: 1,
    gap: 4,
  },
  fieldFull: {
    flex: 1,
    gap: 4,
  },
  label: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  input: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 12,
    fontFamily: "P400",
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  descriptionSection: {
    gap: 6,
  },
  descriptionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  charCounter: {
    ...Typography.caption,
    fontFamily: "P500",
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  charCounterLimit: {
    color: Palette.semantic.error,
    fontFamily: "P700",
  },
  descriptionInput: {
    minHeight: 96,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: "P400",
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  descriptionHelper: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 11,
    lineHeight: 16,
  },
  postBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: SpacingScale.sm,
    shadowColor: Palette.primary.darkGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  postBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.white,
  },
});
