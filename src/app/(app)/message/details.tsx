import { SwipeableMessageRow } from "@/components/messages/SwipeableMessageRow";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { selectUser } from "@/features/auth/authSelectors";
import { useChatWebSocket } from "@/hooks/useChatWebSocket";
import {
  useDeleteMessageMutation,
  useGetConversationDetailsQuery,
  useGetConversationMessagesQuery,
  useMarkConversationReadMutation,
  useSendMessageMutation,
} from "@/services/chatApi";
import { useSubmitReportMutation } from "@/services/reportApi";
import {
  useCheckReviewEligibilityQuery,
  useCreateReviewMutation,
} from "@/services/reviewApi";
import { ChatMessage, ChatMessageReply } from "@/types/message";
import { ReportPayload } from "@/types/report";
import { CreateReviewPayload, ReviewTargetType } from "@/types/review";
import { UserAvatar } from "@/utils/avatar";
import { uploadImageToCloudinary } from "@/utils/cloudinary";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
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
  const [markConversationReadApi] = useMarkConversationReadMutation();
  const [sendMessageRest] = useSendMessageMutation();
  const [createReviewMutation] = useCreateReviewMutation();
  const [submitReportMutation] = useSubmitReportMutation();

  // WebSocket Integration Hook
  const {
    isConnected,
    lastConnectedAt,
    sendMessage: sendWebSocketMessage,
    sendTyping,
    markRead,
    typingUsers,
    readReceipts,
    latestMessage,
    editedMessage,
    deletedMessageId,
    userPresence,
  } = useChatWebSocket(conversationId);

  const handleMarkRead = useCallback(
    (lastMsgId: string) => {
      markRead(conversationId, lastMsgId);
      if (conversationId && conversationId !== "cnv_demo") {
        markConversationReadApi({ conversationId, last_message_id: lastMsgId });
      }
    },
    [conversationId, markConversationReadApi, markRead],
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingToMessage, setReplyingToMessage] = useState<ChatMessage | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>([]);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportReason, setReportReason] = useState("Inappropriate messages / Harassment");
  const [reportDetails, setReportDetails] = useState("");
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [serviceRating, setServiceRating] = useState(5);
  const [selectedRatingTags, setSelectedRatingTags] = useState<string[]>(["Punctual", "Quality Work"]);
  const [ratingReview, setRatingReview] = useState("");
  const [ratingError, setRatingError] = useState<string | null>(null);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [hasSubmittedRating, setHasSubmittedRating] = useState(false);
  const [uncertainModalVisible, setUncertainModalVisible] = useState(false);
  const [targetUncertainMsg, setTargetUncertainMsg] = useState<ChatMessage | null>(null);

  const isSubmittingRef = useRef<boolean>(false);
  const pendingMessagesRef = useRef<
    {
      clientId: string;
      content: string;
      messageType: string;
      mediaUrls?: string[];
      replyData?: ChatMessageReply | null;
      createdAt: number;
      method: "ws" | "rest";
      timeoutId?: ReturnType<typeof setTimeout>;
    }[]
  >([]);
  const confirmedServerIdsRef = useRef<Set<string>>(new Set());
  const prevConnectedAtRef = useRef<number>(0);
  const prevIsConnectedRef = useRef<boolean>(isConnected);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<TextInput>(null);

  const [modalKeyboardHeight, setModalKeyboardHeight] = useState(0);
  const { height: windowHeight } = useWindowDimensions();

  const handleRestError = (err: any) => {
    const status = err?.status || err?.originalStatus;
    const errMsg = err?.data?.message || err?.data?.error || err?.message;

    if (status === 401) {
      modal.error({
        title: "Session Expired",
        message: "Your session has expired. Please log in again to continue messaging.",
      });
    } else if (status === 403) {
      modal.error({
        title: "Access Restricted",
        message: errMsg || "You are not a participant in this conversation.",
      });
    } else if (status === 429) {
      toast.error("You are sending messages too quickly. Please wait a moment.");
    } else if (status >= 500) {
      toast.error(errMsg || "Server error occurred. Please try again later.");
    } else {
      toast.error(errMsg || "Failed to send message. Please check your connection.");
    }
  };

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setModalKeyboardHeight(e.endCoordinates.height);
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setModalKeyboardHeight(0);
      }
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const isAnyModalVisible =
    reportModalVisible || ratingModalVisible || uncertainModalVisible;
  const activeModalKeyboardHeight = isAnyModalVisible ? modalKeyboardHeight : 0;

  const maxModalCardHeight =
    activeModalKeyboardHeight > 0
      ? Math.max(
        windowHeight -
        activeModalKeyboardHeight -
        (Platform.OS === 'android' ? 24 : 44),
        260
      )
      : windowHeight * 0.85;

  const participants = (conversationDetailsData?.data as any)?.participants || [];
  const recipientParticipant = Array.isArray(participants)
    ? participants.find((p: any) => p.user_id !== currentUser?.id)
    : null;
  const recipientUserId =
    recipientParticipant?.user_id ||
    (conversationDetailsData?.data as any)?.recipient?.user_id ||
    (conversationDetailsData?.data as any)?.recipient_id;

  const counterpartRole =
    recipientParticipant?.role ||
    recipientParticipant?.profile?.role ||
    (conversationDetailsData?.data as any)?.recipient?.role ||
    (conversationDetailsData?.data as any)?.context_type ||
    "";

  const reviewTargetType: ReviewTargetType = (() => {
    const roleLower = (counterpartRole || "").toLowerCase();
    if (roleLower === "landlord") return "landlord";
    if (roleLower === "agent") return "agent";
    return "service_provider";
  })();

  const otherMsg = messages.find(
    (m) => !m.isSender && m.sender_id && m.sender_id !== "current_user" && m.sender_id !== "usr_demo"
  );
  const otherParticipant = Array.isArray(participants)
    ? participants.find((p: any) => {
        const pid = p.user_id || p.id || p.profile?.user_id;
        return pid && pid !== currentUser?.id && pid !== (currentUser as any)?.user_id;
      })
    : null;

  const resolvedReviewTargetId =
    recipientUserId ||
    otherParticipant?.user_id ||
    otherParticipant?.profile?.user_id ||
    otherParticipant?.id ||
    (conversationDetailsData?.data as any)?.recipient?.user_id ||
    (conversationDetailsData?.data as any)?.recipient?.id ||
    (conversationDetailsData?.data as any)?.recipient_id ||
    otherMsg?.sender_id;

  const isDemoOrUnresolvedReviewTarget =
    !resolvedReviewTargetId ||
    resolvedReviewTargetId === "cnv_demo" ||
    resolvedReviewTargetId.startsWith("cnv_") ||
    conversationId === "cnv_demo";

  const {
    data: reviewEligibilityRes,
    refetch: refetchReviewEligibility,
  } = useCheckReviewEligibilityQuery(
    {
      targetType: reviewTargetType,
      targetId: resolvedReviewTargetId || "",
    },
    {
      skip: isDemoOrUnresolvedReviewTarget,
    }
  );

  const reviewEligibility = reviewEligibilityRes?.data;
  const canReviewCounterpart = reviewEligibility?.can_review ?? false;
  const hasReviewedCounterpart = reviewEligibility?.has_reviewed ?? false;
  const reviewEligibilityMessage = reviewEligibility?.message;
  const isRatingSubmitted = hasSubmittedRating || hasReviewedCounterpart;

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

  const getOutgoingStatus = (
    msg: ChatMessage,
    index?: number,
  ): "sending" | "sent" | "delivered" | "read" | "failed" | "unknown" => {
    // 0. Explicit failed or unknown status
    if (msg.status === "failed") return "failed";
    if (msg.status === "unknown") return "unknown";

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

  // Case D: Reconnection synchronization -> Refresh history
  useEffect(() => {
    if (lastConnectedAt > 0 && lastConnectedAt !== prevConnectedAtRef.current) {
      prevConnectedAtRef.current = lastConnectedAt;
      if (conversationId && conversationId !== "cnv_demo") {
        refetchHistory();
      }
    }
  }, [lastConnectedAt, conversationId, refetchHistory]);

  // Case C: WebSocket disconnects during or after send attempt -> Transition to unknown
  useEffect(() => {
    if (prevIsConnectedRef.current && !isConnected) {
      setMessages((prev) =>
        prev.map((m) => {
          if (m.isSender && m.status === "sending") {
            return { ...m, status: "unknown" };
          }
          return m;
        }),
      );
    }
    prevIsConnectedRef.current = isConnected;
  }, [isConnected]);

  // Populate history messages & reconcile pending/unknown messages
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
      const serverFormatted: ChatMessage[] = msgList.map((msg) => {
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
          status: isSender ? "sent" : undefined,
        };
      });

      // Sort chronologically ascending
      serverFormatted.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );

      // Register server message IDs
      serverFormatted.forEach((m) => confirmedServerIdsRef.current.add(m.id));

      // Reconcile with local messages (preserve sending, failed, unknown messages)
      setMessages((prev) => {
        const localMessages = prev.filter(
          (m) =>
            m.isSender &&
            (m.status === "sending" ||
              m.status === "failed" ||
              m.status === "unknown" ||
              (m.id && m.id.startsWith("local_"))),
        );

        const remainingLocals: ChatMessage[] = [];

        for (const localMsg of localMessages) {
          const localTime = new Date(localMsg.created_at).getTime();
          // Match against server messages within ±60s window
          const match = serverFormatted.find((sm) => {
            if (sm.sender_id !== currentUser?.id) return false;
            if (sm.content !== localMsg.content) return false;
            if (sm.message_type !== localMsg.message_type) return false;
            const smTime = new Date(sm.created_at).getTime();
            return Math.abs(smTime - localTime) < 60000;
          });

          if (match) {
            // Already matched into server history, clear from pending queue
            pendingMessagesRef.current = pendingMessagesRef.current.filter(
              (p) =>
                p.clientId !== localMsg.id && p.clientId !== localMsg.client_id,
            );
          } else {
            // Not in server history. If it was unknown or sending, it definitively failed on server.
            const updatedStatus =
              localMsg.status === "unknown" || localMsg.status === "sending"
                ? "failed"
                : localMsg.status;

            remainingLocals.push({
              ...localMsg,
              status: updatedStatus,
            });
          }
        }

        const merged = [...serverFormatted, ...remainingLocals].sort(
          (a, b) =>
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
        );

        return merged;
      });

      // Auto mark read if there are messages
      if (serverFormatted.length > 0) {
        const lastMsg = serverFormatted[serverFormatted.length - 1];
        handleMarkRead(lastMsg.id);
      }
    } else if (conversationId === "cnv_demo") {
      setMessages(INITIAL_FALLBACK_MESSAGES);
    }
  }, [historyData, currentUser?.id, conversationId, handleMarkRead]);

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
        status: isSender ? "sent" : undefined,
      };

      setMessages((prev) => {
        // 1. If this exact message ID is already in messages, ignore to prevent duplicates
        if (prev.some((m) => m.id === newMsgFormatted.id)) {
          return prev;
        }

        // 2. If it is sent by current user, reconcile with pending local message
        if (isSender) {
          const latestTime = new Date(newMsgFormatted.created_at).getTime();
          const pendingIdx = prev.findIndex((m) => {
            if (!m.isSender) return false;
            if (
              m.status !== "sending" &&
              m.status !== "unknown" &&
              !m.id.startsWith("local_")
            ) {
              return false;
            }
            if (m.content !== newMsgFormatted.content) return false;
            if (m.message_type !== newMsgFormatted.message_type) return false;
            const mTime = new Date(m.created_at).getTime();
            return Math.abs(latestTime - mTime) < 60000;
          });

          if (pendingIdx !== -1) {
            const copy = [...prev];
            const matchedLocal = copy[pendingIdx];

            // Clear pending queue and any timeout
            const pendingEntry = pendingMessagesRef.current.find(
              (p) =>
                p.clientId === matchedLocal.id ||
                p.clientId === matchedLocal.client_id,
            );
            if (pendingEntry?.timeoutId) {
              clearTimeout(pendingEntry.timeoutId);
            }
            pendingMessagesRef.current = pendingMessagesRef.current.filter(
              (p) =>
                p.clientId !== matchedLocal.id &&
                p.clientId !== matchedLocal.client_id,
            );

            confirmedServerIdsRef.current.add(newMsgFormatted.id);

            copy[pendingIdx] = {
              ...newMsgFormatted,
              reply_to: newMsgFormatted.reply_to || matchedLocal.reply_to,
            };
            return copy;
          }
        }

        // 3. Counterpart or unlinked sender message
        confirmedServerIdsRef.current.add(newMsgFormatted.id);
        return [...prev, newMsgFormatted];
      });

      handleMarkRead(latestMessage.id);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [latestMessage, conversationId, currentUser?.id, handleMarkRead]);

  /* eslint-disable react-hooks/set-state-in-effect */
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
  /* eslint-enable react-hooks/set-state-in-effect */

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

  // Safe REST Fallback Sender
  const sendViaRest = async (
    localClientId: string,
    content: string,
    messageType: string,
    mediaUrls: string[],
    replyData?: ChatMessageReply | null,
  ) => {
    try {
      const response = await sendMessageRest({
        conversationId,
        content,
        message_type: messageType,
        media_urls: mediaUrls,
      }).unwrap();

      const serverMsg = response.data;
      if (serverMsg?.id) {
        confirmedServerIdsRef.current.add(serverMsg.id);
        pendingMessagesRef.current = pendingMessagesRef.current.filter(
          (p) => p.clientId !== localClientId,
        );

        setMessages((prev) =>
          prev.map((m) => {
            if (m.id === localClientId || m.client_id === localClientId) {
              return {
                ...m,
                id: serverMsg.id,
                created_at: serverMsg.created_at || m.created_at,
                status: "sent",
              };
            }
            return m;
          }),
        );
      }
    } catch (err: any) {
      handleRestError(err);
      pendingMessagesRef.current = pendingMessagesRef.current.filter(
        (p) => p.clientId !== localClientId,
      );
      setMessages((prev) =>
        prev.map((m) => {
          if (m.id === localClientId || m.client_id === localClientId) {
            return { ...m, status: "failed" };
          }
          return m;
        }),
      );
    }
  };

  // Safe Manual Retry for Failed or Uncertain Messages
  const handleRetryMessage = async (msg: ChatMessage) => {
    if (msg.status !== "failed" && msg.status !== "unknown") return;

    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, status: "sending" } : m)),
    );

    const messageType =
      (msg.message_type as "text" | "image" | "document") || "text";
    const mediaUrls = msg.media_urls || [];
    const content = msg.content || msg.text || "";

    if (isConnected && conversationId !== "cnv_demo") {
      const wsSent = sendWebSocketMessage(
        conversationId,
        content,
        messageType,
        mediaUrls,
        msg.reply_to,
      );

      if (wsSent) {
        const timeoutId = setTimeout(() => {
          setMessages((prev) =>
            prev.map((m) => {
              if (m.id === msg.id && m.status === "sending") {
                return { ...m, status: "unknown" };
              }
              return m;
            }),
          );
        }, 12000);

        pendingMessagesRef.current.push({
          clientId: msg.id,
          content,
          messageType,
          mediaUrls,
          replyData: msg.reply_to,
          createdAt: Date.now(),
          method: "ws",
          timeoutId,
        });
      } else {
        await sendViaRest(msg.id, content, messageType, mediaUrls, msg.reply_to);
      }
    } else if (conversationId !== "cnv_demo") {
      await sendViaRest(msg.id, content, messageType, mediaUrls, msg.reply_to);
    } else {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, status: "sent" } : m)),
      );
    }
  };

  const handleShowUnknownStatusModal = (msg: ChatMessage) => {
    setTargetUncertainMsg(msg);
    setUncertainModalVisible(true);
  };

  // Primary Reliable Send Message Flow
  const handleSendMessage = async () => {
    if (isSubmittingRef.current) return;

    const textContent = inputText.trim();
    const imageToUpload = selectedImageUri;

    if (!textContent && !imageToUpload) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);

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

    try {
      let mediaUrls: string[] = [];
      let messageType: "text" | "image" | "document" = "text";
      let contentToSend = textContent;

      if (imageToUpload) {
        setIsUploadingMedia(true);
        const uploadRes = await uploadImageToCloudinary(imageToUpload);
        const secureUrl = uploadRes.secure_url;

        if (!secureUrl) {
          throw new Error("Cloudinary did not return a secure URL");
        }

        mediaUrls = [secureUrl];
        messageType = "image";
        contentToSend = textContent || "Photo";
      }

      if (conversationId === "cnv_demo") {
        const demoMsg: ChatMessage = {
          id: `local_${Date.now()}`,
          conversation_id: conversationId,
          sender_id: currentUser?.id || "current_user",
          message_type: messageType,
          content: contentToSend,
          text: contentToSend,
          media_urls: mediaUrls,
          reply_to: replyData,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          created_at: new Date().toISOString(),
          isSender: true,
          status: "sent",
        };
        setMessages((prev) => [...prev, demoMsg]);
        return;
      }

      const localClientId = `local_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      const optimisticMsg: ChatMessage = {
        id: localClientId,
        client_id: localClientId,
        conversation_id: conversationId,
        sender_id: currentUser?.id || "current_user",
        message_type: messageType,
        content: contentToSend,
        text: contentToSend,
        media_urls: mediaUrls,
        reply_to: replyData,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        created_at: new Date().toISOString(),
        isSender: true,
        status: "sending",
      };

      setMessages((prev) => [...prev, optimisticMsg]);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);

      if (isConnected) {
        // Case A: Send via WebSocket
        const wsSent = sendWebSocketMessage(
          conversationId,
          contentToSend,
          messageType,
          mediaUrls,
          replyData,
        );

        if (wsSent) {
          const timeoutId = setTimeout(() => {
            setMessages((prev) =>
              prev.map((m) => {
                if (
                  (m.id === localClientId || m.client_id === localClientId) &&
                  m.status === "sending"
                ) {
                  return { ...m, status: "unknown" };
                }
                return m;
              }),
            );
          }, 12000);

          pendingMessagesRef.current.push({
            clientId: localClientId,
            content: contentToSend,
            messageType,
            mediaUrls,
            replyData,
            createdAt: Date.now(),
            method: "ws",
            timeoutId,
          });
        } else {
          // Socket write failed, fall back to REST immediately
          await sendViaRest(
            localClientId,
            contentToSend,
            messageType,
            mediaUrls,
            replyData,
          );
        }
      } else {
        // Case B: WebSocket disconnected before sending -> Fall back to REST
        await sendViaRest(
          localClientId,
          contentToSend,
          messageType,
          mediaUrls,
          replyData,
        );
      }
    } catch (err: any) {
      modal.error({
        title: "Error",
        message: err?.message || "Failed to send message.",
      });
    } finally {
      setIsUploadingMedia(false);
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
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

  const handleViewProfile = () => {
    const targetId = recipientUserId || conversationId;
    const queryParams = `name=${encodeURIComponent(userName)}&avatar=${encodeURIComponent(userAvatar || "")}`;
    const normalizedRole = (counterpartRole || "").toLowerCase();

    if (normalizedRole === "landlord") {
      router.push(`/(app)/directory/landlord/${targetId}?${queryParams}` as any);
    } else if (normalizedRole === "agent") {
      router.push(`/(app)/directory/agent/${targetId}?${queryParams}` as any);
    } else {
      // Service Provider / Artisan / Default Provider
      router.push(`/(app)/directory/service-provider/${targetId}?${queryParams}` as any);
    }
  };

  const handleMenuOption = (option: string) => {
    setMenuVisible(false);
    if (option === "Report Chat") {
      setReportModalVisible(true);
    } else if (option === "Rate Service Provider" || option === "Rate Experience") {
      if (isRatingSubmitted) {
        toast.info(`You have already reviewed ${userName} for this encounter.`);
        return;
      }
      if (isDemoOrUnresolvedReviewTarget) {
        toast.info("Review is unavailable: encounter counterpart details could not be resolved.");
        return;
      }
      if (!canReviewCounterpart) {
        toast.info(
          reviewEligibilityMessage ||
            `A review can only be submitted after a verified completed encounter with ${userName}.`
        );
        return;
      }
      setRatingError(null);
      setRatingModalVisible(true);
    } else if (
      option === "View Provider Profile" ||
      option === "View Agent Profile" ||
      option === "View Landlord Profile" ||
      option === "View Profile"
    ) {
      handleViewProfile();
    } else {
      toast.info(`${option} completed`);
    }
  };

  const handleSubmitReport = async () => {
    if (isSubmittingReport) return;

    const targetId =
      recipientUserId ||
      (conversationDetailsData?.data as any)?.recipient?.user_id ||
      (conversationDetailsData?.data as any)?.recipient_id ||
      (conversationId !== "cnv_demo" ? conversationId : "");

    if (!targetId || targetId === "cnv_demo" || conversationId === "cnv_demo") {
      setReportModalVisible(false);
      setReportDetails("");
      modal.success({
        title: "Report Submitted",
        message:
          "The last 3 messages and sender details have been securely submitted to Renta Trust & Safety. Our team will review within 24 hours.",
      });
      return;
    }

    const REASON_CATEGORY_MAP: Record<string, string> = {
      "Inappropriate messages / Harassment": "harassment",
      "Fraud / Scam attempt": "fraudulent_account",
      "Offline payment request": "fee_extortion_scam",
      "Impersonation": "fraudulent_account",
      "Other": "other_policy_violation",
    };

    const reasonCategory =
      REASON_CATEGORY_MAP[reportReason] || "other_policy_violation";

    const recentSnippets = messages
      .slice(-3)
      .map((m) => `${m.isSender ? "You" : userName}: ${m.text || m.content || "[Media]"}`)
      .join("\n");

    const description = reportDetails.trim()
      ? `${reportDetails.trim()}\n\nRecent context:\n${recentSnippets}`
      : `Reported conversation with ${userName}.\n\nRecent context:\n${recentSnippets}`;

    const payload: ReportPayload = {
      target_type: "user",
      target_id: targetId,
      reason_category: reasonCategory,
      title: `Report Chat: ${reportReason}`,
      description,
      attachments: [],
    };

    setIsSubmittingReport(true);
    try {
      await submitReportMutation(payload).unwrap();
      setReportModalVisible(false);
      setReportDetails("");
      modal.success({
        title: "Report Submitted",
        message:
          "The conversation and sender details have been securely submitted to Renta Trust & Safety. Our team will review within 24 hours.",
      });
    } catch (err: any) {
      const errMsg =
        err?.data?.message ||
        err?.data?.error ||
        err?.message ||
        "Failed to submit report. Please try again.";
      modal.error({
        title: "Report Failed",
        message: errMsg,
      });
    } finally {
      setIsSubmittingReport(false);
    }
  };

  const toggleRatingTag = (tag: string) => {
    if (selectedRatingTags.includes(tag)) {
      setSelectedRatingTags(selectedRatingTags.filter((t) => t !== tag));
    } else {
      setSelectedRatingTags([...selectedRatingTags, tag]);
    }
  };

  const handleSubmitRating = async () => {
    if (isSubmittingRating) return;
    setRatingError(null);

    if (isRatingSubmitted) {
      toast.info(`You have already reviewed ${userName} for this encounter.`);
      setRatingModalVisible(false);
      return;
    }

    if (isDemoOrUnresolvedReviewTarget || !resolvedReviewTargetId) {
      const err = "Cannot submit review: counterpart details could not be resolved.";
      setRatingError(err);
      toast.error(err);
      return;
    }

    if (!canReviewCounterpart) {
      const err =
        reviewEligibilityMessage ||
        `A review can only be submitted after a verified completed encounter with ${userName}.`;
      setRatingError(err);
      toast.error(err);
      return;
    }

    const headline =
      selectedRatingTags.length > 0
        ? selectedRatingTags.join(", ")
        : `${serviceRating}.0 Star Service Review`;

    const reviewContent =
      ratingReview.trim() ||
      `Rated ${serviceRating} star${serviceRating > 1 ? "s" : ""} for service encounter with ${userName}.`;

    const payload: CreateReviewPayload = {
      target_type: reviewTargetType,
      target_id: resolvedReviewTargetId,
      rating: serviceRating,
      headline,
      review: reviewContent,
    };

    setIsSubmittingRating(true);
    try {
      console.log("[Rate & Review] Sending payload to POST /reviews:", payload);
      const res = await createReviewMutation(payload).unwrap();
      if ((res as any)?.error || (res as any)?.success === false) {
        throw new Error((res as any)?.message || (res as any)?.error || "Failed to submit review.");
      }

      setHasSubmittedRating(true);
      setRatingModalVisible(false);
      setRatingReview("");
      setRatingError(null);
      refetchReviewEligibility();
      modal.success({
        title: "Review Submitted",
        message: `Thank you for rating ${userName}. Your feedback evaluates this specific encounter and helps keep Renta trusted.`,
      });
    } catch (err: any) {
      console.error("[Rate & Review] API error:", JSON.stringify(err));
      const rawError =
        err?.data?.error ||
        err?.data?.message ||
        err?.error ||
        err?.message ||
        "";

      let friendlyError = rawError;
      if (rawError.toLowerCase().includes("verified interaction")) {
        friendlyError = `A review can only be submitted after a verified completed service encounter with ${userName}.`;
      } else if (!friendlyError) {
        friendlyError = "Failed to submit review. Please try again.";
      }

      setRatingError(friendlyError);
      toast.error(friendlyError);
    } finally {
      setIsSubmittingRating(false);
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

            <TouchableOpacity
              style={styles.headerUserInfo}
              activeOpacity={0.8}
              onPress={handleViewProfile}
            >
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
            </TouchableOpacity>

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
                onPress={() => handleMenuOption("Rate Experience")}
              >
                <Text style={styles.menuItemText}>
                  {isRatingSubmitted
                    ? "Review Submitted ✓"
                    : counterpartRole?.toLowerCase() === "landlord"
                      ? "Rate Landlord"
                      : counterpartRole?.toLowerCase() === "agent"
                        ? "Rate Agent"
                        : "Rate Service Provider"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption("View Profile")}
              >
                <Text style={styles.menuItemText}>
                  {counterpartRole?.toLowerCase() === "landlord"
                    ? "View Landlord Profile"
                    : counterpartRole?.toLowerCase() === "agent"
                      ? "View Agent Profile"
                      : "View Provider Profile"}
                </Text>
              </TouchableOpacity>

              <View style={styles.menuDivider} />

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => handleMenuOption("Report Chat")}
              >
                <Text style={[styles.menuItemText, { color: "#EF4444" }]}>Report Chat</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Report Chat Disclosure Modal */}
        <Modal
          visible={reportModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => {
            Keyboard.dismiss();
            setReportModalVisible(false);
          }}
        >
          <TouchableOpacity
            style={[
              styles.centerModalOverlay,
              Platform.OS === "android" &&
              activeModalKeyboardHeight > 0 && { paddingBottom: activeModalKeyboardHeight },
            ]}
            activeOpacity={1}
            onPress={() => {
              Keyboard.dismiss();
              setReportModalVisible(false);
            }}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : undefined}
              style={styles.modalCenterKeyboardContainer}
            >
              <View
                style={[styles.reportModalCard, { maxHeight: maxModalCardHeight }]}
                onStartShouldSetResponder={() => true}
              >
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <View style={styles.reportModalHeader}>
                    <View style={styles.reportWarningBadge}>
                      <Ionicons name="shield-half-outline" size={24} color="#EF4444" />
                    </View>
                    <Text style={styles.reportModalTitle}>Report Conversation</Text>
                    <Text style={styles.reportModalSubtitle}>
                      Help us protect the Renta community by reporting inappropriate conduct.
                    </Text>
                  </View>

                  {/* Exact Client Mandated Disclosure Box */}
                  <View style={styles.reportDisclosureBox}>
                    <Ionicons name="information-circle" size={20} color="#B45309" />
                    <Text style={styles.reportDisclosureText}>
                      The last 3 messages sent in this conversation along with sender details will be securely submitted to Renta Trust & Safety.
                    </Text>
                  </View>

                  <Text style={styles.reportSectionLabel}>Reason for report</Text>
                  <View style={styles.reasonChipsContainer}>
                    {[
                      "Inappropriate messages / Harassment",
                      "Fraud / Scam attempt",
                      "Offline payment request",
                      "Impersonation",
                      "Other",
                    ].map((reason) => (
                      <TouchableOpacity
                        key={reason}
                        style={[
                          styles.reasonChip,
                          reportReason === reason && styles.reasonChipActive,
                        ]}
                        onPress={() => setReportReason(reason)}
                        activeOpacity={0.8}
                      >
                        <Text
                          style={[
                            styles.reasonChipText,
                            reportReason === reason && styles.reasonChipTextActive,
                          ]}
                        >
                          {reason}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <Text style={styles.reportSectionLabel}>Additional details (optional)</Text>
                  <TextInput
                    style={styles.reportTextInput}
                    placeholder="Describe what occurred in this interaction..."
                    placeholderTextColor="#9CA3AF"
                    value={reportDetails}
                    onChangeText={setReportDetails}
                    multiline
                    numberOfLines={3}
                  />

                  <View style={styles.reportModalActions}>
                    <TouchableOpacity
                      style={styles.reportCancelBtn}
                      onPress={() => {
                        Keyboard.dismiss();
                        setReportModalVisible(false);
                      }}
                      disabled={isSubmittingReport}
                    >
                      <Text style={styles.reportCancelBtnText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.reportSubmitBtn, isSubmittingReport && { opacity: 0.6 }]}
                      onPress={() => {
                        Keyboard.dismiss();
                        handleSubmitReport();
                      }}
                      disabled={isSubmittingReport}
                    >
                      {isSubmittingReport ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Text style={styles.reportSubmitBtnText}>Submit Report</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </TouchableOpacity>
        </Modal>

        {/* Service Provider Encounter Rating Modal */}
        <Modal
          visible={ratingModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => {
            Keyboard.dismiss();
            setRatingModalVisible(false);
          }}
        >
          <TouchableOpacity
            style={[
              styles.centerModalOverlay,
              Platform.OS === "android" &&
              activeModalKeyboardHeight > 0 && { paddingBottom: activeModalKeyboardHeight },
            ]}
            activeOpacity={1}
            onPress={() => {
              Keyboard.dismiss();
              setRatingModalVisible(false);
            }}
          >
            <KeyboardAvoidingView
              behavior={Platform.OS === "ios" ? "padding" : undefined}
              style={styles.modalCenterKeyboardContainer}
            >
              <View
                style={[styles.ratingModalCard, { maxHeight: maxModalCardHeight }]}
                onStartShouldSetResponder={() => true}
              >
                <ScrollView
                  showsVerticalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                >
                  <View style={styles.ratingModalHeader}>
                    <View style={styles.ratingIconCircle}>
                      <Ionicons name="star" size={26} color="#F59E0B" />
                    </View>
                    <Text style={styles.ratingModalTitle}>Rate & Review {userName}</Text>
                    <Text style={styles.ratingModalSubtitle}>
                      Ratings are scoped to this specific encounter to give an accurate reflection of this service experience.
                    </Text>
                  </View>

                  {/* 5-Star Selection */}
                  <View style={styles.starRow}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <TouchableOpacity
                        key={star}
                        onPress={() => setServiceRating(star)}
                        activeOpacity={0.7}
                        style={styles.starTouch}
                      >
                        <Ionicons
                          name={star <= serviceRating ? "star" : "star-outline"}
                          size={32}
                          color="#F59E0B"
                        />
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={styles.starRatingLabel}>
                    {serviceRating === 5
                      ? "5.0 - Exceptional Service"
                      : serviceRating === 4
                        ? "4.0 - Good Experience"
                        : serviceRating === 3
                          ? "3.0 - Average Experience"
                          : serviceRating === 2
                            ? "2.0 - Poor Experience"
                            : "1.0 - Terribly Unsatisfied"}
                  </Text>

                  {/* Quick Tags */}
                  <View style={styles.tagsContainer}>
                    {["Punctual", "Quality Work", "Fair Pricing", "Professional", "Responsive"].map(
                      (tag) => {
                        const isSelected = selectedRatingTags.includes(tag);
                        return (
                          <TouchableOpacity
                            key={tag}
                            style={[styles.tagBadge, isSelected && styles.tagBadgeActive]}
                            onPress={() => toggleRatingTag(tag)}
                            activeOpacity={0.8}
                          >
                            <Text style={[styles.tagText, isSelected && styles.tagTextActive]}>
                              {tag}
                            </Text>
                          </TouchableOpacity>
                        );
                      }
                    )}
                  </View>

                  <TextInput
                    style={styles.ratingTextInput}
                    placeholder="Share your detailed feedback regarding the completed service..."
                    placeholderTextColor="#9CA3AF"
                    value={ratingReview}
                    onChangeText={setRatingReview}
                    multiline
                    numberOfLines={3}
                  />

                  {ratingError ? (
                    <View style={styles.ratingErrorBox}>
                      <Ionicons name="alert-circle" size={16} color={Palette.semantic.error} />
                      <Text style={styles.ratingErrorText}>{ratingError}</Text>
                    </View>
                  ) : null}

                  <View style={styles.reportModalActions}>
                    <TouchableOpacity
                      style={styles.reportCancelBtn}
                      onPress={() => {
                        Keyboard.dismiss();
                        setRatingError(null);
                        setRatingModalVisible(false);
                      }}
                      disabled={isSubmittingRating}
                    >
                      <Text style={styles.reportCancelBtnText}>Cancel</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.ratingSubmitBtn, isSubmittingRating && { opacity: 0.6 }]}
                      onPress={() => {
                        Keyboard.dismiss();
                        handleSubmitRating();
                      }}
                      disabled={isSubmittingRating}
                    >
                      {isSubmittingRating ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Text style={styles.ratingSubmitBtnText}>Submit Review</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </KeyboardAvoidingView>
          </TouchableOpacity>
        </Modal>

        {/* Delivery Uncertain Modal */}
        <Modal
          visible={uncertainModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setUncertainModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.centerModalOverlay}
            activeOpacity={1}
            onPress={() => setUncertainModalVisible(false)}
          >
            <View
              style={styles.uncertainModalCard}
              onStartShouldSetResponder={() => true}
            >
              <View style={styles.uncertainIconCircle}>
                <Ionicons name="help-circle" size={32} color="#F59E0B" />
              </View>
              <Text style={styles.uncertainModalTitle}>Delivery Status Uncertain</Text>
              <Text style={styles.uncertainModalSubtitle}>
                The connection dropped while sending this message. We could not verify whether the server received it. To prevent duplicates, verify your connection and history before retrying.
              </Text>

              {targetUncertainMsg && (
                <View style={styles.uncertainSnippetBox}>
                  <Text style={styles.uncertainSnippetText} numberOfLines={2}>
                    &quot;{targetUncertainMsg.text || targetUncertainMsg.content}&quot;
                  </Text>
                </View>
              )}

              <View style={styles.uncertainActions}>
                <TouchableOpacity
                  style={styles.uncertainRefreshBtn}
                  onPress={() => {
                    setUncertainModalVisible(false);
                    refetchHistory();
                    toast.info("Refreshed conversation history");
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="refresh" size={16} color={Palette.primary.darkGreen} />
                  <Text style={styles.uncertainRefreshBtnText}>Refresh History</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.uncertainRetryBtn}
                  onPress={() => {
                    const msg = targetUncertainMsg;
                    setUncertainModalVisible(false);
                    if (msg) {
                      handleRetryMessage(msg);
                    }
                  }}
                  activeOpacity={0.8}
                >
                  <Ionicons name="arrow-redo" size={16} color="#FFFFFF" />
                  <Text style={styles.uncertainRetryBtnText}>Retry Sending</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={styles.uncertainCancelBtn}
                onPress={() => setUncertainModalVisible(false)}
              >
                <Text style={styles.uncertainCancelBtnText}>Dismiss</Text>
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
                          name="information-circle-outline"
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
                                if (status === "failed") {
                                  return (
                                    <TouchableOpacity
                                      onPress={() => handleRetryMessage(item)}
                                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                      style={styles.retryBadgeRow}
                                    >
                                      <Ionicons name="alert-circle" size={13} color="#EF4444" />
                                      <Text style={styles.retryBadgeText}>Retry</Text>
                                    </TouchableOpacity>
                                  );
                                }
                                if (status === "unknown") {
                                  return (
                                    <TouchableOpacity
                                      onPress={() => handleShowUnknownStatusModal(item)}
                                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                      style={styles.unknownBadgeRow}
                                    >
                                      <Ionicons name="help-circle" size={13} color="#F59E0B" />
                                      <Text style={styles.unknownBadgeText}>Uncertain</Text>
                                    </TouchableOpacity>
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
              (!inputText.trim() && !selectedImageUri && !isUploadingMedia && !isSubmitting) &&
              styles.sendIconButtonDisabled,
            ]}
            onPress={handleSendMessage}
            disabled={(!inputText.trim() && !selectedImageUri) || isUploadingMedia || isSubmitting}
            activeOpacity={0.8}
          >
            {isUploadingMedia || isSubmitting ? (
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
    width: 200,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    paddingVertical: 8,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  centerModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  modalCenterKeyboardContainer: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
  },
  reportModalCard: {
    width: "100%",
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  reportModalHeader: {
    alignItems: "center",
    marginBottom: 16,
  },
  reportWarningBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  reportModalTitle: {
    fontSize: 18,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  reportModalSubtitle: {
    fontSize: 12,
    fontFamily: "P400",
    color: "#6B7280",
    textAlign: "center",
    paddingHorizontal: 12,
  },
  reportDisclosureBox: {
    flexDirection: "row",
    backgroundColor: "#FEF3C7",
    borderColor: "#FDE68A",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    gap: 10,
    alignItems: "flex-start",
    marginBottom: 16,
  },
  reportDisclosureText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "P500",
    color: "#92400E",
    lineHeight: 18,
  },
  reportSectionLabel: {
    fontSize: 12,
    fontFamily: "P600",
    color: Palette.neutrals.ink,
    marginBottom: 8,
  },
  reasonChipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  reasonChip: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  reasonChipActive: {
    backgroundColor: "#FEE2E2",
    borderColor: "#EF4444",
  },
  reasonChipText: {
    fontSize: 11,
    fontFamily: "P500",
    color: "#4B5563",
  },
  reasonChipTextActive: {
    color: "#B91C1C",
    fontFamily: "P600",
  },
  reportTextInput: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    fontFamily: "P400",
    color: Palette.neutrals.ink,
    textAlignVertical: "top",
    minHeight: 64,
    marginBottom: 16,
  },
  reportModalActions: {
    flexDirection: "row",
    gap: 12,
  },
  reportCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },
  reportCancelBtnText: {
    fontSize: 14,
    fontFamily: "P600",
    color: "#4B5563",
  },
  reportSubmitBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#EF4444",
    alignItems: "center",
  },
  reportSubmitBtnText: {
    fontSize: 14,
    fontFamily: "P600",
    color: "#FFFFFF",
  },
  ratingModalCard: {
    width: "100%",
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 10,
  },
  ratingModalHeader: {
    alignItems: "center",
    marginBottom: 16,
  },
  ratingIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FEF3C7",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  ratingModalTitle: {
    fontSize: 18,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  ratingModalSubtitle: {
    fontSize: 12,
    fontFamily: "P400",
    color: "#6B7280",
    textAlign: "center",
    paddingHorizontal: 8,
  },
  starRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginVertical: 10,
  },
  starTouch: {
    padding: 4,
  },
  starRatingLabel: {
    fontSize: 13,
    fontFamily: "P600",
    color: "#D97706",
    textAlign: "center",
    marginBottom: 14,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 8,
    marginBottom: 14,
  },
  tagBadge: {
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  tagBadgeActive: {
    backgroundColor: "#ECFDF5",
    borderColor: Palette.primary.darkGreen,
  },
  tagText: {
    fontSize: 11,
    fontFamily: "P500",
    color: "#4B5563",
  },
  tagTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: "P600",
  },
  ratingTextInput: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    fontFamily: "P400",
    color: Palette.neutrals.ink,
    textAlignVertical: "top",
    minHeight: 64,
    marginBottom: 16,
  },
  ratingSubmitBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: "center",
  },
  ratingSubmitBtnText: {
    fontSize: 14,
    fontFamily: "P600",
    color: "#FFFFFF",
  },
  ratingErrorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FCA5A5",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 12,
  },
  ratingErrorText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "P500",
    color: Palette.semantic.error,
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

  // Reliable Delivery Status Badges
  retryBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(239, 68, 68, 0.2)",
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  retryBadgeText: {
    fontSize: 10,
    fontFamily: "P600",
    color: "#EF4444",
  },
  unknownBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(245, 158, 11, 0.2)",
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  unknownBadgeText: {
    fontSize: 10,
    fontFamily: "P600",
    color: "#F59E0B",
  },

  // Delivery Uncertain Modal Styles
  uncertainModalCard: {
    width: "88%",
    maxWidth: 380,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    alignItems: "center",
  },
  uncertainIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SpacingScale.sm,
  },
  uncertainModalTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    textAlign: "center",
    marginBottom: SpacingScale.xs,
  },
  uncertainModalSubtitle: {
    ...Typography.bodyS,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: SpacingScale.md,
  },
  uncertainSnippetBox: {
    width: "100%",
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 8,
    padding: SpacingScale.sm,
    borderLeftWidth: 3,
    borderLeftColor: "#F59E0B",
    marginBottom: SpacingScale.base,
  },
  uncertainSnippetText: {
    ...Typography.bodyS,
    fontFamily: "P500",
    color: Palette.neutrals.charcoal,
    fontStyle: "italic",
  },
  uncertainActions: {
    flexDirection: "row",
    gap: SpacingScale.sm,
    width: "100%",
    marginBottom: SpacingScale.sm,
  },
  uncertainRefreshBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.neutrals.white,
  },
  uncertainRefreshBtnText: {
    ...Typography.bodyS,
    fontFamily: "P600",
    color: Palette.primary.darkGreen,
  },
  uncertainRetryBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
  },
  uncertainRetryBtnText: {
    ...Typography.bodyS,
    fontFamily: "P600",
    color: Palette.neutrals.white,
  },
  uncertainCancelBtn: {
    paddingVertical: 6,
  },
  uncertainCancelBtnText: {
    ...Typography.bodyS,
    fontFamily: "P500",
    color: Palette.neutrals.silver,
  },
});
