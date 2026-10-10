import { LocationPicker } from "@/components/ui/location-picker";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { useLocationPicker } from "@/hooks/useLocationPicker";
import {
  useCreateMatchAlertMutation,
  useDeleteMatchAlertMutation,
} from "@/services/matchAlertApi";
import { MatchAlert } from "@/types/matchAlert";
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

  const [city, setCity] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("House");
  const [maxBudget, setMaxBudget] = useState("");
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const { height: windowHeight } = useWindowDimensions();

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
      setCity(alertToEdit.neighborhood || "");
      setMaxBudget(alertToEdit.max_price ? String(alertToEdit.max_price) : "");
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
      : windowHeight * 0.85;

  const handleSaveAlert = async () => {
    if (!preferredState || !preferredLga) {
      toast.error("Please select both a State and LGA.");
      return;
    }

    const listingType = mapCategoryToListingType(selectedCategory);
    const locationSuffix = city.trim()
      ? `${city.trim()}, ${preferredLga}, ${preferredState}`
      : `${preferredLga}, ${preferredState}`;
    const title = `${selectedCategory} in ${locationSuffix}`;
    const cleanBudget = maxBudget.replace(/[^0-9]/g, "");
    const maxPriceNum = cleanBudget ? Number(cleanBudget) : undefined;

    // Free tier payload only includes basic fields to avoid 403 Forbidden advanced filter errors
    const payload: any = {
      title,
      state: preferredState,
      lga: preferredLga,
      listing_type: listingType,
    };

    if (city.trim()) {
      payload.neighborhood = city.trim();
    }
    if (maxPriceNum) {
      payload.max_price = maxPriceNum;
    }

    try {
      if (alertToEdit) {
        try {
          await deleteMatchAlert(alertToEdit.id).unwrap();
        } catch (delErr) {
          console.warn("Could not remove old alert during edit:", delErr);
        }
      }
      await createMatchAlert(payload).unwrap();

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


      if (
        status === 403 ||
        errorMsg.includes("free accounts") ||
        errorMsg.includes("Premium") ||
        errorMsg.includes("limit")
      ) {
        modal.info({
          title: "Match Alert Limit Reached",
          message:
            "Free accounts can have 1 active match alert. You can manage or delete existing alerts in My Alerts, or upgrade to Premium for up to 10 alerts.",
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

            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <TouchableOpacity
                onPress={() => {
                  Keyboard.dismiss();
                  onClose();
                  router.push("/(app)/tenant/match-alerts");
                }}
                style={styles.manageAlertsBtn}
                activeOpacity={0.75}
              >
                <Ionicons name="list-outline" size={15} color={Palette.primary.darkGreen} />
                <Text style={styles.manageAlertsBtnText}>My Alerts</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  Keyboard.dismiss();
                  onClose();
                }}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Info Banner Tooltip */}
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              <Text style={{ fontFamily: "P700" }}>How it works: </Text>
              Save your location and preferences. Renta will automatically send
              instant push and SMS alerts the moment a matching property is
              listed!
            </Text>
          </View>

          <ScrollView
            ref={scrollViewRef}
            style={styles.formScroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Preferred State & LGA */}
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
                <LocationPicker
                  label="LGA"
                  placeholder="Select LGA"
                  value={preferredLga}
                  options={lgasList}
                  isLoading={isLoadingLgas}
                  onSelect={setPreferredLga}
                />
              </View>
            </View>

            {/* City / Neighborhood for advanced accuracy */}
            <Text style={styles.fieldLabel}>City / Neighborhood</Text>
            <TextInput
              style={styles.input}
              value={city}
              onChangeText={setCity}
              placeholder="e.g. Ikeja, Lekki Phase 1, Victoria Island"
              placeholderTextColor="#9CA3AF"
              onFocus={() => {
                setTimeout(() => {
                  scrollViewRef.current?.scrollTo({ y: 70, animated: true });
                }, 150);
              }}
            />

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
                    style={[styles.catChip, isSelected && styles.catChipActive]}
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

            {/* Maximum Budget */}
            <Text style={styles.fieldLabel}>Maximum Annual Budget (Optional)</Text>
            <TextInput
              style={styles.input}
              value={maxBudget}
              onChangeText={setMaxBudget}
              placeholder="e.g. ₦300,000"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
              onFocus={() => {
                setTimeout(() => {
                  scrollViewRef.current?.scrollToEnd({ animated: true });
                }, 150);
              }}
            />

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
    marginBottom: SpacingScale.lg,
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
