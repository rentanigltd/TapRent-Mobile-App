import {
  PublicServiceProviderProfile,
  useDirectories,
} from '@/hooks/useDirectories';
import { useCreateConversationMutation } from '@/services/chatApi';
import type { PublicAgentProfile, PublicLandlordProfile } from '@/types/directory';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import type {
  ServiceRequestRecipient,
  ServiceRequestUrgency,
} from '@/components/directory/ServiceRequestModal';

export function useDirectoryScreen() {
  const router = useRouter();
  const { toast, modal } = useToast();

  const {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    landlordsList,
    agentsList,
    serviceProvidersList,
    isLoading,
    refreshing,
    handleRefresh,
    toggleSaveToDirectory,
    isItemSaved,
    autoAddToDirectoryOnEngagement,
  } = useDirectories();

  const [createConversation] = useCreateConversationMutation();

  // Search Helpers
  const searchPlaceholder = useMemo(() => {
    if (activeTab === 'agents') {
      return 'Search agents by name or agency...';
    }
    if (activeTab === 'landlords') {
      return 'Search landlords by name or company...';
    }
    return 'Search certified artisans by trade or name...';
  }, [activeTab]);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
  }, [setSearchQuery]);

  // Service Request Modal State
  const [requestModalVisible, setRequestModalVisible] = useState(false);
  const [selectedRecipient, setSelectedRecipient] = useState<ServiceRequestRecipient | null>(null);
  const [requestTitle, setRequestTitle] = useState('');
  const [requestDescription, setRequestDescription] = useState('');
  const [requestUrgency, setRequestUrgency] = useState<ServiceRequestUrgency>('Normal');
  const [requestDate, setRequestDate] = useState('Today');
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  const openServiceRequest = useCallback((id: string, name: string, role: string) => {
    if (!id || !id.trim()) {
      toast.error('Artisan account identifier is unavailable for direct service requests.');
      return;
    }
    setSelectedRecipient({ id: id.trim(), name, role });
    setRequestTitle('');
    setRequestDescription('');
    setRequestUrgency('Normal');
    setRequestDate('Today');
    setRequestModalVisible(true);
  }, [toast]);

  const closeServiceRequest = useCallback(() => {
    setRequestModalVisible(false);
  }, []);

  const handleSendServiceRequest = useCallback(async () => {
    if (!requestTitle.trim() || !requestDescription.trim()) {
      toast.error('Please enter a request title and description.');
      return;
    }
    if (!selectedRecipient?.id) {
      toast.error('Recipient not found.');
      return;
    }

    try {
      setIsSubmittingRequest(true);
      const messageBody = `[${requestTitle.trim()}]\n${requestDescription.trim()}\nUrgency: ${requestUrgency}\nTarget Date: ${requestDate}`;
      const res = await createConversation({
        recipient_id: selectedRecipient.id,
        context_type: 'service_request',
        context_id: `srv_dir_${Date.now()}`,
        initial_message: messageBody,
      }).unwrap();

      if ((res as any)?.error || (res as any)?.success === false) {
        modal.error({
          title: 'Request Failed',
          message: (res as any)?.message || (res as any)?.error || 'Failed to submit service request.',
        });
        return;
      }

      setRequestModalVisible(false);
      autoAddToDirectoryOnEngagement(
        selectedRecipient.id,
        selectedRecipient.name,
      );

      modal.success({
        title: 'Service Request Sent',
        message: `Your request has been delivered to ${selectedRecipient.name}. They have been added to your directory for progress tracking!`,
      });

      const conversationId = res?.data?.id || (res as any)?.id;
      if (conversationId) {
        router.push({
          pathname: '/(app)/message/details',
          params: { id: conversationId, userName: selectedRecipient.name },
        });
      }
    } catch (err: any) {
      modal.error({
        title: 'Request Failed',
        message:
          err?.data?.error ||
          err?.data?.message ||
          err?.message ||
          'Failed to submit service request.',
      });
    } finally {
      setIsSubmittingRequest(false);
    }
  }, [
    autoAddToDirectoryOnEngagement,
    createConversation,
    modal,
    requestDate,
    requestDescription,
    requestTitle,
    requestUrgency,
    router,
    selectedRecipient,
    toast,
  ]);

  // Chat Engagement State
  const [startingChatId, setStartingChatId] = useState<string | null>(null);

  const handleChatWithAgent = useCallback(async (agent: PublicAgentProfile) => {
    if (startingChatId) return;

    const recipientUserId = agent.user_id || agent.id;
    if (!recipientUserId) {
      toast.error('Agent user account is unavailable for direct inquiry.');
      return;
    }

    try {
      setStartingChatId(agent.id);
      const draftMessage = `Hello ${agent.full_name}, I am reaching out to inquire about your real estate and property representation services on TapRent.`;
      const res = await createConversation({
        recipient_id: recipientUserId,
        context_type: 'hire_agent',
        context_id: `agent_${recipientUserId}`,
        media_urls: [],
      }).unwrap();

      if ((res as any)?.error || (res as any)?.success === false) {
        toast.error((res as any)?.message || 'Failed to start conversation with agent.');
        return;
      }

      const convId = res?.data?.id || (res as any)?.id;
      if (convId) {
        router.push({
          pathname: '/(app)/message/details',
          params: {
            id: convId,
            userName: agent.full_name,
            userAvatar: agent.avatar_url || '',
            draftMessage,
          },
        });
      } else {
        toast.error('Failed to open conversation with agent.');
      }
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        'Failed to initiate conversation with agent.';
      toast.error(msg);
    } finally {
      setStartingChatId(null);
    }
  }, [createConversation, router, startingChatId, toast]);

  const handleChatWithLandlord = useCallback(async (landlord: PublicLandlordProfile) => {
    if (startingChatId) return;

    const recipientUserId = landlord.user_id || landlord.id;
    if (!recipientUserId) {
      toast.error('Landlord user account is unavailable for direct inquiry.');
      return;
    }

    try {
      setStartingChatId(landlord.id);
      const draftMessage = `Hello ${landlord.full_name}, I am reaching out to inquire about your properties on TapRent.`;
      const res = await createConversation({
        recipient_id: recipientUserId,
        context_type: 'direct',
        context_id: `landlord_${recipientUserId}`,
        media_urls: [],
      }).unwrap();

      if ((res as any)?.error || (res as any)?.success === false) {
        toast.error((res as any)?.message || 'Failed to start conversation with landlord.');
        return;
      }

      const convId = res?.data?.id || (res as any)?.id;
      if (convId) {
        router.push({
          pathname: '/(app)/message/details',
          params: {
            id: convId,
            userName: landlord.full_name,
            userAvatar: landlord.avatar_url || '',
            draftMessage,
          },
        });
      } else {
        toast.error('Failed to open conversation with landlord.');
      }
    } catch (err: any) {
      const msg =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        'Failed to initiate conversation with landlord.';
      toast.error(msg);
    } finally {
      setStartingChatId(null);
    }
  }, [createConversation, router, startingChatId, toast]);

  // Navigation Handlers
  const handleOpenAgentProfile = useCallback((agentId: string) => {
    router.push(`/(app)/directory/agent/${agentId}` as any);
  }, [router]);

  const handleOpenLandlordProfile = useCallback((landlordId: string) => {
    router.push(`/(app)/directory/landlord/${landlordId}` as any);
  }, [router]);

  const handleOpenServiceProviderProfile = useCallback((sp: PublicServiceProviderProfile) => {
    router.push({
      pathname: '/(app)/directory/service-provider/[id]',
      params: {
        id: sp.user_id || sp.id,
        userId: sp.user_id || '',
        profileId: sp.id,
        name: sp.full_name,
        avatar: sp.avatar_url || '',
        trade: sp.trade,
        rating: sp.rating !== null ? String(sp.rating) : '',
        location: sp.location,
      },
    } as any);
  }, [router]);

  const handleGoBack = useCallback(() => {
    router.back();
  }, [router]);

  return {
    // Tab & Search
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    searchPlaceholder,
    handleClearSearch,

    // Lists & Loading
    landlordsList,
    agentsList,
    serviceProvidersList,
    isLoading,
    refreshing,
    handleRefresh,

    // Directory Bookmarks
    toggleSaveToDirectory,
    isItemSaved,

    // Chat
    startingChatId,
    handleChatWithAgent,
    handleChatWithLandlord,

    // Service Request Modal
    requestModalVisible,
    selectedRecipient,
    requestTitle,
    setRequestTitle,
    requestDescription,
    setRequestDescription,
    requestUrgency,
    setRequestUrgency,
    requestDate,
    setRequestDate,
    isSubmittingRequest,
    openServiceRequest,
    closeServiceRequest,
    handleSendServiceRequest,

    // Navigation
    handleOpenAgentProfile,
    handleOpenLandlordProfile,
    handleOpenServiceProviderProfile,
    handleGoBack,
  };
}

