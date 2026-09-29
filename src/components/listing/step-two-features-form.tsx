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
  bathrooms?: string;
  setBathrooms?: (val: string) => void;
  compound: string;
  setCompound: (val: string) => void;
  waterSystem: string;
  setWaterSystem: (val: string) => void;
  hoursOfLight: string;
  setHoursOfLight: (val: string) => void;
  rent: string;
  setRent: (val: string) => void;
  agentFee: string;
  setAgentFee: (val: string) => void;
  cautionFee: string;
  setCautionFee: (val: string) => void;
  agreementFee: string;
  setAgreementFee: (val: string) => void;
  serviceCharge: string;
  setServiceCharge: (val: string) => void;
  inspectionFee: string;
  setInspectionFee: (val: string) => void;
  slotConfigured: boolean;
  onConfigureSlots: () => void;
  onBackStep: () => void;
  onPostListing: () => void;
  isPostingApi: boolean;
}

export function StepTwoFeaturesForm({
  isLandlord,
  hasModernFacilities,
  setHasModernFacilities,
  isStoreyBuilding,
  setIsStoreyBuilding,
  bathrooms,
  setBathrooms,
  compound,
  setCompound,
  waterSystem,
  setWaterSystem,
  hoursOfLight,
  setHoursOfLight,
  rent,
  setRent,
  agentFee,
  setAgentFee,
  cautionFee,
  setCautionFee,
  agreementFee,
  setAgreementFee,
  serviceCharge,
  setServiceCharge,
  inspectionFee,
  setInspectionFee,
  slotConfigured,
  onConfigureSlots,
  onBackStep,
  onPostListing,
  isPostingApi,
}: StepTwoFeaturesFormProps) {
  return (
    <View style={styles.formContainer}>
      <Text style={styles.formSectionHeading}>
        Building & Power Specifications
      </Text>

      {/* Toggle Switches */}
      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <View style={styles.labelContainer}>
            <Text style={styles.label} numberOfLines={2}>
              Modern Facilities (Water, Light)
            </Text>
          </View>
          <View style={styles.radioRow}>
            <TouchableOpacity
              style={[
                styles.radioBtn,
                hasModernFacilities && styles.radioBtnActive,
              ]}
              onPress={() => setHasModernFacilities(true)}
            >
              <Text
                style={[
                  styles.radioText,
                  hasModernFacilities && styles.radioTextActive,
                ]}
              >
                Yes
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.radioBtn,
                !hasModernFacilities && styles.radioBtnActive,
              ]}
              onPress={() => setHasModernFacilities(false)}
            >
              <Text
                style={[
                  styles.radioText,
                  !hasModernFacilities && styles.radioTextActive,
                ]}
              >
                No
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.fieldHalf}>
          <View style={styles.labelContainer}>
            <Text style={styles.label} numberOfLines={2}>
              Storey Building
            </Text>
          </View>
          <View style={styles.radioRow}>
            <TouchableOpacity
              style={[
                styles.radioBtn,
                isStoreyBuilding && styles.radioBtnActive,
              ]}
              onPress={() => setIsStoreyBuilding(true)}
            >
              <Text
                style={[
                  styles.radioText,
                  isStoreyBuilding && styles.radioTextActive,
                ]}
              >
                Yes
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.radioBtn,
                !isStoreyBuilding && styles.radioBtnActive,
              ]}
              onPress={() => setIsStoreyBuilding(false)}
            >
              <Text
                style={[
                  styles.radioText,
                  !isStoreyBuilding && styles.radioTextActive,
                ]}
              >
                No
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>Compound</Text>
          <TextInput
            style={styles.input}
            value={compound}
            onChangeText={setCompound}
            placeholder="e.g. Fenced & Gated"
            placeholderTextColor="#9CA3AF"
          />
        </View>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>Water System</Text>
          <TextInput
            style={styles.input}
            value={waterSystem}
            onChangeText={setWaterSystem}
            placeholder="e.g. Borehole Water"
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>Bathrooms</Text>
          <TextInput
            style={styles.input}
            value={bathrooms}
            onChangeText={setBathrooms}
            placeholder="e.g. 1, 2"
            placeholderTextColor="#9CA3AF"
            keyboardType="numeric"
          />
        </View>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>Hours of Light/Day</Text>
          <TextInput
            style={styles.input}
            value={hoursOfLight}
            onChangeText={setHoursOfLight}
            placeholder="e.g. 22 Hours"
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>Rent Price</Text>
          <TextInput
            style={styles.input}
            value={rent}
            onChangeText={setRent}
            placeholder="e.g. ₦200,000"
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <Text style={[styles.formSectionHeading, { marginTop: 12 }]}>
        Financial & Fee Breakdown
      </Text>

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
            Agent Fee {isLandlord ? "(Excluded for Landlord)" : ""}
          </Text>
          <TextInput
            style={[styles.input, isLandlord && styles.disabledInput]}
            value={isLandlord ? "₦0 (Direct Listing)" : agentFee}
            onChangeText={setAgentFee}
            placeholder={isLandlord ? "" : "e.g. ₦20,000"}
            placeholderTextColor="#9CA3AF"
            editable={!isLandlord}
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>Agreement & Legal Fee</Text>
          <TextInput
            style={styles.input}
            value={agreementFee}
            onChangeText={setAgreementFee}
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

      <View style={styles.fullWidthField}>
        <Text style={styles.label}>Inspection Fee</Text>
        <TextInput
          style={styles.input}
          value={inspectionFee}
          onChangeText={setInspectionFee}
          placeholder="e.g. ₦2,000"
          placeholderTextColor="#9CA3AF"
        />
      </View>

      {/* Inspection Slot Schedule Setup for Landlords/Agents */}
      {/* <View style={styles.slotScheduleCard}>
        <View style={styles.slotScheduleHeader}>
          <Ionicons name="calendar-outline" size={20} color={Palette.primary.darkGreen} />
          <View style={{ flex: 1 }}>
            <Text style={styles.slotScheduleTitle}>Inspection Slot Batch Schedule</Text>
            <Text style={styles.slotScheduleDesc}>
              Set up available inspection dates and time slots for prospective tenants.
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.configureSlotsBtn}
          activeOpacity={0.8}
          onPress={onConfigureSlots}
        >
          <Ionicons name="add-circle-outline" size={18} color={Palette.primary.darkGreen} />
          <Text style={styles.configureSlotsBtnText}>
            {slotConfigured ? 'Inspection Slots Configured ✓' : 'Configure Inspection Slots Batch'}
          </Text>
        </TouchableOpacity>
      </View> */}

      <View style={styles.actionBtnRow}>
        <TouchableOpacity
          style={styles.backStepBtn}
          onPress={onBackStep}
          activeOpacity={0.85}
        >
          <Ionicons
            name="arrow-back"
            size={16}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.backStepBtnText}>Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.postBtnFlex, isPostingApi && { opacity: 0.7 }]}
          onPress={onPostListing}
          disabled={isPostingApi}
          activeOpacity={0.85}
        >
          {isPostingApi ? (
            <ActivityIndicator color={Palette.neutrals.white} />
          ) : (
            <Text style={styles.postBtnText}>Post Listing</Text>
          )}
        </TouchableOpacity>
      </View>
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
  },
  formSectionHeading: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    marginBottom: SpacingScale.xs,
  },
  row: {
    flexDirection: "row",
    gap: SpacingScale.md,
  },
  fieldHalf: {
    flex: 1,
  },
  labelContainer: {
    minHeight: 34,
    justifyContent: "flex-end",
    marginBottom: 4,
  },
  fullWidthField: {
    width: "100%",
  },
  label: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
    marginBottom: 0,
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
  disabledInput: {
    backgroundColor: "#E5E7EB",
    color: Palette.neutrals.ash,
  },
  radioRow: {
    flexDirection: "row",
    gap: 8,
  },
  radioBtn: {
    flex: 1,
    height: 38,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
  },
  radioBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  radioText: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  radioTextActive: {
    color: Palette.neutrals.white,
  },
  slotScheduleCard: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 14,
    padding: SpacingScale.md,
    gap: SpacingScale.sm,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    marginTop: 4,
  },
  slotScheduleHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  slotScheduleTitle: {
    ...Typography.bodyS,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  slotScheduleDesc: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ink,
    fontSize: 10,
  },
  configureSlotsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Palette.neutrals.white,
    borderRadius: 10,
    height: 40,
    gap: 6,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
  },
  configureSlotsBtnText: {
    ...Typography.caption,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    fontSize: 11,
  },
  actionBtnRow: {
    flexDirection: "row",
    gap: SpacingScale.md,
    marginTop: SpacingScale.md,
  },
  backStepBtn: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  backStepBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  postBtnFlex: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  postBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.white,
  },
});
