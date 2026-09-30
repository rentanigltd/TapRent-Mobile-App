import {
  ReasonOption,
  ReportHeader,
  ReportHistoryList,
  ReportReasonList,
  ReportTabs,
  ReportTargetCard,
} from "@/components/report";
import { Palette, SpacingScale } from "@/constants/theme";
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

  const handleSubmitReport = async () => {
    if (!effectiveTargetId) {
      toast.error("Please enter a reference name or ID.");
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
      const res = await submitReport(payload).unwrap();
      console.log("Res", res);
      modal.success({
        title: "Report Submitted",
        message:
          res?.reason ||
          "Your report has been submitted. We will review it shortly.",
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

  return (
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={Palette.primary.darkGreen}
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
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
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
    backgroundColor: Palette.primary.darkGreen,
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
});
