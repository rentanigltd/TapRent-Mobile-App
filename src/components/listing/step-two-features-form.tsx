import { Palette, SpacingScale, Typography } from "@/constants/theme";
import Ionicons from "@react-native-vector-icons/ionicons";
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
  hasModernFacilities: boolean;
  setHasModernFacilities: (val: boolean) => void;
  isStoreyBuilding: boolean;
  setIsStoreyBuilding: (val: boolean) => void;
  bedrooms?: string;
  setBedrooms?: (val: string) => void;
  bathrooms?: string;
  setBathrooms?: (val: string) => void;
  isFurnished?: boolean;
  setIsFurnished?: (val: boolean) => void;
  hasParking?: boolean;
  setHasParking?: (val: boolean) => void;
  isFenced?: boolean;
  setIsFenced?: (val: boolean) => void;
  hasSecurityGuard?: boolean;
  setHasSecurityGuard?: (val: boolean) => void;
  compound: string;
  setCompound: (val: string) => void;
  waterSystem: string;
  setWaterSystem: (val: string) => void;
  hoursOfLight: string;
  setHoursOfLight: (val: string) => void;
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
  slotConfigured: boolean;
  onConfigureSlots: () => void;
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

export function StepTwoFeaturesForm({
  isLandlord,
  hasModernFacilities,
  setHasModernFacilities,
  isStoreyBuilding,
  setIsStoreyBuilding,
  bedrooms = "2",
  setBedrooms,
  bathrooms = "",
  setBathrooms,
  isFurnished = false,
  setIsFurnished,
  hasParking = true,
  setHasParking,
  isFenced = true,
  setIsFenced,
  hasSecurityGuard = false,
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
  slotConfigured,
  onConfigureSlots,
  onBackStep,
  onPreviewPress,
  onPostListing,
  isPostingApi,
}: StepTwoFeaturesFormProps) {
  const effectiveAgencyFee = agencyFee !== undefined ? agencyFee : (agentFee ?? '');
  const effectiveSetAgencyFee = setAgencyFee || setAgentFee || (() => { });
  const effectiveLegalFee = legalFee !== undefined ? legalFee : (agreementFee ?? '');
  const effectiveSetLegalFee = setLegalFee || setAgreementFee || (() => { });
  const effectiveUtilityCost = utilityCost ?? '';
  const effectiveSetUtilityCost = setUtilityCost || (() => { });

  return (
    <View style={styles.mainWrapper}>
      {/* CARD 1: Building & Specs */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeader}>
          <View style={styles.headerIconBg}>
            <Ionicons name="home" size={18} color={Palette.primary.darkGreen} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Property Specifications</Text>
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

        {/* Bathrooms & Storey Building */}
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
                placeholderTextColor="#9CA3AF"
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Storey Building?</Text>
            <SegmentedControl
              options={[
                { label: "No", value: false },
                { label: "Yes", value: true },
              ]}
              value={isStoreyBuilding}
              onChange={setIsStoreyBuilding}
            />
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
                placeholderTextColor="#9CA3AF"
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
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>
      </View>

      {/* CARD 2: Amenities & Features */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeader}>
          <View style={styles.headerIconBg}>
            <Ionicons name="sparkles" size={18} color={Palette.primary.darkGreen} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Amenities & Features</Text>
            <Text style={styles.cardSubtitle}>Key property details & security</Text>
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
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>
      </View>

      {/* CARD 3: Pricing & Fee Breakdown */}
      <View style={styles.sectionCard}>
        <View style={styles.cardHeader}>
          <View style={styles.headerIconBg}>
            <Ionicons name="wallet" size={18} color={Palette.primary.darkGreen} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Pricing & Fee Breakdown</Text>
            <Text style={styles.cardSubtitle}>Specify rent and applicable fees</Text>
          </View>
        </View>

        {/* Hero Rent Input */}
        <View style={styles.heroRentCard}>
          <Text style={styles.heroRentLabel}>Annual Rent Price</Text>
          <View style={styles.heroRentInputRow}>
            <View style={styles.currencyBadge}>
              <Text style={styles.currencyBadgeText}>₦</Text>
            </View>
            <TextInput
              style={styles.heroRentInput}
              value={rent}
              onChangeText={setRent}
              placeholder="e.g. 500,000"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
            />
          </View>
        </View>

        <Text style={styles.subHeading}>Additional Fees & Levies</Text>

        <View style={styles.row}>
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Caution Fee</Text>
            <TextInput
              style={styles.input}
              value={cautionFee}
              onChangeText={setCautionFee}
              placeholder="e.g. ₦20,000"
              placeholderTextColor="#9CA3AF"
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
                placeholder="e.g. ₦20,000"
                placeholderTextColor="#9CA3AF"
              />
            )}
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Legal / Agreement Fee</Text>
            <TextInput
              style={styles.input}
              value={effectiveLegalFee}
              onChangeText={effectiveSetLegalFee}
              placeholder="e.g. ₦20,000"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Service Charge</Text>
            <TextInput
              style={styles.input}
              value={serviceCharge}
              onChangeText={setServiceCharge}
              placeholder="e.g. ₦10,000"
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Utility / Levy Cost</Text>
            <TextInput
              style={styles.input}
              value={effectiveUtilityCost}
              onChangeText={effectiveSetUtilityCost}
              placeholder="e.g. ₦15,000"
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Inspection Fee</Text>
            <TextInput
              style={styles.input}
              value={inspectionFee}
              onChangeText={setInspectionFee}
              placeholder="e.g. ₦2,000"
              placeholderTextColor="#9CA3AF"
            />
          </View>
        </View>
      </View>

      {/* Action Buttons Row */}
      <View style={styles.actionBtnRow}>
        <TouchableOpacity
          style={styles.backStepBtn}
          onPress={onBackStep}
          activeOpacity={0.85}
        >
          <Ionicons
            name="arrow-back"
            size={18}
            color={Palette.primary.darkGreen}
          />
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
              <Text style={styles.postBtnText}>Post Listing</Text>
              <Ionicons name="checkmark-circle" size={18} color={Palette.neutrals.white} />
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
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    paddingBottom: SpacingScale.xs + 2,
    marginBottom: 2,
  },
  headerIconBg: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Palette.primary.lightGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  cardSubtitle: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 11,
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
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  subHeading: {
    ...Typography.caption,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    marginTop: 4,
    fontSize: 12,
    letterSpacing: 0.2,
  },
  input: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    paddingHorizontal: 12,
    fontFamily: "P400",
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  inputIconWrapper: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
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
    fontSize: 13,
    color: Palette.neutrals.ink,
    paddingVertical: 0,
  },
  disabledInputView: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.lightGreen,
  },
  disabledInputText: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  /* Bedroom Chips */
  chipRow: {
    flexDirection: "row",
    gap: 6,
  },
  bedroomChip: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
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
    color: "#FFFFFF",
    fontFamily: "P700",
  },
  /* Segmented Controls */
  segmentedContainer: {
    flexDirection: "row",
    height: 44,
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    padding: 3,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  segmentedBtn: {
    flex: 1,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentedBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  segmentedText: {
    fontSize: 11,
    fontFamily: "P600",
    color: Palette.neutrals.ash,
  },
  segmentedTextActive: {
    color: Palette.neutrals.white,
    fontFamily: "P700",
  },
  /* Hero Rent Card */
  heroRentCard: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 12,
    padding: SpacingScale.sm + 2,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    gap: 6,
  },
  heroRentLabel: {
    ...Typography.caption,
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
    width: 38,
    height: 44,
    borderRadius: 10,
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
    height: 44,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    paddingHorizontal: 12,
    fontFamily: "P700",
    fontSize: 16,
    color: Palette.primary.darkGreen,
  },
  /* Footer Action Buttons */
  actionBtnRow: {
    flexDirection: "row",
    gap: SpacingScale.sm,
    marginTop: SpacingScale.xs,
  },
  backStepBtn: {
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
  backStepBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 13,
  },
  previewBtn: {
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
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
  postBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.white,
    fontSize: 14,
  },
});
