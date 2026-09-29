import {
  BorderRadius,
  Palette,
  SpacingScale,
  Typography,
} from "@/constants/theme";
import { selectUser } from "@/features/auth/authSelectors";
import {
  useGetMyReportsQuery,
  useSubmitReportMutation,
} from "@/services/reportApi";
import {
  ReportPayload,
  ReportTargetType,
  UserReportItem,
} from "@/types/report";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

interface ReasonOption {
  id: string;
  label: string;
  icon: string;
}

const PROPERTY_REASONS: ReasonOption[] = [
  {
    id: "fake_listing",
    label: "Outdated or fake listing",
    icon: "location-outline",
  },
  {
    id: "hidden_costs",
    label: "Hidden costs or deceptive pricing",
    icon: "cash-outline",
  },
  {
    id: "inaccurate_info",
    label: "Inaccurate photos or specifications",
    icon: "images-outline",
  },
  {
    id: "slow_communication",
    label: "Unresponsive or unreachable host",
    icon: "chatbubble-ellipses-outline",
  },
  {
    id: "scam_fraud",
    label: "Suspected scam or payment extortion",
    icon: "shield-outline",
  },
  {
    id: "other",
    label: "Other problem with this listing",
    icon: "alert-circle-outline",
  },
];

const GENERAL_REASONS: ReasonOption[] = [
  {
    id: "fraud_account",
    label: "Fraudulent account or identity theft",
    icon: "person-remove-outline",
  },
  {
    id: "harassment",
    label: "Harassment, abusive chat or intimidation",
    icon: "warning-outline",
  },
  {
    id: "breach_contract",
    label: "Breach of agreement or inspection failure",
    icon: "document-text-outline",
  },
  {
    id: "payment_fraud",
    label: "Unauthorized payment or external transfer scam",
    icon: "card-outline",
  },
  {
    id: "other",
    label: "Other policy or safety violation",
    icon: "alert-circle-outline",
  },
];

const TARGET_TYPES: { id: ReportTargetType; label: string; icon: string }[] = [
  { id: "property", label: "Property", icon: "home-outline" },
  { id: "agent", label: "Agent", icon: "briefcase-outline" },
  { id: "service_provider", label: "Artisan", icon: "construct-outline" },
  { id: "user", label: "User / Host", icon: "person-outline" },
];

export default function ReportScreen() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const currentUser = useSelector(selectUser);

  const params = useLocalSearchParams<{
    targetType?: string;
    targetId?: string;
    title?: string;
    image?: string;
  }>();

  // Active Tab: 'form' | 'history'
  const [activeTab, setActiveTab] = useState<"form" | "history">("form");

  // Form states
  const initialTargetType: ReportTargetType =
    params.targetType === "property" ||
    params.targetType === "agent" ||
    params.targetType === "service_provider" ||
    params.targetType === "user"
      ? params.targetType
      : "property";

  const [targetType, setTargetType] =
    useState<ReportTargetType>(initialTargetType);
  const [customTargetId, setCustomTargetId] = useState<string>(
    params.targetId || "",
  );
  const [selectedReasonId, setSelectedReasonId] =
    useState<string>("fake_listing");
  const [detailsText, setDetailsText] = useState<string>("");

  // API hooks
  const [submitReport, { isLoading: isSubmitting }] = useSubmitReportMutation();
  const {
    data: myReports = [],
    isLoading: isLoadingReports,
    isFetching: isFetchingReports,
    refetch: refetchReports,
  } = useGetMyReportsQuery();

  const reasonsList = useMemo(() => {
    return targetType === "property" ? PROPERTY_REASONS : GENERAL_REASONS;
  }, [targetType]);

  const selectedReasonObj = useMemo(() => {
    return reasonsList.find((r) => r.id === selectedReasonId) || reasonsList[0];
  }, [reasonsList, selectedReasonId]);

  const effectiveTargetId = params.targetId || customTargetId.trim();

  const handleSubmitReport = async () => {
    if (!effectiveTargetId) {
      toast.error("Please enter the reference ID or name of the target.");
      return;
    }

    const reasonLabel = selectedReasonObj?.label || "Safety issue reported";
    const payload: ReportPayload = {
      target_type: targetType,
      target_id: effectiveTargetId,
      reason: reasonLabel,
      details: detailsText.trim() ? detailsText.trim() : undefined,
    };

    try {
      await submitReport(payload).unwrap();
      modal.success({
        title: "Report Submitted",
        message:
          "Thank you for alerting our Trust & Safety team. We will review your report and take appropriate action.",
        confirmLabel: "View My Reports",
        onConfirm: () => {
          setActiveTab("history");
          setDetailsText("");
        },
      });
    } catch (err: any) {
      const errMsg =
        err?.data?.message ||
        err?.data?.error ||
        err?.message ||
        "Failed to submit report. Please try again.";
      modal.error({
        title: "Submission Failed",
        message: errMsg,
      });
    }
  };

  const getStatusBadge = (status: UserReportItem["status"]) => {
    switch (status) {
      case "resolved":
        return {
          bg: Palette.semantic.successBg,
          text: Palette.semantic.successGreen,
          label: "Resolved",
        };
      case "under_review":
        return {
          bg: Palette.semantic.infoLight,
          text: Palette.semantic.brandBlue,
          label: "Under Review",
        };
      case "dismissed":
        return {
          bg: Palette.neutrals.mist,
          text: Palette.neutrals.ash,
          label: "Closed",
        };
      case "pending":
      default:
        return {
          bg: Palette.semantic.warningBg,
          text: Palette.semantic.warning,
          label: "Pending Review",
        };
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={Palette.primary.darkGreen}
        translucent={false}
      />

      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trust & Safety</Text>
        <View style={styles.headerBadge}>
          {/* <Ionicons name="shield-checkmark" size={14} color={Palette.primary.forestGreen} />
          <Text style={styles.headerBadgeText}>Protected</Text> */}
        </View>
      </View>

      {/* Tab Switcher */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "form" && styles.tabButtonActive,
          ]}
          onPress={() => setActiveTab("form")}
          activeOpacity={0.8}
        >
          <Ionicons
            name="flag-outline"
            size={16}
            color={
              activeTab === "form"
                ? Palette.primary.darkGreen
                : Palette.neutrals.ash
            }
          />
          <Text
            style={[
              styles.tabButtonText,
              activeTab === "form" && styles.tabButtonTextActive,
            ]}
          >
            Submit Report
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === "history" && styles.tabButtonActive,
          ]}
          onPress={() => setActiveTab("history")}
          activeOpacity={0.8}
        >
          <Ionicons
            name="time-outline"
            size={16}
            color={
              activeTab === "history"
                ? Palette.primary.darkGreen
                : Palette.neutrals.ash
            }
          />
          <Text
            style={[
              styles.tabButtonText,
              activeTab === "history" && styles.tabButtonTextActive,
            ]}
          >
            My Reports
          </Text>
          {myReports.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{myReports.length}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      {activeTab === "form" ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Target Preview Context Card */}
            {params.targetId ? (
              <View style={styles.targetContextCard}>
                {params.image ? (
                  <Image
                    source={{ uri: params.image }}
                    style={styles.targetImage}
                  />
                ) : (
                  <View style={styles.targetImagePlaceholder}>
                    <Ionicons
                      name={
                        targetType === "property"
                          ? "home"
                          : targetType === "service_provider"
                            ? "construct"
                            : "person"
                      }
                      size={28}
                      color={Palette.primary.forestGreen}
                    />
                  </View>
                )}
                <View style={styles.targetContextMeta}>
                  <View style={styles.typeBadge}>
                    <Text style={styles.typeBadgeText}>
                      {targetType.replace("_", " ").toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.targetTitle} numberOfLines={1}>
                    {params.title || `Target ID: ${params.targetId}`}
                  </Text>
                  <Text style={styles.targetIdSubtitle} numberOfLines={1}>
                    Ref: {params.targetId}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.manualTargetSection}>
                <Text style={styles.sectionLabel}>What are you reporting?</Text>
                <View style={styles.targetTypeChipsRow}>
                  {TARGET_TYPES.map((t) => {
                    const isSelected = targetType === t.id;
                    return (
                      <TouchableOpacity
                        key={t.id}
                        style={[
                          styles.targetTypeChip,
                          isSelected && styles.targetTypeChipSelected,
                        ]}
                        onPress={() => {
                          setTargetType(t.id);
                          setSelectedReasonId(
                            t.id === "property"
                              ? "fake_listing"
                              : "fraud_account",
                          );
                        }}
                        activeOpacity={0.8}
                      >
                        <Ionicons
                          name={t.icon as any}
                          size={16}
                          color={
                            isSelected
                              ? Palette.neutrals.white
                              : Palette.primary.darkGreen
                          }
                        />
                        <Text
                          style={[
                            styles.targetTypeChipText,
                            isSelected && styles.targetTypeChipTextSelected,
                          ]}
                        >
                          {t.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.inputWrapper}>
                  <Text style={styles.inputLabel}>
                    Target Reference / ID / Name{" "}
                    <Text style={styles.requiredAsterisk}>*</Text>
                  </Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder={`e.g. Listing reference, name, or phone`}
                    placeholderTextColor={Palette.neutrals.silver}
                    value={customTargetId}
                    onChangeText={setCustomTargetId}
                    autoCapitalize="none"
                  />
                </View>
              </View>
            )}

            {/* Heading & Subtitle */}
            <View style={styles.headingSection}>
              <Text style={styles.mainTitle}>What's the issue?</Text>
              <Text style={styles.subtitle}>
                Select the option that best describes what you observed.
                Accurate reports help us investigate quickly and keep the
                community secure.
              </Text>
            </View>

            {/* Issue Options List */}
            <View style={styles.optionsContainer}>
              {reasonsList.map((item) => {
                const isSelected = selectedReasonId === item.id;
                return (
                  <TouchableOpacity
                    key={item.id}
                    activeOpacity={0.85}
                    onPress={() => setSelectedReasonId(item.id)}
                    style={[
                      styles.optionPill,
                      isSelected && styles.optionPillSelected,
                    ]}
                  >
                    <View
                      style={[
                        styles.optionIconCircle,
                        isSelected && styles.optionIconCircleSelected,
                      ]}
                    >
                      <Ionicons
                        name={item.icon as any}
                        size={18}
                        color={
                          isSelected
                            ? Palette.primary.darkGreen
                            : Palette.neutrals.white
                        }
                      />
                    </View>
                    <Text
                      style={[
                        styles.optionLabel,
                        isSelected && styles.optionLabelSelected,
                      ]}
                    >
                      {item.label}
                    </Text>
                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={20}
                        color={Palette.primary.paleGreen}
                        style={styles.checkIcon}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Additional Details Text Area */}
            <View style={styles.detailsContainer}>
              <View style={styles.detailsHeaderRow}>
                <Text style={styles.inputLabel}>
                  Additional Details (Optional)
                </Text>
                <Text style={styles.charCount}>{detailsText.length}/500</Text>
              </View>
              <TextInput
                style={styles.textArea}
                placeholder="Describe any specifics (e.g. date, discrepancies, contact details)..."
                placeholderTextColor={Palette.neutrals.silver}
                multiline
                numberOfLines={4}
                maxLength={500}
                value={detailsText}
                onChangeText={setDetailsText}
                textAlignVertical="top"
              />
            </View>

            {/* Actions Row */}
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                activeOpacity={0.85}
                onPress={() => router.back()}
                disabled={isSubmitting}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.submitBtn,
                  (!effectiveTargetId || isSubmitting) &&
                    styles.submitBtnDisabled,
                ]}
                activeOpacity={0.85}
                onPress={handleSubmitReport}
                disabled={!effectiveTargetId || isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator
                    size="small"
                    color={Palette.neutrals.white}
                  />
                ) : (
                  <>
                    <Ionicons
                      name="send"
                      size={16}
                      color={Palette.neutrals.white}
                    />
                    <Text style={styles.submitBtnText}>Submit Report</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        /* Report History Tab */
        <ScrollView
          contentContainerStyle={styles.historyScrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetchingReports}
              onRefresh={refetchReports}
              colors={[Palette.primary.forestGreen]}
              tintColor={Palette.primary.forestGreen}
            />
          }
        >
          {isLoadingReports ? (
            <View style={styles.centerLoading}>
              <ActivityIndicator
                size="large"
                color={Palette.primary.forestGreen}
              />
              <Text style={styles.loadingText}>Loading your reports...</Text>
            </View>
          ) : myReports.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Ionicons
                  name="shield-outline"
                  size={42}
                  color={Palette.primary.forestGreen}
                />
              </View>
              <Text style={styles.emptyTitle}>No Reports Filed</Text>
              <Text style={styles.emptySubtitle}>
                You haven't reported any listings or accounts yet. When you
                report an incident, you can track its investigation status here.
              </Text>
              <TouchableOpacity
                style={styles.newReportBtn}
                activeOpacity={0.8}
                onPress={() => setActiveTab("form")}
              >
                <Ionicons
                  name="flag-outline"
                  size={18}
                  color={Palette.neutrals.white}
                />
                <Text style={styles.newReportBtnText}>Submit a Report</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.reportsList}>
              <Text style={styles.reportsCountHeader}>
                {myReports.length}{" "}
                {myReports.length === 1 ? "Report" : "Reports"} Filed
              </Text>
              {myReports.map((report) => {
                const badge = getStatusBadge(report.status);
                const createdDate = report.created_at
                  ? new Date(report.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "Recent";

                return (
                  <View key={report.id} style={styles.reportCard}>
                    <View style={styles.reportCardTop}>
                      <View style={styles.reportTypeBadge}>
                        <Text style={styles.reportTypeBadgeText}>
                          {(report.target_type || "Listing").toUpperCase()}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.statusBadge,
                          { backgroundColor: badge.bg },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusBadgeText,
                            { color: badge.text },
                          ]}
                        >
                          {badge.label}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.reportReasonTitle}>
                      {report.reason}
                    </Text>

                    {report.details ? (
                      <Text
                        style={styles.reportDetailsSnippet}
                        numberOfLines={2}
                      >
                        "{report.details}"
                      </Text>
                    ) : null}

                    <View style={styles.reportCardFooter}>
                      <Text style={styles.reportRefText} numberOfLines={1}>
                        Ref: {report.target_id || report.id}
                      </Text>
                      <Text style={styles.reportDateText}>{createdDate}</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.white,
    fontSize: 18,
  },
  headerBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  headerBadgeText: {
    fontFamily: "P600",
    fontSize: 12,
    color: Palette.primary.forestGreen,
  },
  tabBar: {
    flexDirection: "row",
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.md,
    paddingBottom: SpacingScale.sm,
    gap: SpacingScale.sm,
  },
  tabButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: BorderRadius.lg,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    gap: 6,
  },
  tabButtonActive: {
    backgroundColor: Palette.neutrals.offWhite,
  },
  tabButtonText: {
    fontFamily: "P600",
    fontSize: 13,
    color: Palette.neutrals.mist,
  },
  tabButtonTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: "P700",
  },
  countBadge: {
    backgroundColor: Palette.accent.gold,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  countBadgeText: {
    fontFamily: "P700",
    fontSize: 11,
    color: Palette.neutrals.ink,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: Palette.neutrals.offWhite,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.lg,
  },
  targetContextCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.sm,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.sm,
  },
  targetImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: Palette.neutrals.lightGrey,
  },
  targetImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  targetContextMeta: {
    flex: 1,
    gap: 2,
  },
  typeBadge: {
    alignSelf: "flex-start",
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  typeBadgeText: {
    fontFamily: "P700",
    fontSize: 10,
    color: Palette.primary.darkGreen,
  },
  targetTitle: {
    fontFamily: "P700",
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  targetIdSubtitle: {
    fontFamily: "P400",
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  manualTargetSection: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.sm,
  },
  sectionLabel: {
    fontFamily: "P700",
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  targetTypeChipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  targetTypeChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: BorderRadius.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    gap: 6,
  },
  targetTypeChipSelected: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  targetTypeChipText: {
    fontFamily: "P600",
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  targetTypeChipTextSelected: {
    color: Palette.neutrals.white,
  },
  inputWrapper: {
    marginTop: 6,
    gap: 6,
  },
  inputLabel: {
    fontFamily: "P600",
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  requiredAsterisk: {
    color: Palette.semantic.error,
  },
  textInput: {
    backgroundColor: Palette.neutrals.mist,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: "P400",
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  headingSection: {
    gap: 4,
  },
  mainTitle: {
    fontFamily: "P700",
    fontSize: 20,
    color: Palette.neutrals.ink,
  },
  subtitle: {
    fontFamily: "P400",
    fontSize: 13,
    color: Palette.neutrals.ash,
    lineHeight: 18,
  },
  optionsContainer: {
    gap: 10,
  },
  optionPill: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  optionPillSelected: {
    borderWidth: 2,
    borderColor: Palette.primary.paleGreen,
  },
  optionIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  optionIconCircleSelected: {
    backgroundColor: Palette.primary.paleGreen,
  },
  optionLabel: {
    fontFamily: "P600",
    color: Palette.neutrals.white,
    flex: 1,
    fontSize: 13,
  },
  optionLabelSelected: {
    color: Palette.neutrals.white,
    fontFamily: "P700",
  },
  checkIcon: {
    marginLeft: 4,
  },
  detailsContainer: {
    gap: 6,
  },
  detailsHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  charCount: {
    fontFamily: "P400",
    fontSize: 11,
    color: Palette.neutrals.silver,
  },
  textArea: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "P400",
    fontSize: 13,
    color: Palette.neutrals.ink,
    minHeight: 80,
  },
  actionsRow: {
    flexDirection: "row",
    gap: SpacingScale.md,
    marginTop: SpacingScale.sm,
    marginBottom: SpacingScale.xl,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.neutrals.mist,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: {
    fontFamily: "P600",
    fontSize: 14,
    color: Palette.neutrals.charcoal,
  },
  submitBtn: {
    flex: 2,
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontFamily: "P700",
    fontSize: 14,
    color: Palette.neutrals.white,
  },
  historyScrollContent: {
    flexGrow: 1,
    backgroundColor: Palette.neutrals.offWhite,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
  },
  centerLoading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SpacingScale["3xl"],
    gap: SpacingScale.md,
  },
  loadingText: {
    fontFamily: "P500",
    fontSize: 14,
    color: Palette.neutrals.ash,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SpacingScale["3xl"],
    paddingHorizontal: SpacingScale.xl,
    gap: SpacingScale.md,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontFamily: "P700",
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  emptySubtitle: {
    fontFamily: "P400",
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: "center",
    lineHeight: 19,
  },
  newReportBtn: {
    marginTop: SpacingScale.sm,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: BorderRadius.full,
    gap: 8,
  },
  newReportBtnText: {
    fontFamily: "P700",
    fontSize: 14,
    color: Palette.neutrals.white,
  },
  reportsList: {
    gap: SpacingScale.md,
  },
  reportsCountHeader: {
    fontFamily: "P700",
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  reportCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 8,
  },
  reportCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  reportTypeBadge: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  reportTypeBadgeText: {
    fontFamily: "P700",
    fontSize: 10,
    color: Palette.primary.darkGreen,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
  },
  statusBadgeText: {
    fontFamily: "P600",
    fontSize: 11,
  },
  reportReasonTitle: {
    fontFamily: "P700",
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  reportDetailsSnippet: {
    fontFamily: "P400",
    fontSize: 12,
    color: Palette.neutrals.slate,
    fontStyle: "italic",
  },
  reportCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: Palette.neutrals.mist,
    paddingTop: 8,
    marginTop: 4,
  },
  reportRefText: {
    fontFamily: "P500",
    fontSize: 11,
    color: Palette.neutrals.silver,
    flex: 1,
  },
  reportDateText: {
    fontFamily: "P400",
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
});
