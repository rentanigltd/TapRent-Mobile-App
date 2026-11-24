import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  Typography,
} from "@/constants/theme";
import { InspectionSlot } from "@/types/inspection";
import { ListingStatus, ListingType } from "@/types/property";
import {
  DraftInspectionSlotConfig,
  summarizeDraftSlotConfig,
  summarizeSlotOverview,
} from "@/utils/listingSlots";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export interface StepThreePreviewProps {
  isLandlord: boolean;
  listingType?: ListingType;
  listingStatus?: ListingStatus;
  currentUserName: string;
  currentUserPhone: string;
  currentUserAvatar?: string;
  uploadedImages: string[];
  category: string;
  stateName: string;
  lga?: string;
  city?: string;
  area: string;
  street?: string;
  houseNumber?: string;
  nearestBusStop?: string;
  propertyDescription?: string;
  // Residential
  hasModernFacilities: boolean;
  isStoreyBuilding: boolean;
  stories?: string;
  bedrooms?: string;
  bathrooms?: string;
  isFurnished?: boolean;
  hasParking?: boolean;
  isFenced?: boolean;
  hasSecurityGuard?: boolean;
  compound?: string;
  waterSystem?: string;
  hoursOfLight?: string;
  hasSwimmingPool?: boolean;
  hasBq?: boolean;
  // Land
  landSizeSqm?: string;
  plotsCount?: string;
  titleType?: string;
  topography?: string;
  zoning?: string;
  estateName?: string;
  isCornerPiece?: boolean;
  roadAccess?: string;
  // Commercial
  floorAreaSqm?: string;
  layoutType?: string;
  hasMainRoadFrontage?: boolean;
  footTrafficLevel?: string;
  pricingModel?: string;
  // Office
  workstationCapacity?: string;
  meetingRooms?: string;
  internetInfra?: string;
  hasElevator?: boolean;
  // Warehouse
  totalCoveredAreaSqm?: string;
  clearCeilingHeight?: string;
  loadingDocksCount?: string;
  hasThreePhasePower?: boolean;
  trailerParkingSpaces?: string;
  roadAccessType?: string;
  // Financials
  rent: string;
  agencyFee?: string;
  agentFee?: string;
  cautionFee: string;
  legalFee?: string;
  agreementFee?: string;
  utilityCost?: string;
  serviceCharge: string;
  inspectionFee: string;
  draftSlots?: readonly DraftInspectionSlotConfig[];
  persistedSlots?: readonly InspectionSlot[];
  onEditStep: (targetStep: 1 | 2) => void;
  onPostListing: () => void;
  isPostingApi: boolean;
  isEditMode?: boolean;
}

export function StepThreePreviewForm({
  isLandlord,
  isEditMode = false,
  listingType = "apartment",
  listingStatus = "for_rent",
  currentUserName,
  currentUserPhone,
  currentUserAvatar,
  uploadedImages,
  category,
  stateName,
  lga,
  city,
  area,
  street,
  houseNumber,
  nearestBusStop,
  propertyDescription = "",
  hasModernFacilities,
  isStoreyBuilding,
  stories = "1",
  bedrooms = "2",
  bathrooms = "1",
  isFurnished = false,
  hasParking = true,
  isFenced = true,
  hasSecurityGuard = false,
  compound,
  waterSystem,
  hoursOfLight,
  hasSwimmingPool = false,
  hasBq = false,
  // Land
  landSizeSqm = "600",
  plotsCount = "1",
  titleType = "c_of_o",
  topography = "dry_land",
  zoning = "residential",
  estateName = "",
  isCornerPiece = false,
  roadAccess = "tarred_road",
  // Commercial
  floorAreaSqm = "100",
  layoutType = "open_plan",
  hasMainRoadFrontage = true,
  footTrafficLevel = "high_density",
  pricingModel = "per_annum",
  // Office
  workstationCapacity = "12",
  meetingRooms = "1",
  internetInfra = "fiber_optic_ready",
  hasElevator = false,
  // Warehouse
  totalCoveredAreaSqm = "500",
  clearCeilingHeight = "8",
  loadingDocksCount = "2",
  hasThreePhasePower = true,
  trailerParkingSpaces = "4",
  roadAccessType = "paved_tarred_industrial_road",
  // Financials
  rent,
  agencyFee,
  agentFee,
  cautionFee,
  legalFee,
  agreementFee,
  utilityCost,
  serviceCharge,
  inspectionFee,
  draftSlots = [],
  persistedSlots = [],
  onEditStep,
  onPostListing,
  isPostingApi,
}: StepThreePreviewProps) {
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const slotOverview = summarizeSlotOverview(draftSlots, persistedSlots);

  const isSale = listingStatus === "for_sale";
  const effectiveAgencyFee = isLandlord
    ? "₦0 (Direct Listing)"
    : agencyFee || agentFee || "₦0";
  const effectiveLegalFee = legalFee || agreementFee || "₦0";
  const effectiveUtility = utilityCost || "₦0";

  // BigInt-safe numeric parser for large currency values
  const parseBigAmount = (val?: string): bigint => {
    if (!val) return 0n;
    const cleaned = val.replace(/[^0-9]/g, "");
    if (!cleaned) return 0n;
    try {
      return BigInt(cleaned);
    } catch {
      return 0n;
    }
  };

  const totalUpfrontBig =
    parseBigAmount(rent) +
    parseBigAmount(cautionFee) +
    (isLandlord ? 0n : parseBigAmount(agencyFee || agentFee)) +
    parseBigAmount(effectiveLegalFee) +
    parseBigAmount(serviceCharge) +
    parseBigAmount(effectiveUtility) +
    parseBigAmount(inspectionFee);

  const formatPriceDisplay = (val?: string | bigint): string => {
    if (val === undefined || val === null) return "₦0";
    const str = String(val).trim();
    if (!str || str === "0" || str === "0n" || str === "₦0") return "₦0";
    if (str.includes("Direct Listing")) return str;
    const digits = str.replace(/[^0-9]/g, "");
    if (!digits) return str;
    const formatted = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return `₦${formatted}`;
  };

  const hasUpfront = totalUpfrontBig > 0n;
  const formattedUpfront = formatPriceDisplay(totalUpfrontBig);

  const fullAddress = [
    houseNumber,
    street,
    area,
    city || lga,
    stateName,
  ]
    .filter(Boolean)
    .join(", ");

  const priceLabel = isSale
    ? "Total Sale Price"
    : pricingModel === "monthly"
    ? "Monthly Rent"
    : pricingModel === "per_sqm_per_annum"
    ? "Rate Per Sqm / Annum"
    : "Annual Rent Price";

  return (
    <View style={styles.container}>
      {/* Notice Banner */}
      <View style={styles.noticeCard}>
        <Ionicons name="eye" size={18} color={Palette.primary.darkGreen} />
        <View style={{ flex: 1 }}>
          <Text style={styles.noticeTitle}>Pre-Publish Listing Preview</Text>
          <Text style={styles.noticeText}>
            Review how your {listingType} listing will be presented to prospective clients.
          </Text>
        </View>
      </View>

      {/* Image Gallery Swiper Card */}
      <View style={styles.galleryCard}>
        {uploadedImages.length > 0 ? (
          <>
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onScroll={(e) => {
                const contentOffset = e.nativeEvent.contentOffset.x;
                const viewSize = e.nativeEvent.layoutMeasurement.width;
                const index = Math.floor(contentOffset / (viewSize || 1));
                if (
                  index !== activeImgIndex &&
                  index >= 0 &&
                  index < uploadedImages.length
                ) {
                  setActiveImgIndex(index);
                }
              }}
              scrollEventThrottle={16}
            >
              {uploadedImages.map((uri, idx) => (
                <Image
                  key={uri + idx}
                  source={{ uri }}
                  style={styles.galleryImage}
                />
              ))}
            </ScrollView>
            <View style={styles.imageBadge}>
              <Ionicons
                name="images-outline"
                size={12}
                color={Palette.neutrals.white}
              />
              <Text style={styles.imageBadgeText}>
                {activeImgIndex + 1} of {uploadedImages.length} Photos
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.noImagePlaceholder}>
            <Ionicons
              name="image-outline"
              size={36}
              color={Palette.neutrals.ash}
            />
            <Text style={styles.noImageText}>No photos uploaded yet</Text>
          </View>
        )}
      </View>

      {/* Property Overview Header Card */}
      <View style={styles.sectionCard}>
        <View style={styles.tagRow}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>
              {category || `${listingType.toUpperCase()} Listing`}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              isSale && styles.statusBadgeSale,
            ]}
          >
            <Text
              style={[
                styles.statusBadgeText,
                isSale && styles.statusBadgeTextSale,
              ]}
            >
              {listingStatus.replace("_", " ").toUpperCase()}
            </Text>
          </View>
          <View
            style={[
              styles.landlordBadge,
              isLandlord && styles.landlordBadgeActive,
            ]}
          >
            <Ionicons
              name={isLandlord ? "ribbon-outline" : "business-outline"}
              size={12}
              color={isLandlord ? Palette.accent.gold : Palette.primary.darkGreen}
            />
            <Text
              style={[
                styles.landlordBadgeText,
                isLandlord && styles.landlordBadgeTextActive,
              ]}
            >
              {isLandlord ? "Direct Landlord" : "Verified Agent"}
            </Text>
          </View>
        </View>

        <Text style={styles.propertyTitle}>
          {category || "Property"} at {area || "Location"}
        </Text>

        <View style={styles.locationRow}>
          <Ionicons
            name="location-sharp"
            size={16}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.locationText}>
            {fullAddress || "Address Details"}
          </Text>
        </View>

        {Boolean(nearestBusStop) && (
          <View style={styles.busStopRow}>
            <Ionicons
              name="bus-outline"
              size={14}
              color={Palette.neutrals.ash}
            />
            <Text style={styles.busStopText}>
              Landmark: Near {nearestBusStop}
            </Text>
          </View>
        )}

        {Boolean(propertyDescription && propertyDescription.trim()) && (
          <View style={styles.descriptionPreviewBox}>
            <Text style={styles.descriptionPreviewLabel}>Description</Text>
            <Text style={styles.descriptionPreviewText}>
              {propertyDescription.trim()}
            </Text>
          </View>
        )}

        {/* Rent / Sale Price Hero */}
        <View style={styles.rentHeroBox}>
          <View style={styles.rentMainCol}>
            <Text style={styles.rentLabel} numberOfLines={1}>
              {priceLabel}
            </Text>
            <Text
              style={styles.rentValue}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.65}
              ellipsizeMode="tail"
            >
              {formatPriceDisplay(rent)}
            </Text>
          </View>
          {hasUpfront && (
            <View style={styles.upfrontBadge}>
              <Text style={styles.upfrontBadgeLabel} numberOfLines={1}>
                {isSale ? "Est. Total Cost" : "Est. Upfront Total"}
              </Text>
              <Text
                style={styles.upfrontBadgeValue}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.65}
                ellipsizeMode="tail"
              >
                {formattedUpfront}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* ============================================================== */}
      {/* DYNAMIC SPECIFICATIONS CARD BY LISTING TYPE */}
      {/* ============================================================== */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeader}>
          <Ionicons name="apps" size={18} color={Palette.primary.darkGreen} />
          <Text style={styles.cardTitle}>
            {listingType === "land"
              ? "Land Specifications & Metrics"
              : listingType === "warehouse"
              ? "Warehouse & Industrial Specs"
              : listingType === "office"
              ? "Office Specifications"
              : listingType === "commercial"
              ? "Commercial Specs"
              : "Property Specifications"}
          </Text>
        </View>

        <View style={styles.specsGrid}>
          {listingType === "land" ? (
            <>
              <View style={styles.specBox}>
                <Ionicons name="crop-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Land Size</Text>
                <Text style={styles.specBoxValue}>{landSizeSqm} SQM</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="layers-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Plots</Text>
                <Text style={styles.specBoxValue}>{plotsCount} Plot(s)</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="document-text-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Title Document</Text>
                <Text style={styles.specBoxValue}>{titleType.replace(/_/g, " ").toUpperCase()}</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="earth-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Topography</Text>
                <Text style={styles.specBoxValue}>{topography.replace(/_/g, " ")}</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="briefcase-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Zoning</Text>
                <Text style={styles.specBoxValue}>{zoning.replace(/_/g, " ")}</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="shield-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Perimeter</Text>
                <Text style={styles.specBoxValue}>{isFenced ? "Fenced" : "Unfenced"}</Text>
              </View>
            </>
          ) : listingType === "commercial" ? (
            <>
              <View style={styles.specBox}>
                <Ionicons name="cube-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Floor Area</Text>
                <Text style={styles.specBoxValue}>{floorAreaSqm} SQM</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="git-network-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Layout</Text>
                <Text style={styles.specBoxValue}>{layoutType.replace(/_/g, " ")}</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="trail-sign-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Frontage</Text>
                <Text style={styles.specBoxValue}>
                  {hasMainRoadFrontage ? "Main Road" : "Off Road"}
                </Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="people-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Foot Traffic</Text>
                <Text style={styles.specBoxValue}>
                  {footTrafficLevel.replace(/_/g, " ")}
                </Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="car-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Parking</Text>
                <Text style={styles.specBoxValue}>{hasParking ? "Available" : "Street"}</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="swap-vertical-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Elevator</Text>
                <Text style={styles.specBoxValue}>{hasElevator ? "Available" : "Stairs"}</Text>
              </View>
            </>
          ) : listingType === "office" ? (
            <>
              <View style={styles.specBox}>
                <Ionicons name="cube-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Floor Area</Text>
                <Text style={styles.specBoxValue}>{floorAreaSqm} SQM</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="people-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Workstations</Text>
                <Text style={styles.specBoxValue}>{workstationCapacity} Desks</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="easel-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Meeting Rooms</Text>
                <Text style={styles.specBoxValue}>{meetingRooms} Rooms</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="wifi-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Internet Infra</Text>
                <Text style={styles.specBoxValue}>{internetInfra.replace(/_/g, " ")}</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="swap-vertical-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Elevator</Text>
                <Text style={styles.specBoxValue}>{hasElevator ? "Available" : "No"}</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="car-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Parking</Text>
                <Text style={styles.specBoxValue}>{hasParking ? "Allocated" : "Street"}</Text>
              </View>
            </>
          ) : listingType === "warehouse" ? (
            <>
              <View style={styles.specBox}>
                <Ionicons name="scan-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Covered Area</Text>
                <Text style={styles.specBoxValue}>{totalCoveredAreaSqm} SQM</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="resize-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Ceiling Height</Text>
                <Text style={styles.specBoxValue}>{clearCeilingHeight}m Clear</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="bus-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Loading Docks</Text>
                <Text style={styles.specBoxValue}>{loadingDocksCount} Bays</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="flash-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Power Supply</Text>
                <Text style={styles.specBoxValue}>
                  {hasThreePhasePower ? "3-Phase Power" : "Single Phase"}
                </Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="car-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Trailer Parking</Text>
                <Text style={styles.specBoxValue}>{trailerParkingSpaces} Trailers</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="navigate-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Access Road</Text>
                <Text style={styles.specBoxValue}>
                  {roadAccessType.includes("tarred") ? "Paved Tarred" : "Graded"}
                </Text>
              </View>
            </>
          ) : (
            /* Residential Apartment or House */
            <>
              <View style={styles.specBox}>
                <Ionicons name="bed-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Bedrooms</Text>
                <Text style={styles.specBoxValue}>{bedrooms} Beds</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="water-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Bathrooms</Text>
                <Text style={styles.specBoxValue}>{bathrooms} Baths</Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="home-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Furnishing</Text>
                <Text style={styles.specBoxValue}>
                  {isFurnished ? "Furnished" : "Unfurnished"}
                </Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="business-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>
                  {listingType === "house" ? "Stories" : "Building Type"}
                </Text>
                <Text style={styles.specBoxValue}>
                  {listingType === "house"
                    ? `${stories} Storey`
                    : isStoreyBuilding
                    ? "Storey Building"
                    : "Bungalow / Flat"}
                </Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="flash-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Power Supply</Text>
                <Text style={styles.specBoxValue}>
                  {hoursOfLight || "Standard Light"}
                </Text>
              </View>

              <View style={styles.specBox}>
                <Ionicons name="fitness-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.specBoxLabel}>Water Source</Text>
                <Text style={styles.specBoxValue}>
                  {waterSystem || "Borehole Water"}
                </Text>
              </View>
            </>
          )}
        </View>
      </View>

      {/* Amenities & Security Card */}
      {listingType !== "land" && (
        <View style={styles.sectionCard}>
          <View style={styles.cardHeader}>
            <Ionicons
              name="shield-checkmark"
              size={18}
              color={Palette.primary.darkGreen}
            />
            <Text style={styles.cardTitle}>Amenities & Features</Text>
          </View>

          <View style={styles.amenitiesWrap}>
            <View style={styles.amenityPill}>
              <Ionicons
                name={hasParking ? "checkmark-circle" : "close-circle"}
                size={14}
                color={hasParking ? Palette.primary.darkGreen : Palette.neutrals.ash}
              />
              <Text style={styles.amenityPillText}>
                {hasParking ? "Dedicated Parking" : "No Parking"}
              </Text>
            </View>

            <View style={styles.amenityPill}>
              <Ionicons
                name={hasSecurityGuard ? "checkmark-circle" : "close-circle"}
                size={14}
                color={hasSecurityGuard ? Palette.primary.darkGreen : Palette.neutrals.ash}
              />
              <Text style={styles.amenityPillText}>
                {hasSecurityGuard ? "Security Guard On-Site" : "No Security Guard"}
              </Text>
            </View>

            <View style={styles.amenityPill}>
              <Ionicons
                name={isFenced ? "checkmark-circle" : "close-circle"}
                size={14}
                color={isFenced ? Palette.primary.darkGreen : Palette.neutrals.ash}
              />
              <Text style={styles.amenityPillText}>
                {isFenced ? "Fenced Perimeter" : "Unfenced"}
              </Text>
            </View>

            {listingType === "house" && hasSwimmingPool && (
              <View style={styles.amenityPill}>
                <Ionicons name="checkmark-circle" size={14} color={Palette.primary.darkGreen} />
                <Text style={styles.amenityPillText}>Swimming Pool</Text>
              </View>
            )}

            {listingType === "house" && hasBq && (
              <View style={styles.amenityPill}>
                <Ionicons name="checkmark-circle" size={14} color={Palette.primary.darkGreen} />
                <Text style={styles.amenityPillText}>{"Boys' Quarters (BQ)"}</Text>
              </View>
            )}

            <View style={styles.amenityPill}>
              <Ionicons
                name={hasModernFacilities ? "checkmark-circle" : "close-circle"}
                size={14}
                color={hasModernFacilities ? Palette.primary.darkGreen : Palette.neutrals.ash}
              />
              <Text style={styles.amenityPillText}>
                {hasModernFacilities ? "Serviced / Modern" : "Standard Facilities"}
              </Text>
            </View>

            {Boolean(compound) && (
              <View style={[styles.amenityPill, { width: "100%" }]}>
                <Ionicons
                  name="information-circle"
                  size={14}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.amenityPillText} numberOfLines={2}>
                  Compound Notes: {compound}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Financials & Fee Breakdown Card */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeader}>
          <Ionicons
            name="calculator-outline"
            size={18}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.cardTitle}>Complete Pricing Breakdown</Text>
        </View>

        <View style={styles.feeTable}>
          <View style={styles.feeRow}>
            <Text style={styles.feeLabel} numberOfLines={2}>
              {priceLabel}
            </Text>
            <Text
              style={styles.feeValBold}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              ellipsizeMode="tail"
            >
              {formatPriceDisplay(rent)}
            </Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel} numberOfLines={2}>
              {listingType === "land" ? "Survey / Demarcation Fee" : "Caution Fee"}
            </Text>
            <Text
              style={styles.feeVal}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              ellipsizeMode="tail"
            >
              {formatPriceDisplay(cautionFee)}
            </Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel} numberOfLines={2}>
              Agency Fee
            </Text>
            <Text
              style={[
                styles.feeVal,
                isLandlord && {
                  color: Palette.primary.darkGreen,
                  fontFamily: "P700",
                },
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              ellipsizeMode="tail"
            >
              {formatPriceDisplay(effectiveAgencyFee)}
            </Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel} numberOfLines={2}>
              {listingType === "land" ? "Deed / Legal Drafting" : "Legal / Agreement Fee"}
            </Text>
            <Text
              style={styles.feeVal}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              ellipsizeMode="tail"
            >
              {formatPriceDisplay(effectiveLegalFee)}
            </Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel} numberOfLines={2}>
              {listingType === "land" ? "Development Levy" : "Service Charge"}
            </Text>
            <Text
              style={styles.feeVal}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              ellipsizeMode="tail"
            >
              {formatPriceDisplay(serviceCharge)}
            </Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel} numberOfLines={2}>
              Utility / Other Cost
            </Text>
            <Text
              style={styles.feeVal}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              ellipsizeMode="tail"
            >
              {formatPriceDisplay(effectiveUtility)}
            </Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel} numberOfLines={2}>
              Inspection Fee
            </Text>
            <Text
              style={styles.feeVal}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.7}
              ellipsizeMode="tail"
            >
              {formatPriceDisplay(inspectionFee)}
            </Text>
          </View>

          {hasUpfront && (
            <View style={[styles.feeRow, styles.totalFeeRow]}>
              <Text style={styles.totalFeeLabel} numberOfLines={2}>
                {isSale ? "Total Estimated Purchase Outlay" : "Total Estimated Move-In Payment"}
              </Text>
              <Text
                style={styles.totalFeeVal}
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.7}
                ellipsizeMode="tail"
              >
                {formattedUpfront}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Inspection Availability Slots Card */}
      <View style={styles.sectionCard}>
        <View style={styles.slotHeaderRow}>
          <View style={styles.cardHeader}>
            <Ionicons
              name="calendar-outline"
              size={18}
              color={Palette.primary.darkGreen}
            />
            <Text style={styles.cardTitle}>Inspection Availability Slots</Text>
          </View>
          <TouchableOpacity
            onPress={() => onEditStep(2)}
            activeOpacity={0.75}
            style={styles.slotEditChip}
          >
            <Text style={styles.slotEditChipText}>Edit Slots</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.slotHeadline}>{slotOverview.headline}</Text>

        {!isEditMode && draftSlots.length > 0 ? (
          <View style={styles.slotList}>
            {draftSlots.map((cfg) => (
              <View key={cfg.tempId} style={styles.slotRow}>
                <Ionicons
                  name="time-outline"
                  size={15}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.slotRowText} numberOfLines={2}>
                  {summarizeDraftSlotConfig(cfg)}
                </Text>
              </View>
            ))}
          </View>
        ) : !slotOverview.hasAnySlots ? (
          <Text style={styles.slotEmptyHint}>
            Optional — you can also add or update viewing slots anytime after publishing from My Listings.
          </Text>
        ) : null}
      </View>

      {/* Publisher Info Card */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeader}>
          <Ionicons
            name="person-circle-outline"
            size={18}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.cardTitle}>Publisher & Contact Details</Text>
        </View>

        <View style={styles.publisherRow}>
          <View style={styles.avatarCircle}>
            {currentUserAvatar ? (
              <Image
                source={{ uri: currentUserAvatar }}
                style={styles.avatarImg}
              />
            ) : (
              <Text style={styles.avatarText}>
                {currentUserName ? currentUserName.charAt(0).toUpperCase() : "U"}
              </Text>
            )}
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.publisherName}>{currentUserName}</Text>
            <Text style={styles.publisherRole}>
              {isLandlord
                ? "Direct Property Owner (Landlord)"
                : "Verified Real Estate Agent"}
            </Text>
            <Text style={styles.publisherPhone}>{currentUserPhone}</Text>
          </View>
        </View>
      </View>

      {/* Action Buttons Row */}
      <View style={styles.actionBtnRow}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => onEditStep(2)}
          activeOpacity={0.85}
        >
          <Ionicons
            name="create-outline"
            size={18}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.editBtnText}>Edit Details</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.confirmPostBtn, isPostingApi && { opacity: 0.75 }]}
          onPress={onPostListing}
          disabled={isPostingApi}
          activeOpacity={0.85}
        >
          {isPostingApi ? (
            <ActivityIndicator color={Palette.neutrals.white} />
          ) : (
            <>
              <Text style={styles.confirmPostBtnText}>
                {isEditMode ? "Confirm & Save Changes" : "Confirm & Post Listing"}
              </Text>
              <Ionicons
                name="checkmark-circle"
                size={18}
                color={Palette.neutrals.white}
              />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: SpacingScale.md,
    paddingBottom: SpacingScale.xl,
  },
  noticeCard: {
    backgroundColor: Surface.tint,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  noticeTitle: {
    ...Typography.bodyS,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  noticeText: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.charcoal,
    fontSize: 12,
    lineHeight: 17,
  },
  galleryCard: {
    height: 230,
    borderRadius: Radii.lg,
    overflow: "hidden",
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    position: "relative",
  },
  galleryImage: {
    width: SCREEN_WIDTH - SpacingScale.md * 2 - 2,
    height: 230,
    resizeMode: "cover",
  },
  noImagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  noImageText: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ash,
  },
  imageBadge: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(15, 61, 38, 0.85)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  imageBadgeText: {
    color: Palette.neutrals.white,
    fontFamily: "P600",
    fontSize: 12,
  },
  sectionCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    gap: SpacingScale.sm + 2,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: Surface.tint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  categoryBadgeText: {
    ...Typography.labelM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  statusBadge: {
    backgroundColor: Surface.tint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  statusBadgeSale: {
    backgroundColor: Palette.accent.paleGold,
    borderColor: Palette.accent.gold,
  },
  statusBadgeText: {
    fontSize: 12,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  statusBadgeTextSale: {
    color: Palette.accent.darkGold,
  },
  landlordBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Surface.subtle,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.sm,
  },
  landlordBadgeActive: {
    backgroundColor: Palette.accent.paleGold,
  },
  landlordBadgeText: {
    ...Typography.labelM,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  landlordBadgeTextActive: {
    color: Palette.accent.darkGold,
    fontFamily: "P700",
  },
  propertyTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    fontSize: 18,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locationText: {
    ...Typography.bodyS,
    fontFamily: "P600",
    color: Palette.neutrals.charcoal,
    flex: 1,
  },
  busStopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: -2,
  },
  busStopText: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  rentHeroBox: {
    backgroundColor: Surface.tint,
    borderRadius: Radii.md,
    padding: SpacingScale.sm + 2,
    borderWidth: 1,
    borderColor: Surface.hairline,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    gap: 12,
    overflow: "hidden",
  },
  rentMainCol: {
    flex: 1,
    minWidth: 0,
    justifyContent: "center",
  },
  rentLabel: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  rentValue: {
    ...Typography.h2,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 20,
  },
  upfrontBadge: {
    flexShrink: 1,
    maxWidth: "50%",
    alignItems: "flex-end",
    justifyContent: "center",
  },
  upfrontBadgeLabel: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ash,
    fontSize: 12,
    textAlign: "right",
  },
  upfrontBadgeValue: {
    ...Typography.bodyS,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 14,
    textAlign: "right",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    paddingBottom: 8,
  },
  cardTitle: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  specsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  specBox: {
    width: "31%",
    backgroundColor: Surface.subtle,
    borderRadius: Radii.sm,
    padding: 8,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: "center",
    gap: 2,
  },
  specBoxLabel: {
    fontSize: 12,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    textAlign: "center",
  },
  specBoxValue: {
    fontSize: 12,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    textAlign: "center",
  },
  amenitiesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  amenityPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Surface.subtle,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  amenityPillText: {
    fontSize: 12,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  feeTable: {
    gap: 8,
  },
  feeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    gap: 12,
  },
  feeLabel: {
    fontSize: 12,
    fontFamily: "P400",
    color: Palette.neutrals.charcoal,
    flex: 1,
    minWidth: 0,
  },
  feeVal: {
    fontSize: 12,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
    textAlign: "right",
    flexShrink: 1,
    maxWidth: "55%",
  },
  feeValBold: {
    fontSize: 13,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    textAlign: "right",
    flexShrink: 1,
    maxWidth: "55%",
  },
  totalFeeRow: {
    borderTopWidth: 1.5,
    borderTopColor: Palette.primary.lightGreen,
    paddingTop: 10,
    marginTop: 6,
    borderBottomWidth: 0,
  },
  totalFeeLabel: {
    fontSize: 12,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    flex: 1,
    minWidth: 0,
  },
  totalFeeVal: {
    fontSize: 15,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    textAlign: "right",
    flexShrink: 1,
    maxWidth: "55%",
  },
  publisherRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: {
    width: 48,
    height: 48,
    resizeMode: "cover",
  },
  avatarText: {
    color: Palette.neutrals.white,
    fontFamily: "P700",
    fontSize: 20,
  },
  publisherName: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  publisherRole: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  publisherPhone: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  actionBtnRow: {
    flexDirection: "row",
    gap: SpacingScale.sm,
    marginTop: SpacingScale.xs,
  },
  editBtn: {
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
  editBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 13,
  },
  confirmPostBtn: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
    minHeight: 50,
    borderRadius: Radii.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  confirmPostBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.white,
    fontSize: 14,
  },
  slotHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  slotEditChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radii.sm,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  slotEditChipText: {
    ...Typography.labelM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  slotHeadline: {
    ...Typography.bodyS,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  slotList: {
    gap: 6,
  },
  slotRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Surface.subtle,
    borderRadius: Radii.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  slotRowText: {
    ...Typography.caption,
    fontFamily: "P500",
    color: Palette.neutrals.charcoal,
    fontSize: 12,
    flex: 1,
  },
  slotEmptyHint: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 12,
    lineHeight: 17,
  },
  descriptionPreviewBox: {
    marginTop: SpacingScale.xs,
    padding: SpacingScale.sm,
    borderRadius: Radii.sm,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 4,
  },
  descriptionPreviewLabel: {
    ...Typography.labelM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  descriptionPreviewText: {
    ...Typography.bodyS,
    fontFamily: "P400",
    color: Palette.neutrals.charcoal,
    lineHeight: 19,
  },
});
