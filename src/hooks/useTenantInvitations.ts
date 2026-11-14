import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import {
  useAcceptApplicationMutation,
  useGetLandlordApplicationsQuery,
  useRejectApplicationMutation,
} from '@/services/landlordApi';
import { useGetMyPropertiesQuery } from '@/services/propertiesApi';
import {
  useCancelTenantApplicationMutation,
  useGetTenantApplicationsQuery,
} from '@/services/tenantApi';
import { RentApplicationData } from '@/types/tenant';
import {
  canRoleReviewOwnerApplications,
  canRoleViewTenantApplications,
  ClassifiedApplicationError,
  classifyApplicationError,
  NormalizedTenantApplication,
  normalizeLandlordApplication,
  normalizeTenantApplication,
  RentComparisonStatus,
  ReviewerCardStatus,
  VerifiedPropertySummary,
} from '@/utils/applicationNormalizer';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

export interface ApplicationItem {
  id: string;
  propertyId: string;
  name: string;
  phone: string;
  email: string | null;
  property: string;
  propertyAddress: string | null;
  status: ReviewerCardStatus;
  rawStatus: string;
  isActionable: boolean;
  date: string;
  askingRentDisplay: string;
  offeredRentDisplay: string;
  hasAskingRent: boolean;
  hasOfferedRent: boolean;
  comparisonStatus: RentComparisonStatus;
  comparisonLabel: string;
  proposedMoveInDisplay: string;
  leaseDurationDisplay: string;
  notes: string | null;
  matchedProperty: VerifiedPropertySummary | null;
}

export function useTenantInvitations() {
  const router = useRouter();
  const { modal, toast } = useToast();
  const accountType = useSelector(selectAccountType);
  const currentUser = useSelector(selectUser);

  const backendRole = currentUser?.activeRole;
  const isOwnerReviewer = canRoleReviewOwnerApplications(accountType, backendRole);
  const isTenantViewer = canRoleViewTenantApplications(accountType, backendRole);

  // Reviewer detail modal state
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null);
  const [isReviewModalVisible, setIsReviewModalVisible] = useState(false);

  // Tenant detail modal state
  const [selectedTenantApplicationId, setSelectedTenantApplicationId] = useState<
    string | null
  >(null);
  const [isTenantDetailModalVisible, setIsTenantDetailModalVisible] = useState(false);

  // Clear any open application detail state when role or user changes
  useEffect(() => {
    setSelectedApplicationId(null);
    setIsReviewModalVisible(false);
    setSelectedTenantApplicationId(null);
    setIsTenantDetailModalVisible(false);
  }, [accountType, currentUser?.id, backendRole]);

  const {
    data: applicationsRes,
    isLoading: isLoadingLandlordApps,
    isFetching: isFetchingLandlordApps,
    isError: isLandlordAppsError,
    error: landlordAppsError,
    refetch: refetchLandlordApps,
  } = useGetLandlordApplicationsQuery(undefined, {
    skip: !isOwnerReviewer,
  });

  const { data: myProperties } = useGetMyPropertiesQuery(undefined, {
    skip: !isOwnerReviewer,
  });

  const {
    data: tenantAppsRes,
    isLoading: isLoadingTenantApps,
    isFetching: isFetchingTenantApps,
    isError: isTenantAppsError,
    error: tenantAppsError,
    refetch: refetchTenantApps,
  } = useGetTenantApplicationsQuery(undefined, {
    skip: !isTenantViewer,
  });

  const [acceptApplication, { isLoading: isAccepting }] =
    useAcceptApplicationMutation();
  const [rejectApplication, { isLoading: isRejecting }] =
    useRejectApplicationMutation();
  const [cancelTenantApplication, { isLoading: isCancellingTenantApp }] =
    useCancelTenantApplicationMutation();

  const propertiesById = useMemo(() => {
    const map = new Map<string, VerifiedPropertySummary>();
    if (Array.isArray(myProperties)) {
      for (const prop of myProperties) {
        if (prop && typeof prop.id === 'string' && prop.id) {
          map.set(prop.id, prop);
        }
      }
    }
    return map;
  }, [myProperties]);

  const applications: ApplicationItem[] = useMemo(() => {
    if (!isOwnerReviewer) return [];
    const rawList = applicationsRes?.data || [];
    if (!Array.isArray(rawList)) return [];

    const mapped: ApplicationItem[] = [];
    for (const item of rawList) {
      const targetPropId = item?.property_id || item?.property?.id || '';
      const matchedProperty = targetPropId
        ? propertiesById.get(targetPropId) || null
        : null;
      const normalized = normalizeLandlordApplication(item, matchedProperty);
      if (!normalized) continue;

      mapped.push({
        id: normalized.id,
        propertyId: normalized.propertyId,
        name: normalized.applicant.fullName,
        phone: normalized.applicant.contactSummary,
        email: normalized.applicant.email,
        property: normalized.propertyTitle,
        propertyAddress: normalized.propertyAddress,
        status: normalized.cardStatus,
        rawStatus: normalized.status,
        isActionable: normalized.isActionable,
        date: normalized.submittedDateDisplay,
        askingRentDisplay: normalized.askingRentDisplay,
        offeredRentDisplay: normalized.offeredRentDisplay,
        hasAskingRent: normalized.rentComparison.hasAskingRent,
        hasOfferedRent: normalized.rentComparison.hasOfferedRent,
        comparisonStatus: normalized.rentComparison.comparisonStatus,
        comparisonLabel: normalized.rentComparison.comparisonLabel,
        proposedMoveInDisplay: normalized.proposedMoveInDisplay,
        leaseDurationDisplay: normalized.leaseDurationDisplay,
        notes: normalized.notes,
        matchedProperty,
      });
    }

    return mapped;
  }, [isOwnerReviewer, applicationsRes, propertiesById]);

  const tenantApplications: NormalizedTenantApplication[] = useMemo(() => {
    if (!isTenantViewer) return [];
    const rawList = tenantAppsRes?.data || [];
    if (!Array.isArray(rawList)) return [];

    const mapped: NormalizedTenantApplication[] = [];
    for (const item of rawList) {
      const normalized = normalizeTenantApplication(item);
      if (normalized) {
        mapped.push(normalized);
      }
    }
    return mapped;
  }, [isTenantViewer, tenantAppsRes]);

  const selectedRawTenantApplication: RentApplicationData | null = useMemo(() => {
    if (!isTenantViewer || !selectedTenantApplicationId) return null;
    const rawList = tenantAppsRes?.data || [];
    if (!Array.isArray(rawList)) return null;
    return (
      rawList.find((item) => item && item.id === selectedTenantApplicationId) ||
      null
    );
  }, [isTenantViewer, selectedTenantApplicationId, tenantAppsRes]);

  const selectedMatchedProperty: VerifiedPropertySummary | null = useMemo(() => {
    if (!selectedApplicationId) return null;
    const found = applications.find((a) => a.id === selectedApplicationId);
    return found?.matchedProperty || null;
  }, [applications, selectedApplicationId]);

  const errorInfo: ClassifiedApplicationError | null = useMemo(() => {
    if (isOwnerReviewer && isLandlordAppsError) {
      return classifyApplicationError(landlordAppsError);
    }
    if (isTenantViewer && isTenantAppsError) {
      return classifyApplicationError(tenantAppsError);
    }
    return null;
  }, [
    isOwnerReviewer,
    isLandlordAppsError,
    landlordAppsError,
    isTenantViewer,
    isTenantAppsError,
    tenantAppsError,
  ]);

  const handleNavigateToAssignTenant = useCallback(() => {
    if (!isOwnerReviewer) return;
    router.push('/(app)/profile/add-tenant');
  }, [isOwnerReviewer, router]);

  const handleOpenApplicationReview = useCallback(
    (id: string) => {
      if (!isOwnerReviewer || !id) return;
      setSelectedApplicationId(id);
      setIsReviewModalVisible(true);
    },
    [isOwnerReviewer]
  );

  const handleCloseApplicationReview = useCallback(() => {
    setIsReviewModalVisible(false);
    setSelectedApplicationId(null);
  }, []);

  const handleOpenTenantApplication = useCallback(
    (id: string) => {
      if (!isTenantViewer || !id) return;
      setSelectedTenantApplicationId(id);
      setIsTenantDetailModalVisible(true);
    },
    [isTenantViewer]
  );

  const handleCloseTenantApplication = useCallback(() => {
    setIsTenantDetailModalVisible(false);
    setSelectedTenantApplicationId(null);
  }, []);

  /**
   * Mandatory Decision Gate:
   * Invoking card-level status actions opens the authoritative detail review modal first
   * rather than mutating application status without inspecting the applicant's offer terms.
   */
  const handleUpdateStatus = useCallback(
    (id: string, _newStatus?: 'Approved' | 'Declined') => {
      handleOpenApplicationReview(id);
    },
    [handleOpenApplicationReview]
  );

  const handleAcceptApplication = useCallback(
    async (
      id: string
    ): Promise<{ success: boolean; message?: string }> => {
      if (!isOwnerReviewer) {
        return {
          success: false,
          message: 'Unauthorized: Only Landlord or Agent accounts can approve applications.',
        };
      }
      if (isAccepting || isRejecting) {
        return {
          success: false,
          message: 'A decision is already being processed.',
        };
      }

      try {
        const res = await acceptApplication(id).unwrap();
        if ((res as unknown as Record<string, unknown>)?.success === false) {
          const msg =
            res?.message || 'Unable to approve tenancy application.';
          return { success: false, message: msg };
        }

        const successMessage =
          res?.message ||
          'Tenancy application approved. Note: Approval confirms the proposed terms and is not proof of rent payment.';

        modal.success({
          title: 'Application Approved',
          message: successMessage,
        });
        refetchLandlordApps();
        return { success: true, message: successMessage };
      } catch (err: unknown) {
        const classified = classifyApplicationError(err);
        return { success: false, message: classified.message };
      }
    },
    [
      isOwnerReviewer,
      isAccepting,
      isRejecting,
      acceptApplication,
      modal,
      refetchLandlordApps,
    ]
  );

  const handleRejectApplication = useCallback(
    async (
      id: string,
      reason?: string
    ): Promise<{ success: boolean; message?: string }> => {
      if (!isOwnerReviewer) {
        return {
          success: false,
          message: 'Unauthorized: Only Landlord or Agent accounts can decline applications.',
        };
      }
      if (isAccepting || isRejecting) {
        return {
          success: false,
          message: 'A decision is already being processed.',
        };
      }

      try {
        const res = await rejectApplication({
          application_id: id,
          reason:
            reason?.trim() || 'Application declined by landlord after reviewing terms.',
        }).unwrap();

        if ((res as unknown as Record<string, unknown>)?.success === false) {
          const msg =
            res?.message || 'Unable to decline tenancy application.';
          return { success: false, message: msg };
        }

        const successMessage =
          res?.message || 'Tenancy application declined.';

        modal.success({
          title: 'Application Declined',
          message: successMessage,
        });
        refetchLandlordApps();
        return { success: true, message: successMessage };
      } catch (err: unknown) {
        const classified = classifyApplicationError(err);
        return { success: false, message: classified.message };
      }
    },
    [
      isOwnerReviewer,
      isAccepting,
      isRejecting,
      rejectApplication,
      modal,
      refetchLandlordApps,
    ]
  );

  const handleWithdrawTenantApplication = useCallback(
    async (
      reason?: string,
      targetId?: string
    ): Promise<{ success: boolean; message?: string }> => {
      const appId = targetId || selectedTenantApplicationId;
      if (!isTenantViewer || !appId) {
        return {
          success: false,
          message: 'No valid application identifier found to withdraw.',
        };
      }

      try {
        const res = await cancelTenantApplication({
          application_id: appId,
          reason: reason?.trim() || undefined,
        }).unwrap();

        if ((res as unknown as Record<string, unknown>)?.success === false) {
          return {
            success: false,
            message: res?.message || 'Unable to withdraw application.',
          };
        }

        const msg =
          res?.message || 'Your tenancy application has been withdrawn.';
        toast.success(msg);
        refetchTenantApps();
        return { success: true, message: msg };
      } catch (err: unknown) {
        const classified = classifyApplicationError(err);
        return { success: false, message: classified.message };
      }
    },
    [
      isTenantViewer,
      selectedTenantApplicationId,
      cancelTenantApplication,
      toast,
      refetchTenantApps,
    ]
  );

  const refetch = useCallback(() => {
    if (isOwnerReviewer) {
      return refetchLandlordApps();
    }
    if (isTenantViewer) {
      return refetchTenantApps();
    }
    return Promise.resolve();
  }, [isOwnerReviewer, isTenantViewer, refetchLandlordApps, refetchTenantApps]);

  const isLoading = isOwnerReviewer
    ? isLoadingLandlordApps || isFetchingLandlordApps
    : isTenantViewer
      ? isLoadingTenantApps || isFetchingTenantApps
      : false;

  return {
    router,
    accountType,
    isOwnerReviewer,
    isTenantViewer,
    applications,
    tenantApplications,
    selectedApplicationId,
    selectedMatchedProperty,
    isReviewModalVisible,
    selectedTenantApplicationId,
    selectedRawTenantApplication,
    isTenantDetailModalVisible,
    isLoading,
    isProcessing: isAccepting || isRejecting || isCancellingTenantApp,
    errorInfo,
    handleNavigateToAssignTenant,
    handleOpenApplicationReview,
    handleCloseApplicationReview,
    handleOpenTenantApplication,
    handleCloseTenantApplication,
    handleUpdateStatus,
    handleAcceptApplication,
    handleRejectApplication,
    handleWithdrawTenantApplication,
    refetch,
  };
}
