import { ConversationFilterType } from '@/components/messages/ConversationList';
import { selectUser } from '@/features/auth/authSelectors';
import { useChatWebSocket } from '@/hooks/useChatWebSocket';
import { useGetConversationsQuery } from '@/services/chatApi';
import { Conversation, ConversationListItem } from '@/types/message';
import { mapConversationToListItem } from '@/utils/conversationUtils';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';

export interface UseConversationsOptions {
  pageSize?: number;
}

export interface UnreadFilterCounts {
  all: number;
  property: number;
  service_request: number;
}

export const CONVERSATION_FILTER_TABS: { key: ConversationFilterType; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'property', label: 'Property' },
  { key: 'service_request', label: 'Service Ticket' },
];

export function useConversations(options?: UseConversationsOptions) {
  const router = useRouter();
  const { toast } = useToast();
  const currentUser = useSelector(selectUser);
  const pageSize = options?.pageSize && options.pageSize > 0 ? options.pageSize : 20;

  // Pagination parameters
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const wsDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // WebSocket hook: provides real-time event notifications & connection state
  const { isConnected, latestMessage, editedMessage, deletedMessageId } = useChatWebSocket();

  // RTK Query: Single source of truth for conversation list (merged by chatApi)
  const queryArgs = useMemo(() => ({ page: currentPage, limit: pageSize }), [currentPage, pageSize]);
  const {
    data: responseData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetConversationsQuery(queryArgs, {
    pollingInterval: isConnected ? 0 : 30000,
    skipPollingIfUnfocused: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  // Derived dataset from RTK Query cache
  const totalPages = responseData?.data?.total_pages ?? 1;
  const rawConversations: Conversation[] = useMemo(() => {
    return responseData?.data?.conversations ?? [];
  }, [responseData]);

  // Pull-to-refresh & dataset revalidation: restarts from page 1
  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      if (currentPage === 1) {
        await refetch();
      } else {
        setCurrentPage(1);
      }
    } finally {
      setIsRefreshing(false);
    }
  }, [currentPage, refetch]);

  // Infinite scroll: fetch next page when user scrolls past threshold
  const handleEndReached = useCallback(() => {
    if (isFetching || isLoading || isRefreshing) return;
    if (currentPage >= totalPages) return;

    setCurrentPage((prev) => prev + 1);
  }, [isFetching, isLoading, isRefreshing, currentPage, totalPages]);

  // WebSocket synchronization: Coalesce events with 1000ms trailing debounce
  // Restarts from page 1 to guarantee authoritative state without speculative counter arithmetic
  useEffect(() => {
    if (!latestMessage && !editedMessage && !deletedMessageId) return;

    if (wsDebounceRef.current) {
      clearTimeout(wsDebounceRef.current);
    }

    wsDebounceRef.current = setTimeout(() => {
      handleRefresh();
    }, 1000);

    return () => {
      if (wsDebounceRef.current) {
        clearTimeout(wsDebounceRef.current);
      }
    };
  }, [latestMessage, editedMessage, deletedMessageId, handleRefresh]);

  // Map pure backend DTOs to UI presentation model using defensive counterpart resolution
  const mappedConversations: ConversationListItem[] = useMemo(() => {
    return rawConversations.map((item) =>
      mapConversationToListItem(item, currentUser)
    );
  }, [rawConversations, currentUser]);

  // WhatsApp-style conversation filter tab state (defaults to "all")
  const [activeFilter, setActiveFilter] = useState<ConversationFilterType>('all');

  // Local search filtering over currently loaded dataset
  const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Filter conversations strictly by backend context_type for active tab
  const conversationsForTab = useMemo(() => {
    if (activeFilter === 'all') return mappedConversations;
    return mappedConversations.filter((c) => c.contextType === activeFilter);
  }, [mappedConversations, activeFilter]);

  // Derived unread counts per filter tab
  const unreadCounts: UnreadFilterCounts = useMemo(() => {
    let allCount = 0;
    let propertyCount = 0;
    let serviceCount = 0;

    for (const c of mappedConversations) {
      if (c.unreadCount > 0) {
        allCount += c.unreadCount;
        if (c.contextType === 'property') {
          propertyCount += c.unreadCount;
        } else if (c.contextType === 'service_request') {
          serviceCount += c.unreadCount;
        }
      }
    }

    return { all: allCount, property: propertyCount, service_request: serviceCount };
  }, [mappedConversations]);

  // Search applies within the currently selected tab
  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversationsForTab;
    const q = searchQuery.toLowerCase().trim();
    return conversationsForTab.filter(
      (c) =>
        c.userName.toLowerCase().includes(q) ||
        c.lastMessage.toLowerCase().includes(q)
    );
  }, [conversationsForTab, searchQuery]);

  // Navigation handlers
  const handleConversationPress = useCallback(
    (conversation: ConversationListItem) => {
      router.push({
        pathname: '/(app)/message/details',
        params: {
          id: conversation.id,
          userName: conversation.userName,
          userAvatar: conversation.userAvatar || '',
        },
      });
    },
    [router]
  );

  const handleSupportPress = useCallback(() => {
    router.push({
      pathname: '/(app)/message/details',
      params: {
        id: 'cnv_support',
        userName: 'TAPRENT Customer Support',
      },
    });
  }, [router]);

  const handleToggleSearch = useCallback(() => {
    setIsOptionsModalOpen(false);
    setIsSearching((prev) => !prev);
  }, []);

  const handleManualRefreshFromMenu = useCallback(() => {
    setIsOptionsModalOpen(false);
    handleRefresh();
    toast.info('Refreshing conversations...');
  }, [handleRefresh, toast]);

  const handleSupportPressFromMenu = useCallback(() => {
    setIsOptionsModalOpen(false);
    handleSupportPress();
  }, [handleSupportPress]);

  const errorMessage = error
    ? ((error as { data?: { message?: string }; error?: string })?.data?.message ||
      (error as { data?: { message?: string }; error?: string })?.error ||
      'Failed to load conversations')
    : undefined;

  const isFetchingMore = isFetching && currentPage > 1;
  // Only animate RefreshControl on explicit manual pull-to-refresh; background WS/focus syncs stay silent
  const isRefreshingList = isRefreshing;
  const isLoadingInitial = isLoading && rawConversations.length === 0;
  const isErrorInitial = isError && rawConversations.length === 0;

  return {
    // Pagination & Loading
    currentPage,
    totalPages,
    isLoadingInitial,
    isErrorInitial,
    isFetchingMore,
    isRefreshingList,
    errorMessage,

    // Actions
    handleRefresh,
    handleEndReached,
    handleConversationPress,
    handleSupportPress,

    // Filter Tabs
    activeFilter,
    setActiveFilter,
    unreadCounts,

    // Search
    searchQuery,
    setSearchQuery,
    isSearching,
    setIsSearching,
    handleToggleSearch,

    // 3-Dots Options Modal
    isOptionsModalOpen,
    setIsOptionsModalOpen,
    handleManualRefreshFromMenu,
    handleSupportPressFromMenu,

    // Data
    rawConversations,
    mappedConversations,
    conversationsForTab,
    filteredConversations,
  };
}

