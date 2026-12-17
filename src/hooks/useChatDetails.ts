import { selectUser } from '@/features/auth/authSelectors';
import { useChatWebSocket } from '@/hooks/useChatWebSocket';
import {
  useCreateConversationMutation,
  useDeleteConversationMutation,
  useDeleteMessageMutation,
  useGetConversationDetailsQuery,
  useGetConversationMessagesQuery,
  useMarkConversationReadMutation,
  useSendMessageMutation,
} from '@/services/chatApi';
import { useSubmitReportMutation } from '@/services/reportApi';
import {
  useCheckReviewEligibilityQuery,
  useCreateReviewMutation,
} from '@/services/reviewApi';
import type { ChatMessage, ChatMessageReply } from '@/types/message';
import type { ReportPayload } from '@/types/report';
import type { CreateReviewPayload, ReviewTargetType } from '@/types/review';
import { uploadImageToCloudinary } from '@/utils/cloudinary';
import { useToast } from '@omnitoast/native';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking, type FlatList, type TextInput } from 'react-native';
import { useSelector } from 'react-redux';

const INITIAL_FALLBACK_MESSAGES: ChatMessage[] = [];

export function useChatDetails() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const currentUser = useSelector(selectUser);

  const params = useLocalSearchParams<{
    id?: string;
    conversationId?: string;
    recipientId?: string;
    userName?: string;
    recipientName?: string;
    name?: string;
    userAvatar?: string;
    avatar?: string;
    recipientPhone?: string;
    phone?: string;
    draftMessage?: string;
  }>();

  const [resolvedConvId, setResolvedConvId] = useState<string>(
    params.id || params.conversationId || ''
  );
  const conversationId = resolvedConvId || params.id || params.conversationId || params.recipientId || '';
  const recipientId = params.recipientId;
  const userName = params.userName || params.recipientName || params.name || 'Chat';
  const userAvatar = params.userAvatar || params.avatar || '';
  const userPhone = params.recipientPhone || params.phone || '';

  const [createConversationApi] = useCreateConversationMutation();

  useEffect(() => {
    if (recipientId && (!resolvedConvId || resolvedConvId === recipientId)) {
      createConversationApi({
        recipient_id: recipientId,
        context_type: 'direct',
      })
        .unwrap()
        .then((res) => {
          const newId = res?.data?.id || (res as any)?.id;
          if (newId) {
            setResolvedConvId(newId);
          }
        })
        .catch(() => {
          // If conversation lookup fails or in offline demo mode, use existing id
        });
    }
  }, [createConversationApi, recipientId, resolvedConvId]);

  // REST API Queries & Mutations
  const {
    data: historyData,
    isLoading: isHistoryLoading,
    refetch: refetchHistory,
  } = useGetConversationMessagesQuery(
    { conversationId },
    {
      skip: !conversationId || conversationId === 'cnv_demo',
      pollingInterval: 5000,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );

  const { data: conversationDetailsData } = useGetConversationDetailsQuery(
    conversationId,
    { skip: !conversationId || conversationId === 'cnv_demo' },
  );

  const [deleteConversationApi] = useDeleteConversationMutation();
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
      if (conversationId && conversationId !== 'cnv_demo') {
        markConversationReadApi({ conversationId, last_message_id: lastMsgId });
      }
    },
    [conversationId, markConversationReadApi, markRead],
  );

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState(params.draftMessage || '');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [previewImageUri, setPreviewImageUri] = useState<string | null>(null);
  const [isUploadingMedia, setIsUploadingMedia] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingToMessage, setReplyingToMessage] = useState<ChatMessage | null>(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>([]);
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [reportReason, setReportReason] = useState('Inappropriate messages / Harassment');
  const [reportDetails, setReportDetails] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [ratingModalVisible, setRatingModalVisible] = useState(false);
  const [serviceRating, setServiceRating] = useState(5);
  const [selectedRatingTags, setSelectedRatingTags] = useState<string[]>(['Punctual', 'Quality Work']);
  const [ratingReview, setRatingReview] = useState('');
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
      method: 'ws' | 'rest';
      timeoutId?: ReturnType<typeof setTimeout>;
    }[]
  >([]);
  const confirmedServerIdsRef = useRef<Set<string>>(new Set());
  const prevConnectedAtRef = useRef<number>(0);
  const prevIsConnectedRef = useRef<boolean>(isConnected);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<TextInput>(null);
  const flatListRef = useRef<FlatList>(null);

  const isSelectionMode = selectedMessageIds.length > 0;

  const handleRestError = useCallback((err: any) => {
    const status = err?.status || err?.originalStatus;
    const errMsg = err?.data?.message || err?.data?.error || err?.message;

    if (status === 401) {
      modal.error({
        title: 'Session Expired',
        message: 'Your session has expired. Please log in again to continue messaging.',
      });
    } else if (status === 403) {
      modal.error({
        title: 'Access Restricted',
        message: errMsg || 'You are not a participant in this conversation.',
      });
    } else if (status === 429) {
      toast.error('You are sending messages too quickly. Please wait a moment.');
    } else if (status >= 500) {
      toast.error(errMsg || 'Server error occurred. Please try again later.');
    } else {
      toast.error(errMsg || 'Failed to send message. Please check your connection.');
    }
  }, [modal, toast]);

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
    '';

  const reviewTargetType: ReviewTargetType = (() => {
    const roleLower = (counterpartRole || '').toLowerCase();
    if (roleLower === 'landlord') return 'landlord';
    if (roleLower === 'agent') return 'agent';
    return 'service_provider';
  })();

  const otherMsg = messages.find(
    (m) => !m.isSender && m.sender_id && m.sender_id !== 'current_user' && m.sender_id !== 'usr_demo'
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
    resolvedReviewTargetId === 'cnv_demo' ||
    resolvedReviewTargetId.startsWith('cnv_') ||
    conversationId === 'cnv_demo';

  const {
    data: reviewEligibilityRes,
    refetch: refetchReviewEligibility,
  } = useCheckReviewEligibilityQuery(
    {
      targetType: reviewTargetType,
      targetId: resolvedReviewTargetId || '',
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

  const lastReadMsgIndex = activeRecipientLastMsgId
    ? messages.findIndex((m) => m.id === activeRecipientLastMsgId)
    : -1;

  const isOtherUserTyping = Object.values(typingUsers).some(Boolean);
  const initialRecipientOnline =
    recipientParticipant?.profile?.is_online === true ||
    recipientParticipant?.is_online === true ||
    (conversationDetailsData?.data as any)?.recipient?.is_online === true;
  const isOtherUserOnline = recipientUserId
    ? userPresence[recipientUserId] !== undefined
      ? userPresence[recipientUserId] === 'online'
      : initialRecipientOnline
    : false;

  const getOutgoingStatus = useCallback((
    msg: ChatMessage,
    index?: number,
  ): 'sending' | 'sent' | 'delivered' | 'read' | 'failed' | 'unknown' => {
    if (msg.status === 'failed') return 'failed';
    if (msg.status === 'unknown') return 'unknown';

    if (msg.status === 'sending' || (msg.id && msg.id.startsWith('local_'))) {
      return 'sending';
    }

    if (msg.status === 'read') return 'read';

    if (
      lastReadMsgIndex !== -1 &&
      typeof index === 'number' &&
      index <= lastReadMsgIndex
    ) {
      return 'read';
    }

    if (activeRecipientLastMsgId && msg.id === activeRecipientLastMsgId) {
      return 'read';
    }

    if (activeRecipientReadAt && msg.created_at) {
      const msgTime = new Date(msg.created_at).getTime();
      const readTime = new Date(activeRecipientReadAt).getTime();
      if (!isNaN(msgTime) && !isNaN(readTime) && msgTime <= readTime) {
        return 'read';
      }
    }

    if (msg.status === 'delivered' || isOtherUserOnline || isOtherUserTyping) {
      return 'delivered';
    }

    return 'sent';
  }, [activeRecipientLastMsgId, activeRecipientReadAt, isOtherUserOnline, isOtherUserTyping, lastReadMsgIndex]);

  const handleInitiateReply = useCallback((message: ChatMessage) => {
    setReplyingToMessage(message);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 80);
  }, []);

  const handleCancelReply = useCallback(() => {
    setReplyingToMessage(null);
  }, []);

  // Reconnection synchronization -> Refresh history
  useEffect(() => {
    if (lastConnectedAt > 0 && lastConnectedAt !== prevConnectedAtRef.current) {
      prevConnectedAtRef.current = lastConnectedAt;
      if (conversationId && conversationId !== 'cnv_demo') {
        refetchHistory();
      }
    }
  }, [lastConnectedAt, conversationId, refetchHistory]);

  // WebSocket disconnects during or after send attempt -> Transition to unknown
  useEffect(() => {
    if (prevIsConnectedRef.current && !isConnected) {
      setMessages((prev) =>
        prev.map((m) => {
          if (m.isSender && m.status === 'sending') {
            return { ...m, status: 'unknown' };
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
    } else if (rawMsgData && typeof rawMsgData === 'object') {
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
        let formattedTime = '';
        try {
          formattedTime = new Date(msg.created_at).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          });
        } catch {
          formattedTime = '';
        }
        return {
          ...msg,
          text: msg.is_deleted ? 'This message was deleted' : msg.content,
          timestamp: formattedTime,
          isSender,
          status: isSender ? 'sent' : undefined,
        };
      });

      serverFormatted.sort(
        (a, b) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
      );

      serverFormatted.forEach((m) => confirmedServerIdsRef.current.add(m.id));

      setMessages((prev) => {
        const localMessages = prev.filter(
          (m) =>
            m.isSender &&
            (m.status === 'sending' ||
              m.status === 'failed' ||
              m.status === 'unknown' ||
              (m.id && m.id.startsWith('local_'))),
        );

        const remainingLocals: ChatMessage[] = [];

        for (const localMsg of localMessages) {
          const localTime = new Date(localMsg.created_at).getTime();
          const match = serverFormatted.find((sm) => {
            if (sm.sender_id !== currentUser?.id) return false;
            if (sm.content !== localMsg.content) return false;
            if (sm.message_type !== localMsg.message_type) return false;
            const smTime = new Date(sm.created_at).getTime();
            return Math.abs(smTime - localTime) < 60000;
          });

          if (match) {
            pendingMessagesRef.current = pendingMessagesRef.current.filter(
              (p) =>
                p.clientId !== localMsg.id && p.clientId !== localMsg.client_id,
            );
          } else {
            const updatedStatus =
              localMsg.status === 'unknown' || localMsg.status === 'sending'
                ? 'failed'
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

      if (serverFormatted.length > 0) {
        const lastMsg = serverFormatted[serverFormatted.length - 1];
        handleMarkRead(lastMsg.id);
      }
    } else if (conversationId === 'cnv_demo') {
      setMessages(INITIAL_FALLBACK_MESSAGES);
    }
  }, [historyData, currentUser?.id, conversationId, handleMarkRead]);

  // Handle incoming real-time message
  useEffect(() => {
    if (latestMessage && latestMessage.conversation_id === conversationId) {
      const isSender = latestMessage.sender_id === currentUser?.id;
      let formattedTime = '';
      try {
        formattedTime = new Date(latestMessage.created_at).toLocaleTimeString(
          [],
          {
            hour: '2-digit',
            minute: '2-digit',
          },
        );
      } catch {
        formattedTime = '';
      }

      const newMsgFormatted: ChatMessage = {
        ...latestMessage,
        text: latestMessage.is_deleted
          ? 'This message was deleted'
          : latestMessage.content,
        timestamp: formattedTime,
        isSender,
        status: isSender ? 'sent' : undefined,
      };

      setMessages((prev) => {
        if (prev.some((m) => m.id === newMsgFormatted.id)) {
          return prev;
        }

        if (isSender) {
          const latestTime = new Date(newMsgFormatted.created_at).getTime();
          const pendingIdx = prev.findIndex((m) => {
            if (!m.isSender) return false;
            if (
              m.status !== 'sending' &&
              m.status !== 'unknown' &&
              !m.id.startsWith('local_')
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

        confirmedServerIdsRef.current.add(newMsgFormatted.id);
        return [...prev, newMsgFormatted];
      });

      handleMarkRead(latestMessage.id);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [latestMessage, conversationId, currentUser?.id, handleMarkRead]);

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
            ? { ...msg, is_deleted: true, text: 'This message was deleted' }
            : msg,
        ),
      );
    }
  }, [deletedMessageId]);

  const handleInputChange = useCallback((text: string) => {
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
  }, [conversationId, sendTyping]);

  const handlePickImage = useCallback(async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        toast.error('Permission to access photo gallery is required!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
        base64: false,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      setSelectedImageUri(result.assets[0].uri);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to select image');
    }
  }, [toast]);

  const handleRemoveSelectedImage = useCallback(() => {
    setSelectedImageUri(null);
  }, []);

  const sendViaRest = useCallback(async (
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
        ...(replyData?.id ? { reply_to_id: replyData.id } : {}),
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
                reply_to_id: serverMsg.reply_to_id ?? m.reply_to_id,
                reply_to: serverMsg.reply_to ?? m.reply_to,
                status: 'sent',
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
            return { ...m, status: 'failed' };
          }
          return m;
        }),
      );
    }
  }, [conversationId, handleRestError, sendMessageRest]);

  const handleRetryMessage = useCallback(async (msg: ChatMessage) => {
    if (msg.status !== 'failed' && msg.status !== 'unknown') return;

    setMessages((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, status: 'sending' } : m)),
    );

    const messageType =
      (msg.message_type as 'text' | 'image' | 'document') || 'text';
    const mediaUrls = msg.media_urls || [];
    const content = msg.content || msg.text || '';

    if (isConnected && conversationId !== 'cnv_demo') {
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
              if (m.id === msg.id && m.status === 'sending') {
                return { ...m, status: 'unknown' };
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
          method: 'ws',
          timeoutId,
        });
      } else {
        await sendViaRest(msg.id, content, messageType, mediaUrls, msg.reply_to);
      }
    } else if (conversationId !== 'cnv_demo') {
      await sendViaRest(msg.id, content, messageType, mediaUrls, msg.reply_to);
    } else {
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, status: 'sent' } : m)),
      );
    }
  }, [conversationId, isConnected, sendViaRest, sendWebSocketMessage]);

  const handleSendMessage = useCallback(async () => {
    if (isSubmittingRef.current) return;

    const textContent = inputText.trim();
    const imageToUpload = selectedImageUri;

    if (!textContent && !imageToUpload) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    setInputText('');
    setSelectedImageUri(null);

    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    sendTyping(conversationId, false);

    const replyData: ChatMessageReply | undefined = replyingToMessage
      ? {
          id: replyingToMessage.id,
          sender_id: replyingToMessage.sender_id,
          sender_name: replyingToMessage.isSender
            ? 'You'
            : replyingToMessage.sender?.full_name || userName,
          content: replyingToMessage.text || replyingToMessage.content,
          message_type: replyingToMessage.message_type,
          media_url: replyingToMessage.media_urls?.[0],
        }
      : undefined;

    setReplyingToMessage(null);

    try {
      let mediaUrls: string[] = [];
      let messageType: 'text' | 'image' | 'document' = 'text';
      let contentToSend = textContent;

      if (imageToUpload) {
        setIsUploadingMedia(true);
        const uploadRes = await uploadImageToCloudinary(imageToUpload);
        const secureUrl = uploadRes.secure_url;

        if (!secureUrl) {
          throw new Error('Cloudinary did not return a secure URL');
        }

        mediaUrls = [secureUrl];
        messageType = 'image';
        contentToSend = textContent || 'Photo';
      }

      if (conversationId === 'cnv_demo') {
        const demoMsg: ChatMessage = {
          id: `local_${Date.now()}`,
          conversation_id: conversationId,
          sender_id: currentUser?.id || 'current_user',
          message_type: messageType,
          content: contentToSend,
          text: contentToSend,
          media_urls: mediaUrls,
          reply_to: replyData,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
          created_at: new Date().toISOString(),
          isSender: true,
          status: 'sent',
        };
        setMessages((prev) => [...prev, demoMsg]);
        return;
      }

      const localClientId = `local_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      const optimisticMsg: ChatMessage = {
        id: localClientId,
        client_id: localClientId,
        conversation_id: conversationId,
        sender_id: currentUser?.id || 'current_user',
        message_type: messageType,
        content: contentToSend,
        text: contentToSend,
        media_urls: mediaUrls,
        reply_to: replyData,
        timestamp: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        }),
        created_at: new Date().toISOString(),
        isSender: true,
        status: 'sending',
      };

      setMessages((prev) => [...prev, optimisticMsg]);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);

      if (isConnected) {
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
                  m.status === 'sending'
                ) {
                  return { ...m, status: 'unknown' };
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
            method: 'ws',
            timeoutId,
          });
        } else {
          await sendViaRest(
            localClientId,
            contentToSend,
            messageType,
            mediaUrls,
            replyData,
          );
        }
      } else {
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
        title: 'Error',
        message: err?.message || 'Failed to send message.',
      });
    } finally {
      setIsUploadingMedia(false);
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }, [
    conversationId,
    currentUser?.id,
    inputText,
    isConnected,
    modal,
    replyingToMessage,
    selectedImageUri,
    sendTyping,
    sendViaRest,
    sendWebSocketMessage,
    userName,
  ]);

  const handleLongPressMessage = useCallback((id: string) => {
    setSelectedMessageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const handlePressMessage = useCallback((id: string) => {
    if (selectedMessageIds.length > 0) {
      handleLongPressMessage(id);
    }
  }, [handleLongPressMessage, selectedMessageIds.length]);

  const handleClearSelection = useCallback(() => {
    setSelectedMessageIds([]);
  }, []);

  const handleDeleteSelected = useCallback(async () => {
    const count = selectedMessageIds.length;
    try {
      for (const msgId of selectedMessageIds) {
        if (conversationId !== 'cnv_demo') {
          await deleteMessageApi({ conversationId, messageId: msgId }).unwrap();
        }
      }
      setMessages((prev) =>
        prev.map((m) =>
          selectedMessageIds.includes(m.id)
            ? { ...m, is_deleted: true, text: 'This message was deleted' }
            : m,
        ),
      );
      toast.info(`${count} message(s) deleted`);
    } catch (err: any) {
      modal.error({
        title: 'Error',
        message: err?.data?.message || 'Failed to delete message',
      });
    } finally {
      setSelectedMessageIds([]);
    }
  }, [conversationId, deleteMessageApi, modal, selectedMessageIds, toast]);

  const handleStarSelected = useCallback(() => {
    toast.success(`${selectedMessageIds.length} message(s) starred`);
    setSelectedMessageIds([]);
  }, [selectedMessageIds.length, toast]);

  const handleReplySelected = useCallback(() => {
    if (selectedMessageIds.length === 0) return;
    const targetMsg = messages.find((m) => m.id === selectedMessageIds[0]);
    if (targetMsg) {
      handleInitiateReply(targetMsg);
    }
    setSelectedMessageIds([]);
  }, [handleInitiateReply, messages, selectedMessageIds]);

  const handleViewProfile = useCallback(() => {
    const targetId = recipientUserId || conversationId;
    const queryParams = `name=${encodeURIComponent(userName)}&avatar=${encodeURIComponent(userAvatar || '')}`;
    const normalizedRole = (counterpartRole || '').toLowerCase();

    if (normalizedRole === 'landlord') {
      router.push(`/(app)/directory/landlord/${targetId}?${queryParams}` as any);
    } else if (normalizedRole === 'agent') {
      router.push(`/(app)/directory/agent/${targetId}?${queryParams}` as any);
    } else {
      router.push(`/(app)/directory/service-provider/${targetId}?${queryParams}` as any);
    }
  }, [conversationId, counterpartRole, recipientUserId, router, userAvatar, userName]);

  const handleMenuOption = useCallback((option: string) => {
    setMenuVisible(false);
    if (option === 'Report Chat') {
      setReportModalVisible(true);
    } else if (option === 'Rate Service Provider' || option === 'Rate Experience') {
      if (isRatingSubmitted) {
        toast.info(`You have already reviewed ${userName} for this encounter.`);
        return;
      }
      if (isDemoOrUnresolvedReviewTarget) {
        toast.info('Review is unavailable: encounter counterpart details could not be resolved.');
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
      option === 'View Provider Profile' ||
      option === 'View Agent Profile' ||
      option === 'View Landlord Profile' ||
      option === 'View Profile'
    ) {
      handleViewProfile();
    } else if (option === 'Delete Chat' || option === 'Clear Chat') {
      modal.info({
        title: 'Delete Chat',
        message: `Are you sure you want to delete this conversation with ${userName}?`,
        confirmLabel: 'Delete Chat',
        cancelLabel: 'Cancel',
        onConfirm: async () => {
          if (conversationId && conversationId !== 'cnv_demo') {
            try {
              await deleteConversationApi(conversationId).unwrap();
            } catch (err: any) {
              const errMsg =
                err?.data?.error ||
                err?.data?.message ||
                err?.message ||
                'Failed to delete conversation. Please try again.';
              toast.error(errMsg);
              return;
            }
          }
          setMessages([]);
          toast.success('Chat deleted');
          router.back();
        },
      });
    } else {
      toast.info(`${option} completed`);
    }
  }, [
    canReviewCounterpart,
    conversationId,
    deleteConversationApi,
    handleViewProfile,
    isDemoOrUnresolvedReviewTarget,
    isRatingSubmitted,
    messages,
    modal,
    reviewEligibilityMessage,
    router,
    toast,
    userName,
  ]);

  const handleSubmitReport = useCallback(async () => {
    if (isSubmittingReport) return;

    const targetId =
      recipientUserId ||
      (conversationDetailsData?.data as any)?.recipient?.user_id ||
      (conversationDetailsData?.data as any)?.recipient_id ||
      (conversationId !== 'cnv_demo' ? conversationId : '');

    if (!targetId || targetId === 'cnv_demo' || conversationId === 'cnv_demo') {
      setReportModalVisible(false);
      setReportDetails('');
      modal.success({
        title: 'Report Submitted',
        message:
          'The last 3 messages and sender details have been securely submitted to TapRent Trust & Safety. Our team will review within 24 hours.',
      });
      return;
    }

    const REASON_CATEGORY_MAP: Record<string, string> = {
      'Inappropriate messages / Harassment': 'harassment',
      'Fraud / Scam attempt': 'fraudulent_account',
      'Offline payment request': 'fee_extortion_scam',
      'Impersonation': 'fraudulent_account',
      'Other': 'other_policy_violation',
    };

    const reasonCategory =
      REASON_CATEGORY_MAP[reportReason] || 'other_policy_violation';

    const recentSnippets = messages
      .slice(-3)
      .map((m) => `${m.isSender ? 'You' : userName}: ${m.text || m.content || '[Media]'}`)
      .join('\n');

    const description = reportDetails.trim()
      ? `${reportDetails.trim()}\n\nRecent context:\n${recentSnippets}`
      : `Reported conversation with ${userName}.\n\nRecent context:\n${recentSnippets}`;

    const payload: ReportPayload = {
      target_type: 'user',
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
      setReportDetails('');
      modal.success({
        title: 'Report Submitted',
        message:
          'The conversation and sender details have been securely submitted to TapRent Trust & Safety. Our team will review within 24 hours.',
      });
    } catch (err: any) {
      const errMsg =
        err?.data?.message ||
        err?.data?.error ||
        err?.message ||
        'Failed to submit report. Please try again.';
      modal.error({
        title: 'Report Failed',
        message: errMsg,
      });
    } finally {
      setIsSubmittingReport(false);
    }
  }, [
    conversationDetailsData?.data,
    conversationId,
    isSubmittingReport,
    messages,
    modal,
    recipientUserId,
    reportDetails,
    reportReason,
    submitReportMutation,
    userName,
  ]);

  const toggleRatingTag = useCallback((tag: string) => {
    setSelectedRatingTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }, []);

  const handleSubmitRating = useCallback(async () => {
    if (isSubmittingRating) return;
    setRatingError(null);

    if (isRatingSubmitted) {
      toast.info(`You have already reviewed ${userName} for this encounter.`);
      setRatingModalVisible(false);
      return;
    }

    if (isDemoOrUnresolvedReviewTarget || !resolvedReviewTargetId) {
      const err = 'Cannot submit review: counterpart details could not be resolved.';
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
        ? selectedRatingTags.join(', ')
        : `${serviceRating}.0 Star Service Review`;

    const reviewContent =
      ratingReview.trim() ||
      `Rated ${serviceRating} star${serviceRating > 1 ? 's' : ''} for service encounter with ${userName}.`;

    const payload: CreateReviewPayload = {
      target_type: reviewTargetType,
      target_id: resolvedReviewTargetId,
      rating: serviceRating,
      headline,
      review: reviewContent,
    };

    setIsSubmittingRating(true);
    try {
      const res = await createReviewMutation(payload).unwrap();
      if ((res as any)?.error || (res as any)?.success === false) {
        throw new Error((res as any)?.message || (res as any)?.error || 'Failed to submit review.');
      }

      setHasSubmittedRating(true);
      setRatingModalVisible(false);
      setRatingReview('');
      setRatingError(null);
      refetchReviewEligibility();
      modal.success({
        title: 'Review Submitted',
        message: `Thank you for rating ${userName}. Your feedback evaluates this specific encounter and helps keep TapRent trusted.`,
      });
    } catch (err: any) {
      const rawError =
        err?.data?.error ||
        err?.data?.message ||
        err?.error ||
        err?.message ||
        '';

      let friendlyError = rawError;
      if (rawError.toLowerCase().includes('verified interaction')) {
        friendlyError = `A review can only be submitted after a verified completed service encounter with ${userName}.`;
      } else if (!friendlyError) {
        friendlyError = 'Failed to submit review. Please try again.';
      }

      setRatingError(friendlyError);
      toast.error(friendlyError);
    } finally {
      setIsSubmittingRating(false);
    }
  }, [
    canReviewCounterpart,
    createReviewMutation,
    isDemoOrUnresolvedReviewTarget,
    isRatingSubmitted,
    isSubmittingRating,
    modal,
    ratingReview,
    refetchReviewEligibility,
    resolvedReviewTargetId,
    reviewEligibilityMessage,
    reviewTargetType,
    selectedRatingTags,
    serviceRating,
    toast,
    userName,
  ]);

  const handleImagePress = useCallback((url: string) => {
    setPreviewImageUri(url);
  }, []);

  const handleCloseImagePreview = useCallback(() => {
    setPreviewImageUri(null);
  }, []);

  const handleCallPress = useCallback(() => {
    const rawPhone =
      userPhone ||
      (conversationDetailsData?.data?.recipient as any)?.phone_number ||
      (conversationDetailsData?.data?.recipient as any)?.phone;
    if (rawPhone) {
      const cleanPhone = rawPhone.replace(/[^\d+]/g, '');
      Linking.openURL(`tel:${cleanPhone}`).catch(() => {
        toast.error('Unable to open phone dialer on this device.');
      });
    } else {
      toast.info(`Phone number for ${userName} is not available.`);
    }
  }, [conversationDetailsData, toast, userName, userPhone]);

  const handleGoBack = useCallback(() => {
    if (isSelectionMode) {
      handleClearSelection();
    } else {
      router.back();
    }
  }, [handleClearSelection, isSelectionMode, router]);

  return {
    conversationId,
    userName,
    userAvatar,
    userPhone,
    messages,
    inputText,
    selectedImageUri,
    previewImageUri,
    isUploadingMedia,
    isSubmitting,
    replyingToMessage,
    menuVisible,
    selectedMessageIds,
    isSelectionMode,
    reportModalVisible,
    reportReason,
    reportDetails,
    isSubmittingReport,
    ratingModalVisible,
    serviceRating,
    selectedRatingTags,
    ratingReview,
    ratingError,
    isSubmittingRating,
    uncertainModalVisible,
    targetUncertainMsg,
    isOtherUserTyping,
    isOtherUserOnline,
    canReviewCounterpart,
    inputRef,
    flatListRef,

    // Setters & Actions
    setInputText,
    setSelectedImageUri,
    setMenuVisible,
    setReportModalVisible,
    setRatingModalVisible,
    setUncertainModalVisible,
    setServiceRating,
    setReportReason,
    setReportDetails,
    setRatingReview,
    handleInputChange,
    handlePickImage,
    handleRemoveSelectedImage,
    handleSendMessage,
    handleRetryMessage,
    handleInitiateReply,
    handleCancelReply,
    handleLongPressMessage,
    handlePressMessage,
    handleClearSelection,
    handleDeleteSelected,
    handleStarSelected,
    handleReplySelected,
    handleViewProfile,
    handleMenuOption,
    handleSubmitReport,
    toggleRatingTag,
    handleSubmitRating,
    handleImagePress,
    handleCloseImagePreview,
    handleCallPress,
    handleGoBack,
    getOutgoingStatus,
  };
}

