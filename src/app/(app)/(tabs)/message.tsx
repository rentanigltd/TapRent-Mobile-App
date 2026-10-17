import { ConversationList } from "@/components/messages/ConversationList";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { selectUser } from "@/features/auth/authSelectors";
import { useChatWebSocket } from "@/hooks/useChatWebSocket";
import { useGetConversationsQuery } from "@/services/chatApi";
import { Conversation, ConversationListItem } from "@/types/message";
import { mapConversationToListItem } from "@/utils/conversationUtils";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

const Message = () => {
  const router = useRouter();
  const { toast } = useToast();
  const currentUser = useSelector(selectUser);

  // Pagination parameters
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const wsDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // RTK Query: Single source of truth for conversation list (merged by chatApi)
  const queryArgs = useMemo(() => ({ page: currentPage, limit: 20 }), [currentPage]);
  const {
    data: responseData,
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useGetConversationsQuery(queryArgs);

  // WebSocket hook: provides real-time event notifications
  const { latestMessage, editedMessage, deletedMessageId } = useChatWebSocket();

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

  // Local search filtering over currently loaded dataset
  const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return mappedConversations;
    const q = searchQuery.toLowerCase().trim();
    return mappedConversations.filter(
      (c) =>
        c.userName.toLowerCase().includes(q) ||
        c.lastMessage.toLowerCase().includes(q)
    );
  }, [mappedConversations, searchQuery]);

  // Navigation handlers
  const handleConversationPress = (conversation: ConversationListItem) => {
    router.push({
      pathname: "/(app)/message/details",
      params: {
        id: conversation.id,
        userName: conversation.userName,
        userAvatar: conversation.userAvatar || "",
      },
    });
  };

  const handleSupportPress = () => {
    router.push({
      pathname: "/(app)/message/details",
      params: {
        id: "cnv_support",
        userName: "Renta Customer Support",
      },
    });
  };

  const handleToggleSearch = () => {
    setIsOptionsModalOpen(false);
    setIsSearching((prev) => !prev);
  };

  const handleManualRefreshFromMenu = () => {
    setIsOptionsModalOpen(false);
    handleRefresh();
    toast.info("Refreshing conversations...");
  };

  const handleSupportPressFromMenu = () => {
    setIsOptionsModalOpen(false);
    handleSupportPress();
  };

  const errorMessage = error
    ? ((error as any)?.data?.message || (error as any)?.error || "Failed to load conversations")
    : undefined;

  const isFetchingMore = isFetching && currentPage > 1;
  const isRefreshingList = isRefreshing || (isFetching && currentPage === 1 && rawConversations.length > 0);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Top Dark Green Inbox Header Bar */}
      <View style={styles.headerBar}>
        <View style={styles.headerTitleRow}>
          <Text style={styles.headerTitle}>Inbox</Text>
        </View>

        <View style={styles.headerActionsRow}>
          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={handleSupportPress}
            activeOpacity={0.7}
          >
            <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.headerIconBtn}
            onPress={() => setIsOptionsModalOpen(true)}
            activeOpacity={0.7}
          >
            <Ionicons name="ellipsis-vertical" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Transparent Local Search Bar */}
      {isSearching && (
        <View style={styles.searchBarWrapper}>
          <View style={styles.searchBarContainer}>
            <Ionicons name="search" size={18} color={Palette.neutrals.ash} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search loaded conversations..."
              placeholderTextColor={Palette.neutrals.ash}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            <TouchableOpacity
              onPress={() => {
                setSearchQuery("");
                setIsSearching(false);
              }}
            >
              <Ionicons name="close-circle" size={18} color={Palette.neutrals.ash} />
            </TouchableOpacity>
          </View>
          {mappedConversations.length > 0 && (
            <Text style={styles.searchScopeHint}>
              {searchQuery.trim()
                ? `Showing ${filteredConversations.length} of ${mappedConversations.length} loaded conversations`
                : `Searching within ${mappedConversations.length} loaded conversations`}
            </Text>
          )}
        </View>
      )}

      {/* Conversation List */}
      <View style={styles.contentWrapper}>
        <ConversationList
          conversations={filteredConversations}
          isLoading={isLoading && rawConversations.length === 0}
          isError={isError && rawConversations.length === 0}
          errorMessage={errorMessage}
          onRetry={handleRefresh}
          isRefreshing={isRefreshingList}
          onRefresh={handleRefresh}
          onEndReached={handleEndReached}
          isFetchingMore={isFetchingMore}
          searchQuery={searchQuery}
          onConversationPress={handleConversationPress}
        />
      </View>

      {/* 3-Dots Quick Access Modal (Honest & Functional Options) */}
      <Modal
        visible={isOptionsModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsOptionsModalOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setIsOptionsModalOpen(false)}
        >
          <View style={styles.optionsPopup}>
            <TouchableOpacity style={styles.optionRow} onPress={handleToggleSearch}>
              <Ionicons name="search-outline" size={20} color={Palette.neutrals.ink} />
              <Text style={styles.optionText}>Search Messages</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.optionRow} onPress={handleManualRefreshFromMenu}>
              <Ionicons name="refresh-outline" size={20} color={Palette.neutrals.ink} />
              <Text style={styles.optionText}>Refresh Inbox</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.optionRow} onPress={handleSupportPressFromMenu}>
              <Ionicons name="headset-outline" size={20} color={Palette.neutrals.ink} />
              <Text style={styles.optionText}>Customer Support</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
};

export default Message;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 54,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SpacingScale.md,
  },
  headerTitleRow: {
    flex: 1,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    fontSize: 18,
    color: Palette.neutrals.white,
  },
  headerActionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconBtn: {
    padding: SpacingScale.xs,
  },
  searchBarWrapper: {
    backgroundColor: "#F9FAFB",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 6,
  },
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "P400",
    color: Palette.neutrals.ink,
    padding: 0,
  },
  searchScopeHint: {
    fontSize: 11,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    marginTop: 4,
    paddingHorizontal: 4,
  },
  contentWrapper: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-start",
    alignItems: "flex-end",
    paddingTop: 56,
    paddingRight: 16,
  },
  optionsPopup: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 8,
    minWidth: 190,
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  optionText: {
    fontSize: 14,
    fontFamily: "P500",
    color: Palette.neutrals.ink,
  },
});
