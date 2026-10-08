import { Palette, SpacingScale, Typography } from "@/constants/theme";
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
  hasModernFacilities: boolean;
  isStoreyBuilding: boolean;
  bedrooms?: string;
  bathrooms?: string;
  isFurnished?: boolean;
  hasParking?: boolean;
  isFenced?: boolean;
  hasSecurityGuard?: boolean;
  compound?: string;
  waterSystem?: string;
  hoursOfLight?: string;
  rent: string;
  agencyFee?: string;
  agentFee?: string;
  cautionFee: string;
  legalFee?: string;
  agreementFee?: string;
  utilityCost?: string;
  serviceCharge: string;
  inspectionFee: string;
  onEditStep: (targetStep: 1 | 2) => void;
  onPostListing: () => void;
  isPostingApi: boolean;
}

export function StepThreePreviewForm({
  isLandlord,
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
  hasModernFacilities,
  isStoreyBuilding,
  bedrooms = "2",
  bathrooms = "1",
  isFurnished = false,
  hasParking = true,
  isFenced = true,
  hasSecurityGuard = false,
  compound,
  waterSystem,
  hoursOfLight,
  rent,
  agencyFee,
  agentFee,
  cautionFee,
  legalFee,
  agreementFee,
  utilityCost,
  serviceCharge,
  inspectionFee,
  onEditStep,
  onPostListing,
  isPostingApi,
}: StepThreePreviewProps) {
  const [activeImgIndex, setActiveImgIndex] = useState(0);

  const effectiveAgencyFee = isLandlord
    ? "₦0 (Direct Listing)"
    : agencyFee || agentFee || "₦0";
  const effectiveLegalFee = legalFee || agreementFee || "₦0";
  const effectiveUtility = utilityCost || "₦0";

  // Calculate approximate total upfront cost if numeric
  const parseNum = (val?: string) => {
    if (!val) return 0;
    const cleaned = val.replace(/[^0-9]/g, "");
    return parseInt(cleaned, 10) || 0;
  };

  const rentNum = parseNum(rent);
  const cautionNum = parseNum(cautionFee);
  const agencyNum = isLandlord ? 0 : parseNum(agencyFee || agentFee);
  const legalNum = parseNum(effectiveLegalFee);
  const serviceNum = parseNum(serviceCharge);
  const utilityNum = parseNum(effectiveUtility);
  const inspectionNum = parseNum(inspectionFee);

  const totalUpfront =
    rentNum + cautionNum + agencyNum + legalNum + serviceNum + utilityNum + inspectionNum;

  const fullAddress = [
    houseNumber,
    street,
    area,
    city || lga,
    stateName,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <View style={styles.container}>
      {/* Notice Banner */}
      <View style={styles.noticeCard}>
        <Ionicons name="eye" size={18} color={Palette.primary.darkGreen} />
        <View style={{ flex: 1 }}>
          <Text style={styles.noticeTitle}>Pre-Publish Listing Preview</Text>
          <Text style={styles.noticeText}>
            Review how your property listing will be presented to prospective tenants.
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
                if (index !== activeImgIndex && index >= 0 && index < uploadedImages.length) {
                  setActiveImgIndex(index);
                }
              }}
              scrollEventThrottle={16}
            >
              {uploadedImages.map((uri, idx) => (
                <Image key={uri + idx} source={{ uri }} style={styles.galleryImage} />
              ))}
            </ScrollView>
            <View style={styles.imageBadge}>
              <Ionicons name="images-outline" size={12} color={Palette.neutrals.white} />
              <Text style={styles.imageBadgeText}>
                {activeImgIndex + 1} of {uploadedImages.length} Photos
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.noImagePlaceholder}>
            <Ionicons name="image-outline" size={36} color={Palette.neutrals.ash} />
            <Text style={styles.noImageText}>No photos uploaded yet</Text>
          </View>
        )}
      </View>

      {/* Property Overview Header Card */}
      <View style={styles.sectionCard}>
        <View style={styles.tagRow}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{category || "Property Listing"}</Text>
          </View>
          <View style={[styles.landlordBadge, isLandlord && styles.landlordBadgeActive]}>
            <Ionicons
              name={isLandlord ? "ribbon-outline" : "business-outline"}
              size={12}
              color={isLandlord ? Palette.accent.gold : Palette.primary.darkGreen}
            />
            <Text style={[styles.landlordBadgeText, isLandlord && styles.landlordBadgeTextActive]}>
              {isLandlord ? "Direct Landlord" : "Verified Agent"}
            </Text>
          </View>
        </View>

        <Text style={styles.propertyTitle}>
          {category || "Property"} at {area || "Location"}
        </Text>

        <View style={styles.locationRow}>
          <Ionicons name="location-sharp" size={16} color={Palette.primary.darkGreen} />
          <Text style={styles.locationText}>{fullAddress || "Address Details"}</Text>
        </View>

        {Boolean(nearestBusStop) && (
          <View style={styles.busStopRow}>
            <Ionicons name="bus-outline" size={14} color={Palette.neutrals.ash} />
            <Text style={styles.busStopText}>Landmark: Near {nearestBusStop}</Text>
          </View>
        )}

        {/* Rent Highlight Hero */}
        <View style={styles.rentHeroBox}>
          <View>
            <Text style={styles.rentLabel}>Annual Rent Price</Text>
            <Text style={styles.rentValue}>{rent || "₦0"}</Text>
          </View>
          {totalUpfront > 0 && (
            <View style={styles.upfrontBadge}>
              <Text style={styles.upfrontBadgeLabel}>Est. Upfront Total</Text>
              <Text style={styles.upfrontBadgeValue}>
                ₦{totalUpfront.toLocaleString()}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Specifications Card */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeader}>
          <Ionicons name="apps" size={18} color={Palette.primary.darkGreen} />
          <Text style={styles.cardTitle}>Property Specifications</Text>
        </View>

        <View style={styles.specsGrid}>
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
            <Text style={styles.specBoxValue}>{isFurnished ? "Furnished" : "Unfurnished"}</Text>
          </View>

          <View style={styles.specBox}>
            <Ionicons name="business-outline" size={16} color={Palette.primary.darkGreen} />
            <Text style={styles.specBoxLabel}>Building Type</Text>
            <Text style={styles.specBoxValue}>
              {isStoreyBuilding ? "Storey Building" : "Bungalow / Flat"}
            </Text>
          </View>

          <View style={styles.specBox}>
            <Ionicons name="flash-outline" size={16} color={Palette.primary.darkGreen} />
            <Text style={styles.specBoxLabel}>Power Supply</Text>
            <Text style={styles.specBoxValue}>{hoursOfLight || "Standard Light"}</Text>
          </View>

          <View style={styles.specBox}>
            <Ionicons name="fitness-outline" size={16} color={Palette.primary.darkGreen} />
            <Text style={styles.specBoxLabel}>Water Source</Text>
            <Text style={styles.specBoxValue}>{waterSystem || "Borehole Water"}</Text>
          </View>
        </View>
      </View>

      {/* Amenities & Security Card */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeader}>
          <Ionicons name="shield-checkmark" size={18} color={Palette.primary.darkGreen} />
          <Text style={styles.cardTitle}>Amenities & Security Highlights</Text>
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
              {isFenced ? "Fenced Compound" : "Unfenced Compound"}
            </Text>
          </View>

          <View style={styles.amenityPill}>
            <Ionicons
              name={hasModernFacilities ? "checkmark-circle" : "close-circle"}
              size={14}
              color={hasModernFacilities ? Palette.primary.darkGreen : Palette.neutrals.ash}
            />
            <Text style={styles.amenityPillText}>
              {hasModernFacilities ? "Modern Facilities" : "Standard Facilities"}
            </Text>
          </View>

          {Boolean(compound) && (
            <View style={[styles.amenityPill, { width: "100%" }]}>
              <Ionicons name="information-circle" size={14} color={Palette.primary.darkGreen} />
              <Text style={styles.amenityPillText} numberOfLines={2}>
                Compound Notes: {compound}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Financials & Fee Breakdown Card */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeader}>
          <Ionicons name="calculator-outline" size={18} color={Palette.primary.darkGreen} />
          <Text style={styles.cardTitle}>Complete Pricing Breakdown</Text>
        </View>

        <View style={styles.feeTable}>
          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Annual Rent</Text>
            <Text style={styles.feeValBold}>{rent || "₦0"}</Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Caution Fee</Text>
            <Text style={styles.feeVal}>{cautionFee || "₦0"}</Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Agency Fee</Text>
            <Text
              style={[
                styles.feeVal,
                isLandlord && { color: Palette.primary.darkGreen, fontFamily: "P700" },
              ]}
            >
              {effectiveAgencyFee}
            </Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Legal / Agreement Fee</Text>
            <Text style={styles.feeVal}>{effectiveLegalFee}</Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Service Charge</Text>
            <Text style={styles.feeVal}>{serviceCharge || "₦0"}</Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Utility / Levy Cost</Text>
            <Text style={styles.feeVal}>{effectiveUtility}</Text>
          </View>

          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Inspection Fee</Text>
            <Text style={styles.feeVal}>{inspectionFee || "₦0"}</Text>
          </View>

          {totalUpfront > 0 && (
            <View style={[styles.feeRow, styles.totalFeeRow]}>
              <Text style={styles.totalFeeLabel}>Total Estimated Move-In Payment</Text>
              <Text style={styles.totalFeeVal}>₦{totalUpfront.toLocaleString()}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Publisher Info Card */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeader}>
          <Ionicons name="person-circle-outline" size={18} color={Palette.primary.darkGreen} />
          <Text style={styles.cardTitle}>Publisher & Contact Details</Text>
        </View>

        <View style={styles.publisherRow}>
          <View style={styles.avatarCircle}>
            {currentUserAvatar ? (
              <Image source={{ uri: currentUserAvatar }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarText}>
                {currentUserName ? currentUserName.charAt(0).toUpperCase() : "U"}
              </Text>
            )}
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.publisherName}>{currentUserName}</Text>
            <Text style={styles.publisherRole}>
              {isLandlord ? "Direct Property Owner (Landlord)" : "Verified Real Estate Agent"}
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
          <Ionicons name="create-outline" size={18} color={Palette.primary.darkGreen} />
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
              <Text style={styles.confirmPostBtnText}>Confirm & Post Listing</Text>
              <Ionicons name="checkmark-circle" size={18} color={Palette.neutrals.white} />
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
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 14,
    padding: SpacingScale.md,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  noticeTitle: {
    ...Typography.bodyS,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  noticeText: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ink,
    fontSize: 11,
  },
  galleryCard: {
    height: 230,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Palette.neutrals.cloud,
    borderWidth: 1,
    borderColor: "#E5E7EB",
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
    borderRadius: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  imageBadgeText: {
    color: Palette.neutrals.white,
    fontFamily: "P600",
    fontSize: 11,
  },
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    gap: SpacingScale.sm + 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  categoryBadge: {
    backgroundColor: Palette.primary.lightGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: {
    ...Typography.caption,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 11,
  },
  landlordBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  landlordBadgeActive: {
    backgroundColor: Palette.accent.paleGold,
  },
  landlordBadgeText: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
    fontSize: 11,
  },
  landlordBadgeTextActive: {
    color: Palette.accent.darkGold,
    fontFamily: "P700",
  },
  propertyTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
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
    fontSize: 11,
  },
  rentHeroBox: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 12,
    padding: SpacingScale.sm + 2,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  rentLabel: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  rentValue: {
    ...Typography.h2,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 20,
  },
  upfrontBadge: {
    alignItems: "flex-end",
  },
  upfrontBadgeLabel: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ash,
    fontSize: 10,
  },
  upfrontBadgeValue: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.primary.forestGreen,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    paddingBottom: 8,
  },
  cardTitle: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  specsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  specBox: {
    width: "31%",
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    padding: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    gap: 2,
  },
  specBoxLabel: {
    fontSize: 10,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    textAlign: "center",
  },
  specBoxValue: {
    fontSize: 11,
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
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  amenityPillText: {
    fontSize: 11,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  feeTable: {
    gap: 6,
  },
  feeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#F9FAFB",
  },
  feeLabel: {
    fontSize: 12,
    fontFamily: "P400",
    color: Palette.neutrals.charcoal,
  },
  feeVal: {
    fontSize: 12,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  feeValBold: {
    fontSize: 13,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  totalFeeRow: {
    borderTopWidth: 1.5,
    borderTopColor: Palette.primary.lightGreen,
    paddingTop: 8,
    marginTop: 4,
    borderBottomWidth: 0,
  },
  totalFeeLabel: {
    fontSize: 12,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  totalFeeVal: {
    fontSize: 15,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  publisherRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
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
    fontSize: 11,
  },
  publisherPhone: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  actionBtnRow: {
    flexDirection: "row",
    gap: SpacingScale.sm,
    marginTop: SpacingScale.xs,
  },
  editBtn: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: Palette.neutrals.white,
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
    height: 48,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: Palette.primary.darkGreen,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  confirmPostBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.white,
    fontSize: 14,
  },
});
