import { ConversationList } from "@/components/messages/ConversationList";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { selectUser } from "@/features/auth/authSelectors";
import { useChatWebSocket } from "@/hooks/useChatWebSocket";
import { useGetConversationsQuery } from "@/services/chatApi";
import { Conversation } from "@/types/message";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
    Modal,
    RefreshControl,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

const formatConversationTime = (isoString?: string): string => {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  } catch {
    return "";
  }
};

const capitalizeWords = (str?: string): string => {
  if (!str) return "";
  return str
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
};

const resolveCounterpart = (item: Conversation, currentUserId?: string) => {
  // 1. If participants array is available, find the participant that isn't the logged-in user
  if (Array.isArray(item.participants) && item.participants.length > 0) {
    const otherParticipant =
      item.participants.find(
        (p: any) =>
          (p.user_id && currentUserId && p.user_id !== currentUserId) ||
          (p.profile?.user_id && currentUserId && p.profile.user_id !== currentUserId)
      ) ||
      item.participants.find(
        (p: any) =>
          p.profile?.full_name ||
          p.profile?.name ||
          p.full_name ||
          p.name
      ) ||
      item.participants[0];

    const profile = otherParticipant?.profile || otherParticipant;
    const name = profile?.full_name || profile?.name || otherParticipant?.full_name || otherParticipant?.name;
    const avatar = profile?.avatar_url || profile?.avatar || otherParticipant?.avatar_url || otherParticipant?.avatar;

    if (name) {
      return {
        name: capitalizeWords(name),
        avatar,
      };
    }
  }

  // 2. If recipient object is provided
  if (item.recipient) {
    const name = item.recipient.full_name || item.recipient.name;
    const avatar = item.recipient.avatar_url || item.recipient.avatar;
    if (name) {
      return {
        name: capitalizeWords(name),
        avatar,
      };
    }
  }

  // 3. Fallback to legacy participant object
  if (item.participant) {
    const name = item.participant.full_name || item.participant.name;
    const avatar = item.participant.avatar_url || item.participant.avatar;
    if (name) {
      return {
        name: capitalizeWords(name),
        avatar,
      };
    }
  }

  return {
    name: "Renta User",
    avatar: undefined,
  };
};

const Message = () => {
  const router = useRouter();
  const { toast } = useToast();
  const currentUser = useSelector(selectUser);
  const currentUserId = currentUser?.id;

  const {
    data: responseData,
    isLoading,
    isFetching,
    refetch,
  } = useGetConversationsQuery();
  const { latestMessage } = useChatWebSocket();

  useEffect(() => {
    if (latestMessage) {
      refetch();
    }
  }, [latestMessage, refetch]);

  const rawData = responseData?.data;
  console.log("responseData", rawData);
  let apiConversations: any[] = [];
  if (Array.isArray(rawData)) {
    apiConversations = rawData;
  } else if (rawData && typeof rawData === "object") {
    if (Array.isArray((rawData as any).conversations)) {
      apiConversations = (rawData as any).conversations;
    } else if (Array.isArray((rawData as any).items)) {
      apiConversations = (rawData as any).items;
    } else if (Array.isArray((rawData as any).data)) {
      apiConversations = (rawData as any).data;
    }
  } else if (Array.isArray(responseData)) {
    apiConversations = responseData as any;
  }

  const formattedConversations: Conversation[] = apiConversations.map(
    (item) => {
      const { name: participantName, avatar } = resolveCounterpart(item, currentUserId);

      let lastMsgText = "No messages yet";
      if (item.last_message?.content) {
        lastMsgText = item.last_message.content;
      } else if (item.last_message_preview) {
        lastMsgText = item.last_message_preview;
      } else if (item.last_message?.message_type === "image") {
        lastMsgText = "📷 Photo attachment";
      } else if (item.last_message?.message_type === "document") {
        lastMsgText = "📄 Document attachment";
      }

      const rawTime =
        item.last_message_at ||
        item.last_message?.created_at ||
        item.updated_at ||
        item.created_at;

      const isUnread = ((item.my_unread ?? item.unread_count) || 0) > 0;

      return {
        ...item,
        userName: participantName,
        userAvatar: avatar,
        lastMessage: lastMsgText,
        timestamp: formatConversationTime(rawTime),
        unread: isUnread,
      };
    },
  );
  const [isOptionsModalOpen, setIsOptionsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [mutedIds, setMutedIds] = useState<string[]>([]);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);

  const filteredConversations = formattedConversations
    .filter((c) => !deletedIds.includes(c.id))
    .filter((c) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.userName?.toLowerCase().includes(q) ||
        c.lastMessage?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const aPinned = pinnedIds.includes(a.id);
      const bPinned = pinnedIds.includes(b.id);
      if (aPinned && !bPinned) return -1;
      if (!aPinned && bPinned) return 1;
      return 0;
    });

  const handleConversationPress = (conversation: Conversation) => {
    router.push({
      pathname: "/(app)/message/details",
      params: {
        id: conversation.id,
        userName: conversation.userName,
        userAvatar: conversation.userAvatar,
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

  const handleMuteAll = () => {
    setIsOptionsModalOpen(false);
    toast.success("Chat notifications muted");
  };

  const handleToggleSearch = () => {
    setIsOptionsModalOpen(false);
    setIsSearching((prev) => !prev);
  };

  const handlePinTopChat = () => {
    setIsOptionsModalOpen(false);
    if (formattedConversations.length > 0) {
      const topId = formattedConversations[0].id;
      setPinnedIds((prev) =>
        prev.includes(topId) ? prev.filter((id) => id !== topId) : [...prev, topId],
      );
      toast.success(
        pinnedIds.includes(topId) ? "Conversation unpinned" : "Conversation pinned to top",
      );
    }
  };

  const handleDeleteChat = () => {
    setIsOptionsModalOpen(false);
    toast.info("Swipe any message row left to delete chat");
  };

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

      {/* Search Input Bar (when searching is active) */}
      {isSearching && (
        <View style={styles.searchBarContainer}>
          <Ionicons name="search" size={18} color={Palette.neutrals.ash} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search conversations..."
            placeholderTextColor={Palette.neutrals.ash}
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
          />
          <TouchableOpacity onPress={() => { setSearchQuery(""); setIsSearching(false); }}>
            <Ionicons name="close-circle" size={18} color={Palette.neutrals.ash} />
          </TouchableOpacity>
        </View>
      )}

      {/* Conversation List */}
      <View style={styles.contentWrapper}>
        <ConversationList
          conversations={filteredConversations}
          isLoading={isLoading && formattedConversations.length === 0}
          onConversationPress={handleConversationPress}
        />
      </View>

      {/* 3-Dots Quick Access Modal (Document Item 4.7) */}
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

            <TouchableOpacity style={styles.optionRow} onPress={handlePinTopChat}>
              <Ionicons name="pin-outline" size={20} color={Palette.neutrals.ink} />
              <Text style={styles.optionText}>Pin Chat</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.optionRow} onPress={handleMuteAll}>
              <Ionicons name="notifications-off-outline" size={20} color={Palette.neutrals.ink} />
              <Text style={styles.optionText}>Mute Notifications</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.optionRow} onPress={handleDeleteChat}>
              <Ionicons name="trash-outline" size={20} color="#DC2626" />
              <Text style={[styles.optionText, { color: "#DC2626" }]}>Delete Chat</Text>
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
  searchBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "P400",
    color: Palette.neutrals.ink,
    padding: 0,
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
    minWidth: 180,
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
