import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { useCreateConversationMutation } from '@/services/chatApi';
import { useGetActiveTenancyQuery } from '@/services/tenantApi';
import { extractPrimaryActiveTenancy } from '@/types/tenant';
import { normalizeActiveTenancies } from '@/utils/tenancyNormalizer';
import { pickAndUploadMultipleImages } from '@/utils/cloudinary';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

export interface TradeCategory {
  id: string;
  label: string;
  icon: string;
}

export const TRADE_CATEGORIES: TradeCategory[] = [
  { id: 'plumbing', label: 'Plumbing & Water', icon: 'water-outline' },
  { id: 'electrical', label: 'Electrical & Wiring', icon: 'flash-outline' },
  { id: 'carpentry', label: 'Carpentry & Woodwork', icon: 'hammer-outline' },
  { id: 'ac', label: 'AC & Refrigeration', icon: 'snow-outline' },
  { id: 'painting', label: 'Painting & Decorating', icon: 'color-palette-outline' },
  { id: 'cleaning', label: 'Deep Cleaning', icon: 'sparkles-outline' },
  { id: 'generator', label: 'Generator Repair', icon: 'hardware-chip-outline' },
  { id: 'security', label: 'Locksmith & Locks', icon: 'key-outline' },
];

export function useServiceRequest() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const params = useLocalSearchParams<{
    recipientId?: string;
    providerId?: string;
    providerName?: string;
    trade?: string;
    propertyAddress?: string;
    landlordId?: string;
  }>();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const [createConversation, { isLoading: isCreatingConversation }] = useCreateConversationMutation();
  const { data: activeTenancyRes } = useGetActiveTenancyQuery(undefined, {
    skip: accountType !== 'Tenant',
  });

  const activeLeases = useMemo(
    () => normalizeActiveTenancies(activeTenancyRes),
    [activeTenancyRes]
  );
  const [selectedTenancyId, setSelectedTenancyId] = useState<string>('');
  const resolvedSelectedLease = useMemo(() => {
    if (activeLeases.length === 0) return null;
    if (selectedTenancyId) {
      return activeLeases.find((l) => l.tenancyId === selectedTenancyId) || activeLeases[0];
    }
    if (params.landlordId) {
      return activeLeases.find((l) => l.landlordId === params.landlordId) || activeLeases[0];
    }
    return activeLeases[0];
  }, [activeLeases, selectedTenancyId, params.landlordId]);

  const handleSelectLease = (tenancyId: string) => {
    setSelectedTenancyId(tenancyId);
    const matched = activeLeases.find((l) => l.tenancyId === tenancyId);
    if (matched) {
      setAddress(matched.propertyAddress || matched.propertyTitle || '');
    }
  };

  const [selectedTrade, setSelectedTrade] = useState(() => {
    if (params.trade) {
      const match = TRADE_CATEGORIES.find(
        (c) =>
          c.id.toLowerCase() === params.trade?.toLowerCase() ||
          c.label.toLowerCase().includes(params.trade?.toLowerCase() || '')
      );
      if (match) return match.id;
    }
    return 'plumbing';
  });
  const [urgency, setUrgency] = useState<'normal' | 'urgent' | 'emergency'>('normal');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState(params.propertyAddress || '');
  const [contactPhone, setContactPhone] = useState(user?.phone || '');
  const [photos, setPhotos] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePickImages = async () => {
    if (photos.length >= 3) {
      toast.info('Maximum 3 photos allowed per service request.');
      return;
    }

    try {
      setIsUploading(true);
      const uploadedUrls = await pickAndUploadMultipleImages(3 - photos.length, {
        onImagesSelected: (localUris) => {
          setPhotos((prev) => [...prev, ...localUris].slice(0, 3));
        },
        onSingleSuccess: (localUri, secureUrl) => {
          setPhotos((prev) => prev.map((uri) => (uri === localUri ? secureUrl : uri)));
        },
      });

      if (uploadedUrls && uploadedUrls.length > 0) {
        toast.success(`Uploaded ${uploadedUrls.length} image(s) successfully.`);
      }
    } catch (err: any) {
      console.warn('Image pick/upload error:', err);
      modal.error({
        title: "Error",
        message: err?.message || 'Unable to pick photos. Please try again.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = async () => {
    if (!description.trim()) {
      toast.error('Please enter a short description of the issue.');
      return;
    }

    try {
      setIsSubmitting(true);
      const categoryObj = TRADE_CATEGORIES.find((c) => c.id === selectedTrade);
      const tradeLabel = categoryObj?.label || selectedTrade;

      // Determine recipient user UUID strictly (selected lease overrides default first tenancy)
      const primaryActiveTenancy = extractPrimaryActiveTenancy(activeTenancyRes?.data);
      const targetRecipientId =
        resolvedSelectedLease?.landlordId ||
        params.recipientId ||
        params.landlordId ||
        primaryActiveTenancy?.landlord_id ||
        primaryActiveTenancy?.landlord?.id ||
        params.providerId;

      if (!targetRecipientId) {
        modal.info({
          title: "Select Recipient",
          message: "Please select an artisan from the directory or link an active tenancy to send this request.",
          confirmLabel: "View Directory",
          cancelLabel: "Cancel",
          onConfirm: () => router.push('/(app)/directory' as any),
        });
        return;
      }

      const propertyContextLine = resolvedSelectedLease?.propertyTitle
        ? `\nProperty: ${resolvedSelectedLease.propertyTitle}`
        : '';
      const formattedMessage = `[${tradeLabel}] ${description.trim()}\nUrgency: ${urgency.toUpperCase()}${propertyContextLine}${address ? `\nAddress: ${address.trim()}` : ''}${contactPhone ? `\nContact Phone: ${contactPhone.trim()}` : ''}`;

      const res = await createConversation({
        recipient_id: targetRecipientId,
        context_type: 'service_request',
        context_id: `tkt_${Date.now()}`,
        initial_message: formattedMessage,
        media_urls: photos,
      }).unwrap();

      if ((res as any)?.error || (res as any)?.success === false) {
        modal.error({
          title: "Submission Failed",
          message: (res as any)?.message || (res as any)?.error || "Failed to submit service request.",
        });
        return;
      }

      modal.success({
        title: "Request Submitted",
        message: "Your service request has been sent successfully.",
      });

      const conversationId = res?.data?.id || (res as any)?.id;
      const recipientDisplayName =
        params.providerName ||
        (res?.data as any)?.recipient?.full_name ||
        (res?.data as any)?.participants?.find((p: any) => p.user_id === targetRecipientId)?.profile?.full_name ||
        'Service Provider';
      if (conversationId) {
        router.replace({
          pathname: '/(app)/message/details',
          params: {
            id: conversationId,
            userName: recipientDisplayName,
          },
        });
      } else {
        router.back();
      }
    } catch (err: any) {
      console.warn('Failed to submit service request:', err);
      modal.error({
        title: "Error",
        message: err?.data?.error || err?.data?.message || err?.message || 'Failed to submit request. Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    router,
    toast,
    tradeCategories: TRADE_CATEGORIES,
    selectedTrade,
    setSelectedTrade,
    urgency,
    setUrgency,
    description,
    setDescription,
    address,
    setAddress,
    contactPhone,
    setContactPhone,
    photos,
    isUploading,
    isSubmitting: isSubmitting || isCreatingConversation,
    handlePickImages,
    handleRemovePhoto,
    handleSubmit,
    accountType,
    activeLeases,
    selectedTenancyId: resolvedSelectedLease?.tenancyId || '',
    handleSelectLease,
  };
}
