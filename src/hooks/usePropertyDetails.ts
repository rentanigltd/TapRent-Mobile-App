import { selectUser } from '@/features/auth/authSelectors';
import { selectAllProperties } from '@/features/properties/propertiesSelectors';
import { toggleFavorite } from '@/features/properties/propertiesSlice';
import { useGetAgentPublicProfileQuery } from '@/services/agentApi';
import { useCreateConversationMutation } from '@/services/chatApi';
import { useGetLandlordPublicProfileQuery } from '@/services/landlordApi';
import {
  useAddFavoriteMutation,
  useGetPropertyByIdQuery,
  useRemoveFavoriteMutation,
} from '@/services/propertiesApi';
import {
  useApplyForRentMutation,
  useCancelTenantApplicationMutation,
  useGetTenantApplicationsQuery,
} from '@/services/tenantApi';
import { Property } from '@/types/property';
import { RentApplicationData, RentApplicationPayload } from '@/types/tenant';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Linking, Share } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';

export function usePropertyDetails() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { toast, modal } = useToast();
  const dispatch = useDispatch();
  const currentUser = useSelector(selectUser);

  const [addFavorite] = useAddFavoriteMutation();
  const [removeFavorite] = useRemoveFavoriteMutation();
  const [applyForRent, { isLoading: isApplying }] = useApplyForRentMutation();
  const [cancelTenantApplication, { isLoading: isCancellingApplication }] =
    useCancelTenantApplicationMutation();
  const [createConversation] = useCreateConversationMutation();

  const { data: applicationsRes, refetch: refetchApplications } = useGetTenantApplicationsQuery(undefined, {
    skip: !currentUser,
  });

  const allProperties = useSelector(selectAllProperties);
  const {
    data: fetchedProperty,
    isLoading: isFetchingProperty,
    isError: isPropertyError,
    error: propertyError,
    refetch: refetchProperty,
  } = useGetPropertyByIdQuery(id!, {
    skip: !id,
  });

  // Accept cached property only when its ID strictly matches the requested ID
  const reduxProperty = id ? allProperties.find((p) => p.id === id) : null;
  const baseProperty: Property | null =
    fetchedProperty && fetchedProperty.id === id
      ? fetchedProperty
      : reduxProperty && reduxProperty.id === id
        ? reduxProperty
        : null;

  const [hasLocallyApplied, setHasLocallyApplied] = useState(false);
  const [localApplication, setLocalApplication] = useState<RentApplicationData | null>(null);

  const applications = useMemo(() => {
    const raw = applicationsRes?.data;
    if (Array.isArray(raw)) return raw;
    if (Array.isArray(applicationsRes)) return applicationsRes as any[];
    return [];
  }, [applicationsRes]);

  const existingApplication = useMemo(() => {
    const targetId = baseProperty?.id;
    if (!targetId) return null;
    const serverApp = applications.find(
      (app: any) => app.property_id === targetId || app.property?.id === targetId
    );
    if (serverApp) return serverApp;
    if (
      localApplication &&
      (localApplication.property_id === targetId ||
        (localApplication as any).property?.id === targetId)
    ) {
      return localApplication;
    }
    return null;
  }, [applications, baseProperty?.id, localApplication]);

  const hasApplied =
    hasLocallyApplied ||
    (!!existingApplication &&
      existingApplication.status !== 'withdrawn' &&
      existingApplication.status !== 'cancelled');
  const applicationStatus = existingApplication?.status || (hasLocallyApplied ? 'pending' : undefined);
  const isRejected = applicationStatus === 'rejected' || (applicationStatus as string) === 'declined';
  const isAccepted = applicationStatus === 'accepted';
  const isWithdrawn = applicationStatus === 'withdrawn' || applicationStatus === 'cancelled';

  const ownerId =
    baseProperty?.owner_id ||
    (baseProperty as any)?.agent_id ||
    (baseProperty as any)?.landlord_id ||
    (baseProperty as any)?.user_id;

  const { data: landlordProfileRes } = useGetLandlordPublicProfileQuery(ownerId!, {
    skip: !ownerId || !baseProperty,
  });
  const { data: agentProfileRes } = useGetAgentPublicProfileQuery(ownerId!, {
    skip: !ownerId || !baseProperty,
  });

  const landlordData = landlordProfileRes?.data;
  const agentData = agentProfileRes?.data;

  const isPublisherVerified = Boolean(
    agentData?.verification_status === 'verified' ||
    landlordData?.verification_status === 'verified' ||
    (fetchedProperty as any)?.owner?.verification_status === 'verified' ||
    (fetchedProperty as any)?.agent?.verification_status === 'verified' ||
    (fetchedProperty as any)?.landlord?.verification_status === 'verified'
  );

  const resolvedName =
    landlordData?.full_name ||
    agentData?.full_name ||
    (baseProperty as any)?.agent_contact?.name ||
    (fetchedProperty as any)?.agent_contact?.name ||
    (baseProperty as any)?.owner?.full_name ||
    (fetchedProperty as any)?.owner?.full_name ||
    (baseProperty as any)?.owner_name ||
    (fetchedProperty as any)?.owner_name ||
    baseProperty?.agentName;

  const resolvedAvatar =
    landlordData?.avatar_url ||
    agentData?.avatar_url ||
    (fetchedProperty as any)?.landlord_avatar ||
    (fetchedProperty as any)?.agent_avatar ||
    (fetchedProperty as any)?.avatar_url ||
    (fetchedProperty as any)?.owner_avatar ||
    (baseProperty as any)?.owner?.avatar_url ||
    (baseProperty as any)?.owner?.avatar ||
    baseProperty?.agentAvatar ||
    '';

  const resolvedPhone =
    landlordData?.phone_number ||
    agentData?.phone_number ||
    (baseProperty as any)?.agent_contact?.phone ||
    (fetchedProperty as any)?.agent_contact?.phone ||
    (baseProperty as any)?.owner?.phone ||
    (fetchedProperty as any)?.owner?.phone ||
    (baseProperty as any)?.owner?.phone_number ||
    (fetchedProperty as any)?.owner?.phone_number ||
    (fetchedProperty as any)?.landlord_phone ||
    (fetchedProperty as any)?.phone ||
    baseProperty?.agentPhone;

  const resolvedRole =
    landlordData?.company_name
      ? landlordData.company_name
      : agentData?.agency_name
        ? agentData.agency_name
        : (baseProperty as any)?.agent_contact?.company
          ? (baseProperty as any).agent_contact.company
          : landlordData
            ? 'Property Landlord'
            : agentData
              ? 'Property Agent'
              : baseProperty?.agentRole || 'Property Host';

  const isFavorite = reduxProperty?.isFavorite !== undefined
    ? reduxProperty.isFavorite
    : Boolean(baseProperty?.isFavorite);

  const resolvedInspectionFee =
    typeof baseProperty?.inspection_fee === 'number' && baseProperty.inspection_fee > 0
      ? baseProperty.inspection_fee
      : typeof reduxProperty?.inspection_fee === 'number' && reduxProperty.inspection_fee > 0
        ? reduxProperty.inspection_fee
        : typeof baseProperty?.inspection_fee === 'number'
          ? baseProperty.inspection_fee
          : 0;

  const property: Property | null = baseProperty
    ? {
      ...baseProperty,
      isFavorite,
      inspection_fee: resolvedInspectionFee,
      agentName: resolvedName || 'Property Host',
      agentAvatar: resolvedAvatar,
      agentPhone: resolvedPhone,
      agentRole: resolvedRole,
    }
    : null;

  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const rawImages = [
    ...(Array.isArray(property?.images) ? property.images : []),
    ...(property?.imageUrl ? [property.imageUrl] : []),
  ].filter(
    (img): img is string =>
      typeof img === 'string' &&
      img.trim().length > 0 &&
      !img.includes('unsplash.com/photo-1600585154340')
  );

  const propertyImages = Array.from(new Set(rawImages));

  const handleFavToggle = async () => {
    if (!property) return;
    const currentlyFav = isFavorite;
    dispatch(toggleFavorite(property.id));

    if (!currentlyFav) {
      toast.success('Saved to favorites');
      try {
        await addFavorite(property.id).unwrap();
      } catch {
        dispatch(toggleFavorite(property.id));
        toast.error('Failed to save to favorites');
      }
    } else {
      toast.info('Removed from favorites');
      try {
        await removeFavorite(property.id).unwrap();
      } catch {
        dispatch(toggleFavorite(property.id));
        toast.error('Failed to remove from favorites');
      }
    }
  };

  const handleShare = async () => {
    if (!property) return;
    try {
      const shareUrl = `https://www.usetaprent.com/properties/${property.id}`;
      const message = `Check out this property on TapRent: ${property.title} in ${property.location} - ${property.price}\n${shareUrl}`;
      await Share.share({
        title: property.title,
        message,
        url: shareUrl,
      });
    } catch {
      toast.info('Unable to share property listing');
    }
  };

  const handleCallAgent = () => {
    if (!property) return;
    if (property.agentPhone) {
      Linking.openURL(`tel:${property.agentPhone}`).catch(() => {
        toast.info(`Calling ${property.agentName}: ${property.agentPhone}`);
      });
    } else {
      toast.info(`Calling ${property.agentName}...`);
    }
  };

  const handleMessageAgent = async () => {
    if (!property) return;
    const recipientId =
      property.owner_id ||
      (property as any)?.agent_id ||
      (property as any)?.landlord_id ||
      (property as any)?.user_id;
    if (!recipientId) {
      toast.info("Host details unavailable for messaging.");
      return;
    }

    try {
      const draftMessage = `Hello, I'm inquiring about ${property.title}`;
      const response = await createConversation({
        recipient_id: recipientId,
        context_type: 'property',
        context_id: property.id,
      }).unwrap();

      if ((response as any)?.error || (response as any)?.success === false) {
        toast.error((response as any)?.message || "Unable to start conversation.");
        return;
      }

      const convId = response?.data?.id || (response as any)?.id;
      if (convId) {
        router.push({
          pathname: '/(app)/message/details',
          params: {
            id: convId,
            userName: property.agentName || 'Verified Landlord',
            userAvatar: property.agentAvatar || '',
            draftMessage,
          },
        });
      }
    } catch (err: any) {
      toast.error(err?.data?.message || err?.message || "Failed to open conversation.");
    }
  };

  const rawStatus = (property?.status || 'for_rent').toLowerCase().trim();
  const isSold = rawStatus === 'sold';
  const isRented = rawStatus === 'rented';
  const isUnpublishedOrDeleted =
    rawStatus === 'deleted' || rawStatus === 'unpublished' || rawStatus === 'draft';
  const isInactive = property?.is_active === false;
  const isListingUnavailable =
    isSold || isRented || isUnpublishedOrDeleted || isInactive;
  const unavailableReason = isSold
    ? 'sold'
    : isRented
      ? 'rented'
      : isListingUnavailable
        ? 'unavailable'
        : null;

  const isForSale = rawStatus === 'for_sale';
  const isRental =
    !isListingUnavailable &&
    (rawStatus === 'for_rent' ||
      rawStatus === 'lease' ||
      rawStatus === 'short_let' ||
      !isForSale);

  const handleBookInspection = () => {
    if (!property || isListingUnavailable) return;
    router.push({
      pathname: '/(app)/property/booking',
      params: { propertyId: property.id },
    });
  };

  const [isInspectionModalVisible, setIsInspectionModalVisible] = useState(false);

  const handleApplyRent = () => {
    if (!property || isListingUnavailable) return;
    if (isForSale) {
      modal.error({
        title: "Rental Application Unavailable",
        message: "This property is listed for sale. Rental applications are only accepted for rental properties.",
      });
      return;
    }

    if (hasApplied) {
      if (isRejected) {
        toast.info("Your application for this property was declined by the landlord.");
      } else {
        toast.info(`You have already submitted an application for this property (Status: ${applicationStatus || 'Pending'}).`);
      }
      return;
    }

    if (isWithdrawn) {
      if (property?.id) {
        router.push({
          pathname: '/(app)/property/apply',
          params: { propertyId: property.id },
        });
        return;
      }
    }

    // Pre-application warning recommending physical inspection before committing
    setIsInspectionModalVisible(true);
  };

  const [isApplyModalVisible, setIsApplyModalVisible] = useState(false);

  const handleCloseInspectionModal = () => {
    setIsInspectionModalVisible(false);
  };

  const handleBookInspectionFromModal = () => {
    setIsInspectionModalVisible(false);
    handleBookInspection();
  };

  const handleProceedApplyFromModal = () => {
    setIsInspectionModalVisible(false);
    if (property?.id) {
      router.push({
        pathname: '/(app)/property/apply',
        params: { propertyId: property.id },
      });
    } else {
      setIsApplyModalVisible(true);
    }
  };

  const handleCloseApplyModal = () => {
    setIsApplyModalVisible(false);
  };

  const handleSubmitApplication = async (payload: RentApplicationPayload) => {
    if (!property || isApplying) return;
    try {
      const res = await applyForRent({
        property_id: property.id,
        body: payload,
      }).unwrap();

      if ((res as any)?.error || (res as any)?.success === false) {
        modal.error({
          title: "Application Failed",
          message:
            (res as any)?.error ||
            (res as any)?.message ||
            'Unable to submit tenancy application.',
        });
        return;
      }

      if ((res as any)?.data) {
        setLocalApplication((res as any).data);
      }
      setHasLocallyApplied(true);
      setIsApplyModalVisible(false);
      modal.success({
        title: "Application Submitted 🎉",
        message:
          res.message ||
          'Tenancy application submitted successfully! The landlord will review your request.',
      });
      refetchApplications();
    } catch (err: any) {
      const errorMessage =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        'Failed to submit rent application. Please try again.';
      modal.error({
        title: "Application Error",
        message: errorMessage,
      });
    }
  };

  const handleInquirePurchase = async () => {
    if (!property || isListingUnavailable) return;
    const recipientId =
      property.owner_id ||
      (property as any)?.agent_id ||
      (property as any)?.landlord_id ||
      (property as any)?.user_id;
    if (!recipientId) {
      toast.info("Host details unavailable for messaging.");
      return;
    }

    try {
      const response = await createConversation({
        recipient_id: recipientId,
        context_type: 'property',
        context_id: property.id,
      }).unwrap();

      if ((response as any)?.error || (response as any)?.success === false) {
        toast.error((response as any)?.message || "Unable to start conversation.");
        return;
      }

      const convId = response?.data?.id || (response as any)?.id;
      if (convId) {
        router.push({
          pathname: '/(app)/message/details',
          params: {
            id: convId,
            userName: property.agentName || 'Property Host',
            userAvatar: property.agentAvatar || '',
          },
        });
      }
    } catch (err: any) {
      toast.error(err?.data?.message || err?.message || "Failed to open conversation.");
    }
  };

  const handleReportListing = () => {
    router.push({
      pathname: '/(app)/profile/report',
      params: {
        targetType: 'property',
        targetId: baseProperty?.id || id || '',
        title: baseProperty?.title || 'Property Listing',
        image: baseProperty?.images?.[0] || '',
      },
    });
  };

  const handleOwnerPress = () => {
    if (!ownerId) return;
    if (landlordData) {
      router.push({
        pathname: '/(app)/directory/landlord/[id]',
        params: { id: ownerId },
      });
    } else if (agentData) {
      router.push({
        pathname: '/(app)/directory/agent/[id]',
        params: { id: ownerId },
      });
    }
  };

  const handleCancelApplication = async (
    reason?: string,
    targetId?: string
  ): Promise<{ success: boolean; message?: string }> => {
    const targetApplicationId =
      targetId ||
      existingApplication?.id ||
      (existingApplication as any)?._id ||
      (existingApplication as any)?.application_id ||
      (existingApplication as any)?.tenancy_application_id ||
      localApplication?.id ||
      (localApplication as any)?._id;

    if (!targetApplicationId) {
      const msg = 'No active application identifier found to cancel.';
      modal.error({
        message: msg,
      });
      return { success: false, message: msg };
    }

    try {
      const res = await cancelTenantApplication({
        application_id: targetApplicationId,
        reason: reason?.trim() || undefined,
      }).unwrap();

      if ((res as any)?.error || (res as any)?.success === false) {
        const errorMsg =
          (res as any)?.error ||
          (res as any)?.message ||
          'Cancellation rejected by server.';
        toast.error(errorMsg);
        return { success: false, message: errorMsg };
      }

      setHasLocallyApplied(false);
      setLocalApplication(null);
      refetchApplications();
      modal.success({
        message: res?.message || 'Your tenancy application has been cancelled.',
      })
      return {
        success: true,
        message: res?.message || 'Your tenancy application has been cancelled.',
      };
    } catch (err: any) {
      const errorMessage =
        err?.data?.error ||
        err?.data?.message ||
        err?.error ||
        err?.message ||
        'Failed to cancel tenancy application.';

      // Reconcile if server confirms application is already cancelled/withdrawn
      const lower = String(errorMessage).toLowerCase();
      if (
        lower.includes('already been cancelled') ||
        lower.includes('already cancelled') ||
        lower.includes('withdrawn')
      ) {
        setHasLocallyApplied(false);
        setLocalApplication(null);
        refetchApplications();
        toast.info('Application was already cancelled.');
        return {
          success: true,
          message: 'Application was already cancelled.',
        };
      }
      modal.error({
        message: errorMessage,
      });
      return { success: false, message: errorMessage };
    }
  };

  const similarProperties = baseProperty
    ? allProperties
      .filter((p) => p.id !== baseProperty.id)
      .slice(0, 6)
    : [];

  return {
    property,
    propertyImages,
    activeImageIndex,
    setActiveImageIndex,
    similarProperties,
    isLoadingProperty: isFetchingProperty,
    isPropertyError: Boolean(isPropertyError),
    propertyError,
    refetchProperty,
    isApplying,
    hasApplied,
    applicationStatus,
    isRejected,
    isAccepted,
    isWithdrawn,
    existingApplication,
    isCancellingApplication,
    handleCancelApplication,
    isRental,
    isForSale,
    isListingUnavailable,
    unavailableReason,
    isPublisherVerified,
    handleFavToggle,
    handleShare,
    handleCallAgent,
    handleMessageAgent,
    handleBookInspection,
    handleApplyRent,
    handleInquirePurchase,
    handleReportListing,
    handleOwnerPress,
    isInspectionModalVisible,
    handleCloseInspectionModal,
    handleBookInspectionFromModal,
    handleProceedApplyFromModal,
    isApplyModalVisible,
    handleCloseApplyModal,
    handleSubmitApplication,
    router,
  };
}
