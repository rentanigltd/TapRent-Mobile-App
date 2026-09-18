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
  const { toast } = useToast();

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
      toast.error(err?.message || 'Unable to pick photos. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSubmit = () => {
    if (!description.trim()) {
      toast.error('Please enter a short description of the issue.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success('Service Request submitted! A verified artisan will reach out to you shortly.');
      router.back();
    }, 1200);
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
