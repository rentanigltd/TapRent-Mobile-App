import { formatServiceProviderCategoryLabel } from "@/constants/serviceProviderTaxonomy";
import { selectAccountType, selectUser } from "@/features/auth/authSelectors";
import { useGetEntitlementsQuery } from "@/services/billingApi";
import { useCreateConversationMutation } from "@/services/chatApi";
import {
  useGetJobByIdQuery,
  useGetMySubmittedProposalsQuery,
  useSubmitProposalMutation,
  useWithdrawProposalMutation,
} from "@/services/jobsApi";
import {
  useClaimFreeTrialMutation,
  useGetServiceProviderProfileQuery,
} from "@/services/serviceProviderApi";
import { JobApplication, JobListing } from "@/types/job";
import {
  formatJobDisplayTime,
  formatJobTimestamp,
  resolveJobApplicationCount,
  resolveJobOwnerName,
} from "@/utils/jobFormatting";
import { useToast } from "@omnitoast/native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";

export interface JobDetailsData {
  id: string;
  title: string;
  category: string;
  clientName: string;
  clientAvatar: string;
  clientRating: string;
  clientReviewsCount: number;
  memberSince: string;
  timeAgo: string;
  location: string;
  priceRange: string;
  scopeOfWork: string[];
  description: string;
  isRedacted: boolean;
  status: string;
  ownerId?: string;
  applicationCount?: number | null;
}

function formatBudget(job?: JobListing): string {
  if (!job) return "₦0";
  if (job.budget_amount) return `₦${job.budget_amount.toLocaleString()}`;
  if (job.budget_min && job.budget_max) {
    return `₦${job.budget_min.toLocaleString()} - ₦${job.budget_max.toLocaleString()}`;
  }
  return "Negotiable";
}

export function useJobDetails() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; devLock?: string }>();
  const jobId = params.id || "";
  const isDevLocked = __DEV__ && params.devLock === "1";
  const { modal } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const {
    data: jobData,
    isLoading: isJobLoading,
    isError: isJobError,
    refetch: refetchJob,
  } = useGetJobByIdQuery(jobId, {
    skip: !jobId,
  });

  const { data: myProposals, refetch: refetchProposals } =
    useGetMySubmittedProposalsQuery(undefined, {
      skip: !jobId,
    });

  const [submitProposalMutation, { isLoading: isSubmitting }] =
    useSubmitProposalMutation();
  const [withdrawProposalMutation, { isLoading: isWithdrawing }] =
    useWithdrawProposalMutation();
  const [claimTrialMutation, { isLoading: isClaimingTrial }] =
    useClaimFreeTrialMutation();
  const [createConversation, { isLoading: isCreatingConversation }] =
    useCreateConversationMutation();

  // Find active application for this job
  const existingApplication: JobApplication | undefined = useMemo(() => {
    if (jobData?.my_application) return jobData.my_application;
    if (myProposals && jobId) {
      return myProposals.find(
        (p) => p.job_id === jobId && p.status !== "withdrawn",
      );
    }
    return undefined;
  }, [jobData, myProposals, jobId]);

  const isApplied = Boolean(
    existingApplication && existingApplication.status !== "withdrawn",
  );
  const appliedDate = existingApplication
    ? formatJobTimestamp(existingApplication.created_at)
    : "";
  const proposedQuote = existingApplication
    ? existingApplication.proposed_amount.toLocaleString()
    : "";
  const proposedNote = existingApplication?.message || "";

  const { data: entitlements, isLoading: isLoadingEntitlements } = useGetEntitlementsQuery(
    undefined,
    { refetchOnMountOrArgChange: true }
  );
  const { data: spProfileRes } = useGetServiceProviderProfileQuery(undefined, {
    skip: accountType !== "Service Provider",
    refetchOnMountOrArgChange: true,
  });
  const spProfile = (spProfileRes as any)?.data ?? spProfileRes;
  const isTrialActive = Number(spProfile?.trial_days_remaining ?? 0) > 0;
  const hasClaimedTrial = Boolean(
    spProfile?.has_claimed_trial ||
    spProfile?.trial_start_date ||
    spProfile?.trial_end_date
  );
  const [passModalVisible, setPassModalVisible] = useState(false);

  const hasJobPlugAccess = useMemo(() => {
    if (isDevLocked) return false;
    if (isTrialActive) return true;
    return Boolean(
      entitlements?.some(
        (e) =>
          (e.service_code === "job_plug" || e.service_code === "prime_access") &&
          (e.has_access || e.status === "active")
      )
    );
  }, [entitlements, isDevLocked, isTrialActive]);

  const isPaywalled =
    Boolean(jobData?.is_redacted) ||
    isDevLocked ||
    (accountType === "Service Provider" && !isLoadingEntitlements && !hasJobPlugAccess);

  const job: JobDetailsData = useMemo(() => {
    if (!jobData) {
      return {
        id: jobId,
        title: "Loading Job Details...",
        category: "Artisan Service",
        clientName: "Client",
        clientAvatar: "",
        clientRating: "5.0 ★",
        clientReviewsCount: 0,
        memberSince: "Member",
        timeAgo: "Just now",
        location: "Nigeria",
        priceRange: "Negotiable",
        scopeOfWork: [],
        description: "",
        isRedacted: false,
        status: "published",
        ownerId: undefined,
      };
    }

    const locParts = isPaywalled
      ? [jobData.state ? `${jobData.state} (Exact address locked)` : "Location locked"]
      : [
          jobData.address,
          jobData.lga,
          jobData.city,
          jobData.state,
        ].filter(Boolean);
    const location = locParts.length > 0 ? locParts.join(", ") : "Nigeria";

    // Parse description or attachments into scope items if available
    const scopeOfWork: string[] = [];
    if (jobData.service_type) {
      scopeOfWork.push(`Service Category: ${jobData.service_type}`);
    }
    if (jobData.scheduled_date) {
      scopeOfWork.push(
        `Scheduled Target Date: ${new Date(jobData.scheduled_date).toLocaleDateString()}`,
      );
    }
    if (jobData.category) {
      scopeOfWork.push(
        `Trade Required: ${formatServiceProviderCategoryLabel(jobData.category)}`
      );
    }
    if (scopeOfWork.length === 0) {
      scopeOfWork.push("Verify work site and scope upon arrival");
      scopeOfWork.push("Provide itemized invoice for materials if required");
    }

    return {
      id: jobData.id,
      title: jobData.title,
      category: formatServiceProviderCategoryLabel(jobData.category),
      clientName: isPaywalled
        ? "Verified Client"
        : resolveJobOwnerName(jobData, "Client"),
      clientAvatar: isPaywalled ? "" : jobData.owner?.avatar_url || "",
      clientRating: "4.9 ★",
      clientReviewsCount: 8,
      memberSince: "2024",
      timeAgo: formatJobDisplayTime(jobData),
      location,
      priceRange: formatBudget(jobData),
      scopeOfWork,
      description: jobData.description,
      isRedacted: isPaywalled,
      status: jobData.status,
      ownerId: jobData.owner_id,
      applicationCount: resolveJobApplicationCount(jobData),
    };
  }, [isPaywalled, jobData, jobId]);

  const handleUpgradePlan = () => {
    router.push("/(app)/profile/premium" as any);
  };

  const handleApplySubmit = async (
    quote: string,
    note: string,
    durationDays: number = 1,
  ) => {
    if (!hasJobPlugAccess) {
      setPassModalVisible(true);
      return;
    }

    const cleanQuote = quote.replace(/,/g, "").trim();
    const parsedQuote = parseFloat(cleanQuote);
    if (isNaN(parsedQuote) || parsedQuote <= 0) {
      modal.error({
        title: "Invalid Quote",
        message: "Please enter a valid estimated fee proposal in Naira.",
      });
      return;
    }

    if (!note.trim()) {
      modal.error({
        title: "Cover Note Required",
        message:
          "Please provide a brief availability note or pitch to the client.",
      });
      return;
    }

    try {
      await submitProposalMutation({
        jobId,
        body: {
          proposed_amount: parsedQuote,
          estimated_duration_days: durationDays || 1,
          message: note.trim(),
          currency: "NGN",
        },
      }).unwrap();

      modal.success({
        title: "Success",
        message: `Application submitted to ${job.clientName}! You will be notified when the client responds.`,
      });
      refetchJob();
      refetchProposals();
    } catch (err: any) {
      const msg =
        err?.data?.error || err?.data?.message || "Failed to submit proposal.";
      modal.error({
        title: "Error",
        message: msg,
      });
    }
  };

  const handleRevokeApplication = () => {
    if (!existingApplication) return;

    modal.info({
      title: "Revoke Application",
      message: "Are you sure you want to withdraw your proposal for this job?",
      confirmLabel: "Withdraw",
      cancelLabel: "Cancel",
      onConfirm: async () => {
        try {
          const res = await withdrawProposalMutation({
            jobId,
            appId: existingApplication.id,
          }).unwrap();

          console.log("res", res);

          modal.success({
            title: "Success",
            message: "Application withdrawn successfully.",
          });
          refetchJob();
          refetchProposals();
        } catch (err: any) {
          const msg =
            err?.data?.error ||
            err?.data?.message ||
            "Failed to withdraw application.";
          modal.error({
            title: "Error",
            message: msg,
          });
        }
      },
    });
  };

  const handleClaimTrial = async () => {
    if (accountType !== 'Service Provider' && user?.accountType !== 'Service Provider') {
      modal.info({
        title: "Artisan Profile Required",
        message: "The 30-day free trial is exclusively for registered Service Providers / Artisans. Please switch your persona or complete your Service Provider profile setup to claim your trial.",
        confirmLabel: "Setup Profile",
        cancelLabel: "Cancel",
        onConfirm: () => {
          router.push('/(app)/profile/switch-type' as any);
        },
      });
      return;
    }

    try {
      const res = await claimTrialMutation().unwrap();
      modal.success({
        title: "Success",
        message:
          res.message ||
          "Your 30-day free trial has been activated! You can now view all unredacted job locations and submit bids.",
      });
      refetchJob();
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        "Could not claim free trial. Profile may require admin verification first.";
      modal.error({
        title: "Error",
        message: msg,
      });
    }
  };

  const handleChatWithClient = async () => {
    if (isPaywalled || !hasJobPlugAccess) {
      setPassModalVisible(true);
      return;
    }
    const recipientId = job.ownerId || job.id;
    if (!recipientId) {
      modal.error({
        title: "Cannot Start Conversation",
        message: "Client details could not be resolved for this job posting.",
      });
      return;
    }

    try {
      const draftMessage = `Hello ${job.clientName}, I am contacting you regarding your job "${job.title}".`;
      const response = await createConversation({
        recipient_id: recipientId,
        context_type: "service_request",
        context_id: job.id,
      }).unwrap();

      const convId = response?.data?.id || (response as any)?.id;
      if (!convId || typeof convId !== "string" || convId.startsWith("chat_")) {
        modal.error({
          title: "Conversation Error",
          message: "Failed to establish a valid conversation with the client. Please try again.",
        });
        return;
      }

      router.push({
        pathname: "/(app)/message/details",
        params: {
          id: convId,
          userName: job.clientName,
          userAvatar: job.clientAvatar,
          draftMessage,
        },
      });
    } catch (err: any) {
      const errorMessage =
        err?.data?.message ||
        err?.data?.error ||
        err?.message ||
        "Unable to start a conversation with the client. Please check your connection and try again.";
      modal.error({
        title: "Message Failed",
        message: errorMessage,
      });
    }
  };

  const handleGoBack = () => {
    router.back();
  };

  return {
    job,
    isJobLoading,
    isJobError,
    refetchJob,
    isApplied,
    appliedDate,
    proposedQuote,
    proposedNote,
    isSubmitting,
    isWithdrawing,
    isClaimingTrial,
    isCreatingConversation,
    handleApplySubmit,
    handleRevokeApplication,
    handleClaimTrial,
    handleUpgradePlan,
    hasClaimedTrial,
    handleChatWithClient,
    handleGoBack,
    passModalVisible,
    setPassModalVisible,
  };
}
