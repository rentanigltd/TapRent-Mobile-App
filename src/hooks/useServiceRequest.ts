import { pickAndUploadMultipleImages } from '@/utils/cloudinary';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useState } from 'react';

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

  const [selectedTrade, setSelectedTrade] = useState('plumbing');
  const [urgency, setUrgency] = useState<'normal' | 'urgent' | 'emergency'>('normal');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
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
      const newTicket = {
        id: `tkt-${Date.now()}`,
        trade: selectedTrade,
        tradeLabel: categoryObj?.label || selectedTrade,
        urgency,
        description: description.trim(),
        address: address.trim() || undefined,
        contactPhone: contactPhone.trim() || undefined,
        photos,
        status: 'submitted' as const,
        createdAt: new Date().toISOString(),
      };

      const { saveNewTicket } = await import('@/utils/ticketStorage');
      await saveNewTicket(newTicket);

      modal.success({
        title: "Success",
        message: 'Maintenance ticket created! A verified artisan will be assigned.',
      });
      router.back();
    } catch (err: any) {
      console.warn('Failed to submit service request:', err);
      modal.error({
        title: "Error",
        message: err?.message || 'Failed to submit request. Please try again.',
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
    isSubmitting,
    handlePickImages,
    handleRemovePhoto,
    handleSubmit,
  };
}
