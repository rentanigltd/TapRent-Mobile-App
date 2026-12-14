import {
  ReasonOption,
  ReportHeader,
  ReportHistoryList,
  ReportReasonList,
  ReportTabs,
  ReportTargetCard,
} from "@/components/report";
import { SpacingScale, Surface } from "@/constants/theme";
import {
  useGetMyReportsQuery,
  useSubmitReportMutation,
} from "@/services/reportApi";
import { ReportPayload, ReportTargetType } from "@/types/report";
import { useToast } from "@omnitoast/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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

export default function ReportScreen() {
  const router = useRouter();
  const { toast, modal } = useToast();

  const params = useLocalSearchParams<{
    targetType?: string;
    targetId?: string;
    title?: string;
    image?: string;
  }>();

  // Tab State
  const [activeTab, setActiveTab] = useState<"form" | "history">("form");

  // Form State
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

const REASON_CATEGORY_MAP: Record<string, string> = {
  fake_listing: "fake_listing",
  hidden_costs: "fraudulent_pricing",
  inaccurate_info: "inaccurate_info",
  slow_communication: "unresponsive_host",
  scam_fraud: "fee_extortion_scam",
  fraud_account: "fraudulent_account",
  harassment: "harassment",
  breach_contract: "breach_contract",
  payment_fraud: "fee_extortion_scam",
  other: "other_policy_violation",
};

  const handleSubmitReport = async () => {
    if (!effectiveTargetId) {
      toast.error("Please enter a reference name or ID.");
      return;
    }

    const reasonLabel = selectedReasonObj?.label || "Safety issue reported";
    const reasonCategory =
      REASON_CATEGORY_MAP[selectedReasonId] ||
      selectedReasonId ||
      "other_policy_violation";
    const reportTitle = params.title
      ? `${params.title} - ${reasonLabel}`
      : reasonLabel;
    const reportDescription =
      detailsText.trim() || `${reasonLabel}. Reported via mobile app.`;
    const attachments = params.image ? [params.image] : [];

    const payload: ReportPayload = {
      target_type: targetType,
      target_id: effectiveTargetId,
      reason_category: reasonCategory,
      title: reportTitle,
      description: reportDescription,
      attachments,
      reason: reasonLabel,
      details: detailsText.trim() ? detailsText.trim() : undefined,
    };

    try {
      const res = await submitReport(payload).unwrap();
      modal.success({
        title: "Report Submitted",
        message:
          res?.title ||
          res?.reason ||
          "Your report has been submitted. We will review it shortly.",
        confirmLabel: "View My Reports",
        onConfirm: () => {
          setActiveTab("history");
          setDetailsText("");
          refetchReports();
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

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Surface.card}
        translucent={false}
      />

      {/* Header Bar */}
      <ReportHeader onBack={() => router.back()} title="Report an Issue" />

      {/* Tab Switcher */}
      <ReportTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        reportsCount={myReports.length}
      />

      {/* Main Content */}
      {activeTab === "form" ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        >
          <ScrollView
            contentContainerStyle={[styles.scrollContent, { paddingBottom: 120 }]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            {/* Target Card / Target Selector */}
            <ReportTargetCard
              targetType={targetType}
              onTargetTypeChange={(type) => {
                setTargetType(type);
                setSelectedReasonId(
                  type === "property" ? "fake_listing" : "fraud_account",
                );
              }}
              targetId={params.targetId}
              targetTitle={params.title}
              targetImage={params.image}
              customTargetId={customTargetId}
              onCustomTargetIdChange={setCustomTargetId}
            />

            {/* Reason Options List, Details, and Submit Actions */}
            <ReportReasonList
              reasons={reasonsList}
              selectedReasonId={selectedReasonId}
              onSelectReason={setSelectedReasonId}
              detailsText={detailsText}
              onDetailsChange={setDetailsText}
              onSubmit={handleSubmitReport}
              onCancel={() => router.back()}
              isSubmitting={isSubmitting}
              canSubmit={Boolean(effectiveTargetId) && !isSubmitting}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        /* Report History Tab */
        <ReportHistoryList
          reports={myReports}
          isLoading={isLoadingReports}
          isFetching={isFetchingReports}
          onRefresh={refetchReports}
          onNewReportPress={() => setActiveTab("form")}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.lg,
  },
});
