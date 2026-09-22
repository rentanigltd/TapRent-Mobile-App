import { ConversationList } from "@/components/messages/ConversationList";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { selectUser } from "@/features/auth/authSelectors";
import { useChatWebSocket } from "@/hooks/useChatWebSocket";
import { useGetConversationsQuery } from "@/services/chatApi";
import { Conversation } from "@/types/message";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import React, { useEffect } from "react";
import {
    RefreshControl,
    StyleSheet,
    Text,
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
    toast.info("Contact Support");
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Top Dark Green Inbox Header Bar */}
      <View style={styles.headerBar}>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Inbox</Text>
        </View>
        <TouchableOpacity
          style={styles.supportButton}
          onPress={handleSupportPress}
          activeOpacity={0.7}
        >
          <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      {/* Conversation List */}
      <View style={styles.contentWrapper}>
        <ConversationList
          conversations={formattedConversations}
          isLoading={isLoading && formattedConversations.length === 0}
          onConversationPress={handleConversationPress}
        />
      </View>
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
  headerCenter: {
    flex: 1,
    alignItems: "center",
    marginLeft: 24, // Center title balancing alert icon
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    fontSize: 18,
    color: Palette.neutrals.white,
  },
  supportButton: {
    padding: SpacingScale.xs,
  },
  contentWrapper: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
});
