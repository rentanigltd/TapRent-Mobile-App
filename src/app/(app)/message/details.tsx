import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { selectUser } from "@/features/auth/authSelectors";
import { useChatWebSocket } from "@/hooks/useChatWebSocket";
import {
    useDeleteMessageMutation,
    useEditMessageMutation,
    useGetConversationDetailsQuery,
    useGetConversationMessagesQuery,
    useMarkConversationReadMutation,
} from "@/services/chatApi";
import { SwipeableMessageRow } from "@/components/messages/SwipeableMessageRow";
import { ChatMessage, ChatMessageReply } from "@/types/message";
import { UserAvatar } from "@/utils/avatar";
import { uploadImageToCloudinary } from "@/utils/cloudinary";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useToast } from "@omnitoast/native";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelector } from "react-redux";

const INITIAL_FALLBACK_MESSAGES: ChatMessage[] = [
  {
    id: "1",
    conversation_id: "cnv_demo",
    sender_id: "usr_demo",
    message_type: "text",
    content: "Hold on I need at least a few minutes!",
    created_at: new Date().toISOString(),
    text: "Hold on I need at least a few minutes!",
    timestamp: "8:00am",
    isSender: false,
  },
  {
    id: "2",
    conversation_id: "cnv_demo",
    sender_id: "current_user",
    message_type: "text",
    content: "Hold on I need at least a few minutes!",
    created_at: new Date().toISOString(),
    text: "Hold on I need at least a few minutes!",
    timestamp: "8:02am",
    isSender: true,
  },
];

const ChatDetails = () => {
  const router = useRouter();
  const { toast, modal } = useToast();
  const currentUser = useSelector(selectUser);

  const params = useLocalSearchParams<{
    id?: string;
    userName?: string;
    userAvatar?: string;
  }>();

  const conversationId = params.id || "cnv_demo";
  const userName = params.userName || "Agwu Ezekiel";
  const userAvatar = params.userAvatar || "";

  // REST API Queries & Mutations
  const {
    data: historyData,
    isLoading: isHistoryLoading,
    refetch: refetchHistory,
  } = useGetConversationMessagesQuery(
    { conversationId },
    { skip: !conversationId || conversationId === "cnv_demo" },
  );

  const { data: conversationDetailsData } = useGetConversationDetailsQuery(
    conversationId,
    { skip: !conversationId || conversationId === "cnv_demo" },
  );

  const [deleteMessageApi] = useDeleteMessageMutation();
  const [editMessageApi] = useEditMessageMutation();
  const [markConversationReadApi] = useMarkConversationReadMutation();

  const handleMarkRead = (lastMsgId: string) => {
    markRead(conversationId, lastMsgId);
    if (conversationId && conversationId !== "cnv_demo") {
      markConversationReadApi({ conversationId, last_message_id: lastMsgId });
    }
  };

  // WebSocket Integration Hook
  const {
    isConnected,
    sendMessage,
    sendTyping,
    markRead,
    typingUsers,
    readReceipts,
    latestMessage,
    editedMessage,
    deletedMessageId,
    userPresence,
  } = useChatWebSocket(conversationId);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [replyingToMessage, setReplyingToMessage] = useState<ChatMessage | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>([]);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<TextInput>(null);

  // Read receipts & presence computation
  const participants = (conversationDetailsData?.data as any)?.participants || [];
  const recipientParticipant = Array.isArray(participants)
    ? participants.find((p: any) => p.user_id !== currentUser?.id)
    : null;
  const recipientUserId =
    recipientParticipant?.user_id ||
    (conversationDetailsData?.data as any)?.recipient?.user_id ||
    (conversationDetailsData?.data as any)?.recipient_id;

  const initialRecipientLastRead = recipientParticipant?.last_read_at;

  const activeReceipt =
    (recipientUserId && readReceipts[recipientUserId]) ||
    Object.values(readReceipts)[0];

  const activeRecipientReadAt = activeReceipt?.readAt || initialRecipientLastRead;
  const activeRecipientLastMsgId = activeReceipt?.lastMessageId;

  // Find index of the latest read message from recipient in current message list
  const lastReadMsgIndex = activeRecipientLastMsgId
    ? messages.findIndex((m) => m.id === activeRecipientLastMsgId)
    : -1;

  // Is the other user online or typing?
  const isOtherUserTyping = Object.values(typingUsers).some(Boolean);
  const isOtherUserOnline = recipientUserId
    ? userPresence[recipientUserId] === "online"
    : false;

  const getOutgoingStatus = (msg: ChatMessage, index?: number): "sending" | "sent" | "delivered" | "read" => {
    // 1. Pending / Sending (local message awaiting server response)
    if (msg.status === "sending" || (msg.id && msg.id.startsWith("local_"))) {
      return "sending";
    }

    // 2. Read State
    if (msg.status === "read") return "read";

    if (
      lastReadMsgIndex !== -1 &&
      typeof index === "number" &&
      index <= lastReadMsgIndex
    ) {
      return "read";
    }

    if (activeRecipientLastMsgId && msg.id === activeRecipientLastMsgId) {
      return "read";
    }

    if (activeRecipientReadAt && msg.created_at) {
      const msgTime = new Date(msg.created_at).getTime();
      const readTime = new Date(activeRecipientReadAt).getTime();
      if (!isNaN(msgTime) && !isNaN(readTime) && msgTime <= readTime) {
        return "read";
      }
    }

    // 3. Delivered State (Recipient is connected / online in conversation)
    if (msg.status === "delivered" || isOtherUserOnline || isOtherUserTyping) {
      return "delivered";
    }

    // 4. Sent State (Confirmed by server with valid server ID, but recipient offline / not read)
    return "sent";
  };

  const handleInitiateReply = (message: ChatMessage) => {
    setReplyingToMessage(message);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 80);
  };

  const flatListRef = useRef<FlatList>(null);
  const isSelectionMode = selectedMessageIds.length > 0;

  // Populate history messages
  useEffect(() => {
    const rawMsgData = historyData?.data;
    let msgList: any[] | null = null;
    if (Array.isArray(rawMsgData)) {
      msgList = rawMsgData;
    } else if (rawMsgData && typeof rawMsgData === "object") {
      if (Array.isArray((rawMsgData as any).messages)) {
        msgList = (rawMsgData as any).messages;
      } else if (Array.isArray((rawMsgData as any).items)) {
        msgList = (rawMsgData as any).items;
      } else if (Array.isArray((rawMsgData as any).data)) {
        msgList = (rawMsgData as any).data;
      }
    } else if (Array.isArray(historyData)) {
      msgList = historyData as any;
    }

    if (msgList && msgList.length > 0) {
      const formatted = msgList.map((msg) => {
        const isSender = msg.sender_id === currentUser?.id;
        let formattedTime = "";
        try {
          formattedTime = new Date(msg.created_at).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          });
        } catch {
          formattedTime = "";
        }
        return {
          ...msg,
          text: msg.is_deleted ? "This message was deleted" : msg.content,
          timestamp: formattedTime,
          isSender,
        };
      });

      // Sort chronologically ascending
      formatted.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );
      setMessages(formatted);

      // Auto mark read if there are messages
      if (formatted.length > 0) {
        const lastMsg = formatted[formatted.length - 1];
        handleMarkRead(lastMsg.id);
      }
    } else if (conversationId === "cnv_demo") {
      setMessages(INITIAL_FALLBACK_MESSAGES);
    }
  }, [historyData, currentUser?.id, conversationId, markRead]);

  // Handle incoming real-time message
  useEffect(() => {
    if (latestMessage && latestMessage.conversation_id === conversationId) {
      const isSender = latestMessage.sender_id === currentUser?.id;
      let formattedTime = "";
      try {
        formattedTime = new Date(latestMessage.created_at).toLocaleTimeString(
          [],
          {
            hour: "2-digit",
            minute: "2-digit",
          },
        );
      } catch {
        formattedTime = "";
      }

      const newMsgFormatted: ChatMessage = {
        ...latestMessage,
        text: latestMessage.is_deleted
          ? "This message was deleted"
          : latestMessage.content,
        timestamp: formattedTime,
        isSender,
      };

      setMessages((prev) => {
        if (prev.some((m) => m.id === newMsgFormatted.id)) {
          return prev;
        }
        return [...prev, newMsgFormatted];
      });

      handleMarkRead(latestMessage.id);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [latestMessage, conversationId, currentUser?.id, markRead]);

  // Handle edited message broadcast
  useEffect(() => {
    if (editedMessage && editedMessage.conversation_id === conversationId) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === editedMessage.id
            ? {
                ...msg,
                ...editedMessage,
                text: editedMessage.content,
                is_edited: true,
              }
            : msg,
        ),
      );
    }
  }, [editedMessage, conversationId]);

  // Handle deleted message broadcast
  useEffect(() => {
    if (deletedMessageId) {
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === deletedMessageId
            ? { ...msg, is_deleted: true, text: "This message was deleted" }
            : msg,
        ),
      );
    }
  }, [deletedMessageId]);

  // Input Typing Debounce Handler
  const handleInputChange = (text: string) => {
    setInputText(text);

    if (text.length > 0) {
      sendTyping(conversationId, true);

      if (typingTimerRef.current) {
        clearTimeout(typingTimerRef.current);
      }

      typingTimerRef.current = setTimeout(() => {
        sendTyping(conversationId, false);
      }, 3000);
    } else {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
      sendTyping(conversationId, false);
    }
  };

  // Fast, instant image picker without thread-blocking base64 encoding
  const handlePickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        toast.error("Permission to access photo gallery is required!");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.8,
        base64: false,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      setSelectedImageUri(result.assets[0].uri);
    } catch (err: any) {
      toast.error(err?.message || "Failed to select image");
    }
  };

  const handleSendMessage = async () => {
    const textContent = inputText.trim();
    const imageToUpload = selectedImageUri;

    if (!textContent && !imageToUpload) return;

    setInputText("");
    setSelectedImageUri(null);

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    sendTyping(conversationId, false);

    const replyData: ChatMessageReply | undefined = replyingToMessage
      ? {
          id: replyingToMessage.id,
          sender_id: replyingToMessage.sender_id,
          sender_name: replyingToMessage.isSender
            ? "You"
            : replyingToMessage.sender?.full_name || userName,
          content: replyingToMessage.text || replyingToMessage.content,
          message_type: replyingToMessage.message_type,
          media_url: replyingToMessage.media_urls?.[0],
        }
      : undefined;

    setReplyingToMessage(null);

    if (imageToUpload) {
      try {
        setIsUploadingMedia(true);
        // Upload file to Cloudinary and get hosted HTTPS URL
        const uploadRes = await uploadImageToCloudinary(imageToUpload);
        const secureUrl = uploadRes.secure_url;

        if (!secureUrl) {
          throw new Error("Cloudinary did not return a secure URL");
        }

        const caption = textContent || "Photo";

        if (isConnected && conversationId !== "cnv_demo") {
          // Send Cloudinary URL to backend
          sendMessage(conversationId, caption, "image", [secureUrl], replyData);
        } else {
          const tempMessage: ChatMessage = {
            id: Date.now().toString(),
            conversation_id: conversationId,
            sender_id: currentUser?.id || "current_user",
            message_type: "image",
            content: caption,
            text: caption,
            media_urls: [secureUrl],
            reply_to: replyData,
            timestamp: new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            }),
            created_at: new Date().toISOString(),
            isSender: true,
          };
          setMessages((prev) => [...prev, tempMessage]);
        }
      } catch (err: any) {
        modal.error({
          title: "Error",
          message: err?.message || "Failed to upload photo. Please try again.",
        });
      } finally {
        setIsUploadingMedia(false);
      }
    } else {
      // Standard text message
      if (isConnected && conversationId !== "cnv_demo") {
        sendMessage(conversationId, textContent, "text", [], replyData);
      } else {
        const tempMessage: ChatMessage = {
          id: Date.now().toString(),
          conversation_id: conversationId,
          sender_id: currentUser?.id || "current_user",
          message_type: "text",
          content: textContent,
          text: textContent,
          reply_to: replyData,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          created_at: new Date().toISOString(),
          isSender: true,
        };
        setMessages((prev) => [...prev, tempMessage]);
      }
    }

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };


  const handleLongPressMessage = (id: string) => {
    if (selectedMessageIds.includes(id)) {
      setSelectedMessageIds(selectedMessageIds.filter((item) => item !== id));
    } else {
      setSelectedMessageIds([...selectedMessageIds, id]);
    }
  };

  const handlePressMessage = (id: string) => {
    if (isSelectionMode) {
      handleLongPressMessage(id);
    }
  };

  const handleClearSelection = () => {
    setSelectedMessageIds([]);
  };

  const handleDeleteSelected = async () => {
    const count = selectedMessageIds.length;
    try {
      for (const msgId of selectedMessageIds) {
        if (conversationId !== "cnv_demo") {
          await deleteMessageApi({ conversationId, messageId: msgId }).unwrap();
        }
      }
      setMessages((prev) =>
        prev.map((m) =>
          selectedMessageIds.includes(m.id)
            ? { ...m, is_deleted: true, text: "This message was deleted" }
            : m,
        ),
      );
      toast.info(`${count} message(s) deleted`);
    } catch (err: any) {
      modal.error({
        title: "Error",
        message: err?.data?.message || "Failed to delete message",
      });
    } finally {
      setSelectedMessageIds([]);
    }
  };

  const handleStarSelected = () => {
    toast.success(`${selectedMessageIds.length} message(s) starred`);
    setSelectedMessageIds([]);
  };

  const handleReplySelected = () => {
    if (selectedMessageIds.length === 0) return;
    const targetMsg = messages.find((m) => m.id === selectedMessageIds[0]);
    if (targetMsg) {
      handleInitiateReply(targetMsg);
    }
    setSelectedMessageIds([]);
  };

  const handleForwardSelected = () => {
    toast.info("Forwarding selected message");
    setSelectedMessageIds([]);
  };

  const handleMenuOption = (option: string) => {
    setMenuVisible(false);
    if (option === "Report Chat") {
      toast.info("Report submitted. Thank you for keeping Renta safe.");
    } else {
      toast.info(`${option} completed`);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        {/* Header Bar */}
        {isSelectionMode ? (
          <View style={styles.headerBar}>
            <View style={styles.headerLeftGroup}>
              <TouchableOpacity
                style={styles.headerIconButton}
                onPress={handleClearSelection}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="arrow-back"
                  size={22}
                  color={Palette.neutrals.white}
                />
              </TouchableOpacity>
              <Text style={styles.selectionCount}>
                {selectedMessageIds.length}
              </Text>
            </View>

            <View style={styles.headerRightIcons}>
              <TouchableOpacity
                style={styles.headerIconButton}
                onPress={handleReplySelected}
              >
                <Ionicons
                  name="arrow-undo-outline"
                  size={20}
                  color={Palette.neutrals.white}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerIconButton}
                onPress={handleStarSelected}
              >
                <Ionicons
                  name="star-outline"
                  size={20}
                  color={Palette.neutrals.white}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerIconButton}
                onPress={handleDeleteSelected}
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color={Palette.neutrals.white}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerIconButton}
                onPress={handleForwardSelected}
              >
                <Ionicons
                  name="arrow-redo-outline"
                  size={20}
                  color={Palette.neutrals.white}
                />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.headerIconButton}
                onPress={() => setMenuVisible(true)}
              >
                <Ionicons
                  name="ellipsis-vertical"
                  size={20}
                  color={Palette.neutrals.white}
                />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.headerBar}>
            <TouchableOpacity
              style={styles.headerIconButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Ionicons
                name="arrow-back"
                size={22}
                color={Palette.neutrals.white}
              />
            </TouchableOpacity>

            <View style={styles.headerUserInfo}>
              <View style={styles.avatarWrapper}>
                <UserAvatar name={userName} avatarUrl={userAvatar} size={38} />
                {isOtherUserOnline && <View style={styles.onlineBadge} />}
              </View>
              <View style={styles.headerTextGroup}>
                <Text style={styles.headerUserName}>{userName}</Text>
                <Text style={styles.headerUserStatus}>
                  {isOtherUserTyping
                    ? "Typing..."
                    : isOtherUserOnline
                      ? "Active now"
                      : "Offline"}
                </Text>
              </View>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.headerIconButton}
                onPress={() => toast.info(`Calling ${userName}...`)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="call-outline"
                  size={20}
                  color={Palette.neutrals.white}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.headerIconButton}
                onPress={() => setMenuVisible(true)}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="ellipsis-vertical"
                  size={20}
                  color={Palette.neutrals.white}
                />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Dropdown Menu Modal */}
        <Modal
          visible={menuVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setMenuVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setMenuVisible(false)}
          >
            <View style={styles.dropdownMenu}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption("Pin Chat")}
              >
                <Text style={styles.menuItemText}>Pin Chat</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption("Lock Chat")}
              >
                <Text style={styles.menuItemText}>Lock Chat</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption("Clear Chat")}
              >
                <Text style={styles.menuItemText}>Clear Chat</Text>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption("Report Chat")}
              >
                <Text style={styles.menuItemText}>Report Chat</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Messages List Area */}
        <View style={styles.chatBackground}>
          {isHistoryLoading && messages.length === 0 ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator
                size="large"
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.loadingText}>Loading messages...</Text>
            </View>
          ) : (
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.messagesListContent}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={() => (
                <View style={styles.dateHeaderContainer}>
                  <View style={styles.dateHeaderBadge}>
                    <Text style={styles.dateHeaderText}>Today</Text>
                  </View>
                </View>
              )}
              ListFooterComponent={() =>
                isOtherUserTyping ? (
                  <View style={styles.typingIndicatorWrapper}>
                    <View style={styles.typingBubble}>
                      <Ionicons
                        name="chatbubble-ellipses-outline"
                        size={16}
                        color={Palette.primary.darkGreen}
                      />
                      <Text style={styles.typingText}>
                        {userName} is typing...
                      </Text>
                    </View>
                  </View>
                ) : null
              }
              renderItem={({ item, index }) => {
                const isSelected = selectedMessageIds.includes(item.id);

                // System Notification Badge
                if (item.isSystem) {
                  return (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      onPress={() => handlePressMessage(item.id)}
                      onLongPress={() => handleLongPressMessage(item.id)}
                      style={styles.systemMessageContainer}
                    >
                      <View
                        style={[
                          styles.systemMessageCard,
                          isSelected && styles.bubbleSelected,
                        ]}
                      >
                        <Ionicons
                          name="sparkles"
                          size={15}
                          color={Palette.primary.darkGreen}
                          style={styles.systemIcon}
                        />
                        <Text style={styles.systemMessageText}>
                          {item.text || item.content}
                        </Text>
                      </View>
                      <Text style={styles.systemMessageTime}>
                        {item.timestamp}
                      </Text>
                    </TouchableOpacity>
                  );
                }

                // Outgoing Right Bubble
                if (item.isSender) {
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.bubbleWrapperRight,
                        isSelected && styles.bubbleSelected,
                      ]}
                    >
                      <SwipeableMessageRow
                        isSender={true}
                        disabled={isSelectionMode}
                        onSwipeReply={() => handleInitiateReply(item)}
                      >
                        <TouchableOpacity
                          activeOpacity={0.8}
                          onPress={() => handlePressMessage(item.id)}
                          onLongPress={() => handleLongPressMessage(item.id)}
                        >
                          <View style={styles.outgoingBubble}>
                            {/* Quoted Reply inside bubble */}
                            {item.reply_to && (
                              <View style={styles.quotedBoxSender}>
                                <View style={styles.quotedAccentSender} />
                                <View style={styles.quotedContent}>
                                  <Text
                                    style={styles.quotedAuthorSender}
                                    numberOfLines={1}
                                  >
                                    {item.reply_to.sender_name ||
                                      (item.reply_to.sender_id ===
                                      currentUser?.id
                                        ? "You"
                                        : userName)}
                                  </Text>
                                  <Text
                                    style={styles.quotedSnippetSender}
                                    numberOfLines={2}
                                  >
                                    {item.reply_to.message_type === "image"
                                      ? "📷 Photo"
                                      : item.reply_to.content}
                                  </Text>
                                </View>
                                {item.reply_to.media_url && (
                                  <Image
                                    source={{ uri: item.reply_to.media_url }}
                                    style={styles.quotedThumbnail}
                                    resizeMode="cover"
                                  />
                                )}
                              </View>
                            )}

                            {/* Media attachments */}
                            {item.media_urls && item.media_urls.length > 0 && (
                              <View style={styles.mediaContainer}>
                                {item.media_urls.map(
                                  (url: string, idx: number) => (
                                    <Image
                                      key={idx}
                                      source={{ uri: url }}
                                      style={styles.mediaImage}
                                      resizeMode="cover"
                                    />
                                  ),
                                )}
                              </View>
                            )}

                            <Text style={styles.outgoingText}>
                              {item.text || item.content}
                              {item.is_edited && (
                                <Text style={styles.editedTag}> (edited)</Text>
                              )}
                            </Text>

                            <View style={styles.timestampRowRight}>
                              <Text style={styles.outgoingTimestamp}>
                                {item.timestamp}
                              </Text>
                              {(() => {
                                const status = getOutgoingStatus(item, index);
                                if (status === "sending") {
                                  return (
                                    <Ionicons
                                      name="time-outline"
                                      size={12}
                                      color="rgba(255, 255, 255, 0.6)"
                                    />
                                  );
                                }
                                if (status === "read") {
                                  return (
                                    <Ionicons
                                      name="checkmark-done"
                                      size={14}
                                      color="#38BDF8"
                                    />
                                  );
                                }
                                if (status === "delivered") {
                                  return (
                                    <Ionicons
                                      name="checkmark-done"
                                      size={14}
                                      color="rgba(255, 255, 255, 0.75)"
                                    />
                                  );
                                }
                                return (
                                  <Ionicons
                                    name="checkmark"
                                    size={14}
                                    color="rgba(255, 255, 255, 0.75)"
                                  />
                                );
                              })()}
                            </View>
                          </View>
                        </TouchableOpacity>
                      </SwipeableMessageRow>
                    </View>
                  );
                }

                // Incoming Left Bubble
                return (
                  <View
                    key={item.id}
                    style={[
                      styles.bubbleWrapperLeft,
                      isSelected && styles.bubbleSelected,
                    ]}
                  >
                    <SwipeableMessageRow
                      isSender={false}
                      disabled={isSelectionMode}
                      onSwipeReply={() => handleInitiateReply(item)}
                    >
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => handlePressMessage(item.id)}
                        onLongPress={() => handleLongPressMessage(item.id)}
                      >
                        <View style={styles.incomingBubble}>
                          {/* Quoted Reply inside bubble */}
                          {item.reply_to && (
                            <View style={styles.quotedBoxReceiver}>
                              <View style={styles.quotedAccentReceiver} />
                              <View style={styles.quotedContent}>
                                <Text
                                  style={styles.quotedAuthorReceiver}
                                  numberOfLines={1}
                                >
                                  {item.reply_to.sender_name ||
                                    (item.reply_to.sender_id ===
                                    currentUser?.id
                                      ? "You"
                                      : userName)}
                                </Text>
                                <Text
                                  style={styles.quotedSnippetReceiver}
                                  numberOfLines={2}
                                >
                                  {item.reply_to.message_type === "image"
                                    ? "📷 Photo"
                                    : item.reply_to.content}
                                </Text>
                              </View>
                              {item.reply_to.media_url && (
                                <Image
                                  source={{ uri: item.reply_to.media_url }}
                                  style={styles.quotedThumbnail}
                                  resizeMode="cover"
                                />
                              )}
                            </View>
                          )}

                          {/* Media attachments */}
                          {item.media_urls && item.media_urls.length > 0 && (
                            <View style={styles.mediaContainer}>
                              {item.media_urls.map(
                                (url: string, idx: number) => (
                                  <Image
                                    key={idx}
                                    source={{ uri: url }}
                                    style={styles.mediaImage}
                                    resizeMode="cover"
                                  />
                                ),
                              )}
                            </View>
                          )}

                          <Text style={styles.incomingText}>
                            {item.text || item.content}
                            {item.is_edited && (
                              <Text style={styles.editedTag}> (edited)</Text>
                            )}
                          </Text>
                          <Text style={styles.incomingTimestamp}>
                            {item.timestamp}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    </SwipeableMessageRow>
                  </View>
                );
              }}
            />
          )}
        </View>

        {/* WhatsApp-Style Reply Preview Bar */}
        {replyingToMessage && (
          <View style={styles.replyPreviewBar}>
            <View style={styles.replyAccentLine} />
            <View style={styles.replyTextWrapper}>
              <View style={styles.replySenderRow}>
                <Ionicons
                  name="arrow-undo"
                  size={12}
                  color={Palette.primary.darkGreen}
                  style={{ marginRight: 4 }}
                />
                <Text style={styles.replySenderText} numberOfLines={1}>
                  {replyingToMessage.isSender
                    ? "You"
                    : replyingToMessage.sender?.full_name || userName}
                </Text>
              </View>
              <Text style={styles.replyPreviewContent} numberOfLines={1}>
                {replyingToMessage.message_type === "image"
                  ? "📷 Photo"
                  : replyingToMessage.message_type === "document"
                  ? "📄 Document"
                  : replyingToMessage.text || replyingToMessage.content}
              </Text>
            </View>

            {replyingToMessage.media_urls?.[0] && (
              <Image
                source={{ uri: replyingToMessage.media_urls[0] }}
                style={styles.replyThumbnail}
                resizeMode="cover"
              />
            )}

            <TouchableOpacity
              style={styles.replyCloseButton}
              onPress={() => setReplyingToMessage(null)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={18} color="#6B7280" />
            </TouchableOpacity>
          </View>
        )}

        {/* Attached Photo Preview Bar */}
        {selectedImageUri && (
          <View style={styles.imagePreviewBanner}>
            <Image
              source={{ uri: selectedImageUri }}
              style={styles.imagePreviewThumbnail}
              resizeMode="cover"
            />
            <View style={styles.imagePreviewTextGroup}>
              <Text style={styles.imagePreviewTitle}>Photo attached</Text>
              <Text style={styles.imagePreviewSubtitle}>
                Will upload to Cloudinary and send URL
              </Text>
            </View>
            <TouchableOpacity
              style={styles.imagePreviewClose}
              onPress={() => setSelectedImageUri(null)}
              disabled={isUploadingMedia}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Ionicons name="close-circle" size={22} color="#EF4444" />
            </TouchableOpacity>
          </View>
        )}

        {/* Bottom Input Action Bar */}
        <View style={styles.bottomInputContainer}>
          <TouchableOpacity
            style={styles.attachmentButton}
            activeOpacity={0.7}
            onPress={handlePickImage}
            disabled={isUploadingMedia}
          >
            <Ionicons
              name="image-outline"
              size={22}
              color={Palette.primary.darkGreen}
            />
          </TouchableOpacity>

          <View style={styles.inputWrapper}>
            <TextInput
              ref={inputRef}
              placeholder={selectedImageUri ? "Add a caption..." : "Type a message..."}
              placeholderTextColor="#9CA3AF"
              style={styles.input}
              value={inputText}
              onChangeText={handleInputChange}
              multiline={false}
              onSubmitEditing={handleSendMessage}
            />

            <TouchableOpacity style={styles.emojiButton} activeOpacity={0.7}>
              <Ionicons name="happy-outline" size={20} color="#6B7280" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.sendIconButton,
              (!inputText.trim() && !selectedImageUri && !isUploadingMedia) &&
                styles.sendIconButtonDisabled,
            ]}
            onPress={handleSendMessage}
            disabled={(!inputText.trim() && !selectedImageUri) || isUploadingMedia}
            activeOpacity={0.8}
          >
            {isUploadingMedia ? (
              <ActivityIndicator size="small" color={Palette.neutrals.white} />
            ) : (
              <Ionicons
                name="send"
                size={16}
                color={
                  inputText.trim() || selectedImageUri
                    ? Palette.neutrals.white
                    : "#9CA3AF"
                }
                style={{ marginLeft: 2 }}
              />
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatDetails;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  keyboardAvoidingView: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
  headerBar: {
    height: 60,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SpacingScale.md,
  },
  headerLeftGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: SpacingScale.md,
  },
  selectionCount: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.white,
  },
  headerUserInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginLeft: SpacingScale.xs,
    gap: SpacingScale.sm,
  },
  avatarWrapper: {
    position: "relative",
  },
  headerAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1.5,
    borderColor: Palette.neutrals.white,
  },
  onlineBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#10B981",
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
  },
  headerTextGroup: {
    justifyContent: "center",
  },
  headerUserName: {
    ...Typography.bodyM,
    fontFamily: "P700",
    fontSize: 16,
    color: Palette.neutrals.white,
  },
  headerUserStatus: {
    ...Typography.caption,
    fontFamily: "P400",
    fontSize: 11,
    color: "#A7F3D0",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  headerIconButton: {
    padding: SpacingScale.xs,
  },
  headerRightIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.25)",
  },
  dropdownMenu: {
    position: "absolute",
    top: 56,
    right: 16,
    width: 150,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    paddingVertical: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  menuItemText: {
    ...Typography.bodyS,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
  },
  menuDivider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 4,
  },
  chatBackground: {
    flex: 1,
    backgroundColor: "#F4F7F5",
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: SpacingScale.sm,
  },
  loadingText: {
    ...Typography.bodyS,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
  },
  messagesListContent: {
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
  },
  dateHeaderContainer: {
    alignItems: "center",
    marginVertical: SpacingScale.xs,
  },
  dateHeaderBadge: {
    backgroundColor: "#E2E8F0",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  dateHeaderText: {
    ...Typography.caption,
    fontFamily: "P600",
    fontSize: 11,
    color: "#64748B",
  },
  typingIndicatorWrapper: {
    alignSelf: "flex-start",
    marginVertical: 4,
  },
  typingBubble: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAF2EC",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 6,
  },
  typingText: {
    ...Typography.caption,
    fontFamily: "P400",
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },

  // System Message Card
  systemMessageContainer: {
    alignItems: "center",
    marginVertical: SpacingScale.xs,
  },
  systemMessageCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EAF2EC",
    borderColor: "#C6E2CF",
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
    maxWidth: "88%",
    gap: 6,
  },
  systemIcon: {
    marginRight: 2,
  },
  systemMessageText: {
    ...Typography.bodyS,
    fontFamily: "P600",
    fontSize: 12,
    color: Palette.primary.darkGreen,
    textAlign: "center",
    flexShrink: 1,
  },
  systemMessageTime: {
    ...Typography.caption,
    fontFamily: "P400",
    fontSize: 10,
    color: Palette.neutrals.ash,
    marginTop: 3,
  },

  // Left Incoming Bubble
  bubbleWrapperLeft: {
    alignSelf: "flex-start",
    maxWidth: "82%",
    marginVertical: 2,
  },
  incomingBubble: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 1,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  incomingText: {
    ...Typography.bodyS,
    fontFamily: "P400",
    fontSize: 14,
    color: "#1F2937",
    lineHeight: 20,
  },
  incomingTimestamp: {
    ...Typography.caption,
    fontFamily: "P400",
    fontSize: 10,
    color: "#9CA3AF",
    alignSelf: "flex-end",
    marginTop: 4,
  },

  // Right Outgoing Bubble
  bubbleWrapperRight: {
    alignSelf: "flex-end",
    maxWidth: "82%",
    marginVertical: 2,
  },
  outgoingBubble: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 18,
    borderBottomRightRadius: 4,
    paddingHorizontal: 14,
    paddingVertical: 10,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  outgoingText: {
    ...Typography.bodyS,
    fontFamily: "P400",
    fontSize: 14,
    color: Palette.neutrals.white,
    lineHeight: 20,
  },
  editedTag: {
    fontSize: 11,
    fontStyle: "italic",
    opacity: 0.8,
  },
  timestampRowRight: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    marginTop: 4,
  },
  outgoingTimestamp: {
    ...Typography.caption,
    fontFamily: "P400",
    fontSize: 10,
    color: "#E5E7EB",
  },

  mediaContainer: {
    marginBottom: 6,
    borderRadius: 12,
    overflow: "hidden",
    gap: 4,
  },
  mediaImage: {
    width: 200,
    height: 140,
    borderRadius: 10,
  },

  bubbleSelected: {
    opacity: 0.7,
  },

  // Bottom Input Bar
  bottomInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 10,
    backgroundColor: Palette.neutrals.white,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    gap: SpacingScale.sm,
  },
  attachmentButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  inputWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 22,
    paddingHorizontal: 14,
    height: 42,
  },
  input: {
    flex: 1,
    fontFamily: "P400",
    fontSize: 14,
    color: Palette.neutrals.ink,
    paddingVertical: 0,
  },
  emojiButton: {
    paddingLeft: 6,
  },
  sendIconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: "center",
    justifyContent: "center",
  },
  sendIconButtonDisabled: {
    backgroundColor: "#E5E7EB",
  },
  imagePreviewBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0FDF4",
    borderTopWidth: 1,
    borderTopColor: "#DCFCE7",
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 8,
    gap: 10,
  },
  imagePreviewThumbnail: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
  },
  imagePreviewTextGroup: {
    flex: 1,
  },
  imagePreviewTitle: {
    ...Typography.caption,
    fontFamily: "P600",
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  imagePreviewSubtitle: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 10,
  },
  imagePreviewClose: {
    padding: 4,
  },

  // WhatsApp-style Quoted Reply Inside Bubbles
  quotedBoxSender: {
    flexDirection: "row",
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    borderRadius: 8,
    padding: 6,
    marginBottom: 6,
    alignItems: "center",
  },
  quotedAccentSender: {
    width: 3,
    alignSelf: "stretch",
    backgroundColor: "#A7F3D0",
    borderRadius: 2,
    marginRight: 8,
  },
  quotedAuthorSender: {
    fontFamily: "P600",
    fontSize: 11,
    color: "#A7F3D0",
    marginBottom: 1,
  },
  quotedSnippetSender: {
    fontFamily: "P400",
    fontSize: 12,
    color: "rgba(255, 255, 255, 0.85)",
  },

  quotedBoxReceiver: {
    flexDirection: "row",
    backgroundColor: "#F0FDF4",
    borderRadius: 8,
    padding: 6,
    marginBottom: 6,
    alignItems: "center",
  },
  quotedAccentReceiver: {
    width: 3,
    alignSelf: "stretch",
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 2,
    marginRight: 8,
  },
  quotedAuthorReceiver: {
    fontFamily: "P600",
    fontSize: 11,
    color: Palette.primary.darkGreen,
    marginBottom: 1,
  },
  quotedSnippetReceiver: {
    fontFamily: "P400",
    fontSize: 12,
    color: "#4B5563",
  },

  quotedContent: {
    flex: 1,
  },
  quotedThumbnail: {
    width: 32,
    height: 32,
    borderRadius: 4,
    marginLeft: 6,
  },

  // WhatsApp-style reply preview bar above input
  replyPreviewBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  replyAccentLine: {
    width: 4,
    alignSelf: "stretch",
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 2,
    marginRight: 10,
  },
  replyTextWrapper: {
    flex: 1,
    justifyContent: "center",
  },
  replySenderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 2,
  },
  replySenderText: {
    fontFamily: "P600",
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  replyPreviewContent: {
    fontFamily: "P400",
    fontSize: 12,
    color: "#4B5563",
  },
  replyThumbnail: {
    width: 36,
    height: 36,
    borderRadius: 6,
    marginRight: 8,
  },
  replyCloseButton: {
    padding: 4,
    marginLeft: 6,
  },
});
