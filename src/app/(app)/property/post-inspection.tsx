import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import {
  useConfirmTenantInspectionMutation,
  useCreateInspectionInventoryLogMutation,
  useGetInspectionDetailsQuery,
  useGetInspectionInventoryLogQuery,
  useUpdateInspectionStatusMutation,
} from "@/services/inspectionApi";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PostInspectionScreen() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const { inspectionId, propertyTitle, date, time } = useLocalSearchParams<{
    inspectionId?: string;
    propertyTitle?: string;
    date?: string;
    time?: string;
  }>();

  const targetId = inspectionId || "insp-default";

  // API Hooks
  const { data: detailsRes } = useGetInspectionDetailsQuery(targetId, {
    skip: !inspectionId || inspectionId.startsWith("insp-"),
  });
  const { data: inventoryRes } = useGetInspectionInventoryLogQuery(targetId, {
    skip: !inspectionId || inspectionId.startsWith("insp-"),
  });

  const [confirmTenant, { isLoading: isConfirmingAttendance }] =
    useConfirmTenantInspectionMutation();
  const [createInventoryLog, { isLoading: isSubmittingLog }] =
    useCreateInspectionInventoryLogMutation();
  const [updateStatus, { isLoading: isUpdatingStatus }] =
    useUpdateInspectionStatusMutation();

  // Local Form State (Universal 5-point post-inspection checklist)
  const [tenantConfirmed, setTenantConfirmed] = useState(false);
  const [accurateAsAdvertised, setAccurateAsAdvertised] = useState(true);
  const [motorableAccessRoad, setMotorableAccessRoad] = useState(true);
  const [connectedToGrid, setConnectedToGrid] = useState(true);
  const [locatedInSwampArea, setLocatedInSwampArea] = useState(false);
  const [recommendToUsers, setRecommendToUsers] = useState(true);
  const [accuracyScore, setAccuracyScore] = useState(9);
  const [review, setReview] = useState("");

  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (inventoryRes?.data) {
      const log = inventoryRes.data;
      if (log.checklist) {
        setAccurateAsAdvertised(
          log.checklist.accurate_as_advertised ?? log.checklist.running_water ?? true
        );
        setMotorableAccessRoad(
          log.checklist.motorable_access_road ?? log.checklist.dedicated_prepaid_meter ?? true
        );
        setConnectedToGrid(
          log.checklist.connected_to_grid ?? log.checklist.tiled_floors ?? true
        );
        setLocatedInSwampArea(
          log.checklist.located_in_swamp_area ?? log.checklist.security_guard ?? false
        );
        setRecommendToUsers(
          log.checklist.recommend_to_users ?? log.checklist.dedicated_parking ?? true
        );
      }
      if (log.accuracy_score) setAccuracyScore(log.accuracy_score);
      if (log.review) setReview(log.review);
    }
  }, [inventoryRes]);

  const isAlreadyReviewed = Boolean(
    inventoryRes?.data?.accuracy_score ||
    (detailsRes?.data as any)?.inventory_log ||
    detailsRes?.data?.booking?.status === "completed" ||
    detailsRes?.data?.status === "completed"
  );

  useEffect(() => {
    if (
      detailsRes?.data?.booking?.tenant_confirmed ||
      detailsRes?.data?.tenant_confirmed ||
      isAlreadyReviewed
    ) {
      setTenantConfirmed(true);
    }
  }, [detailsRes, isAlreadyReviewed]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const displayTitle =
    propertyTitle ||
    detailsRes?.data?.property?.title ||
    "3-Bedroom Apartment Inspection";
  const displayDate = date || "Selected Inspection Date";
  const displayTime = time || "10:00 AM";

  const handleConfirmAttendanceClick = async () => {
    if (isAlreadyReviewed) {
      toast.info("Inspection is already marked as completed.");
      return;
    }
    try {
      if (inspectionId && !inspectionId.startsWith("insp-")) {
        await confirmTenant(inspectionId).unwrap();
      }
      setTenantConfirmed(true);
      toast.success("Attendance confirmed successfully!");
    } catch (err: any) {
      const errorMessage =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        "Failed to confirm attendance on the server.";
      modal.error({
        title: "Attendance Confirmation Failed",
        message: errorMessage,
      });
    }
  };

  const handleSubmitPostInspection = async () => {
    if (isAlreadyReviewed) {
      modal.info({
        title: "Already Completed",
        message: "This inspection has already been completed and reviewed.",
      });
      return;
    }

    if (!tenantConfirmed) {
      modal.info({
        title: "Attendance Required",
        message:
          "Please confirm your physical attendance before submitting the property inventory log.",
      });
      return;
    }

    try {
      const payload = {
        checklist: {
          accurate_as_advertised: accurateAsAdvertised,
          motorable_access_road: motorableAccessRoad,
          connected_to_grid: connectedToGrid,
          located_in_swamp_area: locatedInSwampArea,
          recommend_to_users: recommendToUsers,
        },
        accuracy_score: accuracyScore,
        review: review.trim() || "Inspection completed cleanly.",
      };

      if (inspectionId && !inspectionId.startsWith("insp-")) {
        await createInventoryLog({
          inspection_id: inspectionId,
          body: payload,
        }).unwrap();
        await updateStatus({
          inspection_id: inspectionId,
          body: { status: "completed" },
        }).unwrap();
      }

      modal.success({
        title: "Inspection Completed 🎉",
        message:
          "Thank you for logging property inventory accuracy! Your post-inspection report has been recorded and +5 Rating Authority points awarded to your profile.",
        confirmLabel: "Back to Calendar",
        onConfirm: () => {
          router.push("/(app)/profile/calendar");
        },
      });
    } catch (err: any) {
      const errorMessage =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        "Failed to complete post inspection.";
      modal.error({
        title: "Submission Failed",
        message: errorMessage,
      });
    }
  };

  const isSubmitting =
    isConfirmingAttendance || isSubmittingLog || isUpdatingStatus;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Post Inspection Phase</Text>
        <View style={styles.headerSpacer} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 88 : 0}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="on-drag"
          keyboardShouldPersistTaps="handled"
        >
          {/* Summary Card */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Ionicons
                name="clipboard-outline"
                size={22}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.summaryTitle} numberOfLines={1}>
                {displayTitle}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={16} color={Palette.neutrals.charcoal} />
              <Text style={styles.infoText}>
                {displayDate} • {displayTime}
              </Text>
            </View>

            <View style={styles.escrowBadge}>
              <Ionicons
                name="shield-checkmark"
                size={14}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.escrowBadgeText}>Inspection Verified</Text>
            </View>

            {isAlreadyReviewed && (
              <View style={styles.completedNoticeBanner}>
                <Ionicons name="checkmark-circle" size={18} color={Palette.semantic.successGreen} />
                <Text style={styles.completedNoticeText}>
                  This inspection has already been completed and the inventory accuracy log recorded.
                </Text>
              </View>
            )}
          </View>

          {/* Phase 1: Attendance Verification */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.stepCircle}>
                <Text style={styles.stepNum}>1</Text>
              </View>
              <Text style={styles.sectionTitle}>Attendance Verification</Text>
            </View>

            <Text style={styles.sectionDesc}>
              Confirm that you arrived at the property and met with the landlord
              or agent.
            </Text>

            <TouchableOpacity
              style={[
                styles.attendanceBtn,
                tenantConfirmed && styles.attendanceBtnDone,
                isAlreadyReviewed && styles.attendanceBtnCompleted,
              ]}
              activeOpacity={0.85}
              disabled={tenantConfirmed || isConfirmingAttendance || isAlreadyReviewed}
              onPress={handleConfirmAttendanceClick}
            >
              {isConfirmingAttendance ? (
                <ActivityIndicator color={Palette.neutrals.white} size="small" />
              ) : (
                <>
                  <Ionicons
                    name={
                      tenantConfirmed
                        ? "checkmark-circle"
                        : "radio-button-off-outline"
                    }
                    size={20}
                    color={Palette.neutrals.white}
                  />
                  <Text style={styles.attendanceBtnText}>
                    {tenantConfirmed
                      ? "Attendance Confirmed"
                      : "Confirm My Physical Attendance"}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Phase 2: Property Inventory & Condition Log */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.stepCircle}>
                <Text style={styles.stepNum}>2</Text>
              </View>
              <Text style={styles.sectionTitle}>Property Inventory Checklist</Text>
            </View>

            <Text style={styles.sectionDesc}>
              Verify that key amenities advertised in the property listing exist
              and are functional.
            </Text>

            <View style={styles.checklistGrid}>
              <View style={styles.checkItem}>
                <View style={styles.checkLabelWrap}>
                  <Ionicons
                    name="checkmark-done-circle-outline"
                    size={18}
                    color={Palette.primary.darkGreen}
                  />
                  <Text style={styles.checkLabel}>Is the property accurate as advertised?</Text>
                </View>
                <Switch
                  value={accurateAsAdvertised}
                  disabled={isAlreadyReviewed}
                  onValueChange={setAccurateAsAdvertised}
                  trackColor={{
                    false: Surface.hairline,
                    true: Palette.primary.darkGreen,
                  }}
                />
              </View>

              <View style={styles.checkItem}>
                <View style={styles.checkLabelWrap}>
                  <Ionicons
                    name="car-outline"
                    size={18}
                    color={Palette.primary.darkGreen}
                  />
                  <Text style={styles.checkLabel}>
                    Is there a motorable access road to the property?
                  </Text>
                </View>
                <Switch
                  value={motorableAccessRoad}
                  disabled={isAlreadyReviewed}
                  onValueChange={setMotorableAccessRoad}
                  trackColor={{
                    false: Surface.hairline,
                    true: Palette.primary.darkGreen,
                  }}
                />
              </View>

              <View style={styles.checkItem}>
                <View style={styles.checkLabelWrap}>
                  <Ionicons
                    name="flash-outline"
                    size={18}
                    color={Palette.primary.darkGreen}
                  />
                  <Text style={styles.checkLabel}>Is the property connected to the grid?</Text>
                </View>
                <Switch
                  value={connectedToGrid}
                  disabled={isAlreadyReviewed}
                  onValueChange={setConnectedToGrid}
                  trackColor={{
                    false: Surface.hairline,
                    true: Palette.primary.darkGreen,
                  }}
                />
              </View>

              <View style={styles.checkItem}>
                <View style={styles.checkLabelWrap}>
                  <Ionicons
                    name="water-outline"
                    size={18}
                    color={Palette.primary.darkGreen}
                  />
                  <Text style={styles.checkLabel}>Is the property located in a swamp area?</Text>
                </View>
                <Switch
                  value={locatedInSwampArea}
                  disabled={isAlreadyReviewed}
                  onValueChange={setLocatedInSwampArea}
                  trackColor={{
                    false: Surface.hairline,
                    true: Palette.primary.darkGreen,
                  }}
                />
              </View>

              <View style={styles.checkItem}>
                <View style={styles.checkLabelWrap}>
                  <Ionicons
                    name="thumbs-up-outline"
                    size={18}
                    color={Palette.primary.darkGreen}
                  />
                  <Text style={styles.checkLabel}>
                    Would you recommend this property to other TAPRENT users?
                  </Text>
                </View>
                <Switch
                  value={recommendToUsers}
                  disabled={isAlreadyReviewed}
                  onValueChange={setRecommendToUsers}
                  trackColor={{
                    false: Surface.hairline,
                    true: Palette.primary.darkGreen,
                  }}
                />
              </View>
            </View>
          </View>

          {/* Phase 3: Listing Accuracy Score */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.stepCircle}>
                <Text style={styles.stepNum}>3</Text>
              </View>
              <Text style={styles.sectionTitle}>Listing Accuracy Rating</Text>
            </View>

            <Text style={styles.sectionDesc}>
              Rate how accurately the online photos and description match the real
              property (1 to 10).
            </Text>

            <View style={styles.scoreRow}>
              <Text style={styles.scoreNumber}>{accuracyScore}/10</Text>
              <Text style={styles.scoreLabel}>
                {accuracyScore >= 8
                  ? "Highly Accurate"
                  : accuracyScore >= 5
                  ? "Moderately Accurate"
                  : "Inaccurate / Misleading"}
              </Text>
            </View>

            {/* Score Selector */}
            <View style={styles.ratingBarWrap}>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => {
                const isSelected = accuracyScore === score;
                return (
                  <TouchableOpacity
                    key={score}
                    style={[
                      styles.ratingPill,
                      isSelected && styles.ratingPillActive,
                      isAlreadyReviewed && { opacity: 0.7 },
                    ]}
                    disabled={isAlreadyReviewed}
                    onPress={() => setAccuracyScore(score)}
                    accessibilityRole="radio"
                    accessibilityLabel={`Accuracy rating ${score} out of 10`}
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text
                      style={[
                        styles.ratingPillText,
                        isSelected && styles.ratingPillTextActive,
                      ]}
                    >
                      {score}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.inputLabel}>Inspection Notes & Review</Text>
            <TextInput
              style={[
                styles.reviewInput,
                isAlreadyReviewed && { backgroundColor: Surface.subtle, color: Palette.neutrals.ash },
              ]}
              placeholder="Add any specific observations (e.g., condition of fixtures, neighbourhood noise, water pressure)..."
              placeholderTextColor={Palette.neutrals.ash}
              multiline
              numberOfLines={4}
              editable={!isAlreadyReviewed}
              value={review}
              onChangeText={setReview}
            />
          </View>

          {/* Phase 4: Policy Banner */}
          <View style={styles.policyBox}>
            <Ionicons
              name="information-circle"
              size={20}
              color={Palette.primary.darkGreen}
            />
            <Text style={styles.policyText}>
              By completing this post-inspection report, your inspection attendance
              and inventory log are finalized. If the property failed inspection, you
              earn +1 to +10 Rating Authority points for maintaining listing standards.
            </Text>
          </View>

          {/* Submit Action Button */}
          <TouchableOpacity
            style={[
              styles.submitBtn,
              (isSubmitting || isAlreadyReviewed) && styles.submitBtnDisabled,
            ]}
            activeOpacity={0.85}
            disabled={isSubmitting || isAlreadyReviewed}
            onPress={handleSubmitPostInspection}
          >
            {isSubmitting ? (
              <ActivityIndicator color={Palette.neutrals.white} size="small" />
            ) : (
              <Text style={styles.submitBtnText}>
                {isAlreadyReviewed
                  ? "Report Already Submitted"
                  : "Complete Inspection & Submit Report"}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Radii.pill,
  },
  headerSpacer: {
    width: TouchTarget.min,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: "center",
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: Surface.canvas,
    padding: SpacingScale.lg,
    paddingBottom: 140,
  },
  summaryCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    marginBottom: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  summaryTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    flex: 1,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  infoText: {
    ...Typography.bodyS,
    fontFamily: "P500",
    color: Palette.neutrals.charcoal,
  },
  escrowBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Surface.tint,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  escrowBadgeText: {
    fontSize: 12,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  sectionCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    marginBottom: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  stepCircle: {
    width: 26,
    height: 26,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  stepNum: {
    fontSize: 13,
    fontFamily: "P700",
    color: Palette.neutrals.white,
  },
  sectionTitle: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  sectionDesc: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.charcoal,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: SpacingScale.md,
  },
  attendanceBtn: {
    minHeight: 48,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  attendanceBtnDone: {
    backgroundColor: Palette.semantic.successGreen,
  },
  attendanceBtnText: {
    ...Typography.bodyS,
    fontFamily: "P700",
    color: Palette.neutrals.white,
  },
  checklistGrid: {
    gap: 12,
  },
  checkItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    gap: 12,
  },
  checkLabelWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  checkLabel: {
    ...Typography.bodyS,
    fontFamily: "P500",
    color: Palette.neutrals.ink,
    flex: 1,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    marginBottom: 12,
  },
  scoreNumber: {
    fontSize: 24,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
  },
  scoreLabel: {
    fontSize: 13,
    fontFamily: "P600",
    color: Palette.semantic.successGreen,
  },
  ratingBarWrap: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: SpacingScale.lg,
    gap: 4,
  },
  ratingPill: {
    flex: 1,
    minHeight: 38,
    borderRadius: Radii.sm,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: "center",
    justifyContent: "center",
  },
  ratingPillActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  ratingPillText: {
    fontSize: 13,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  ratingPillTextActive: {
    color: Palette.neutrals.white,
  },
  inputLabel: {
    ...Typography.labelM,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    fontSize: 12,
    marginBottom: 6,
  },
  reviewInput: {
    backgroundColor: Surface.subtle,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    padding: 12,
    ...Typography.bodyS,
    fontFamily: "P400",
    color: Palette.neutrals.ink,
    textAlignVertical: "top",
    minHeight: 88,
  },
  policyBox: {
    backgroundColor: Surface.tint,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    flexDirection: "row",
    gap: 10,
    marginBottom: SpacingScale.xl,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  policyText: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.primary.darkGreen,
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  submitBtn: {
    minHeight: 50,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnText: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.neutrals.white,
  },
  completedNoticeBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Palette.semantic.successLight,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.sm,
    padding: SpacingScale.sm,
    marginTop: SpacingScale.sm,
  },
  completedNoticeText: {
    ...Typography.caption,
    fontFamily: "P500",
    color: Palette.primary.darkGreen,
    flex: 1,
    fontSize: 12,
  },
  attendanceBtnCompleted: {
    backgroundColor: Palette.semantic.successGreen,
    opacity: 0.85,
  },
  submitBtnDisabled: {
    backgroundColor: Palette.neutrals.ash,
    opacity: 0.7,
  },
});
