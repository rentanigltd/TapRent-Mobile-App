import { selectToken, selectUser } from "@/features/auth/authSelectors";
import {
  ChatMessage,
  ChatMessageReply,
  UserPresenceData,
  UserReadData,
  UserTypingData,
  WSEventType,
  WSOutboundFrame,
} from "@/types/message";
import { useToast } from "@omnitoast/native";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";

export interface ChatWebSocketState {
  isConnected: boolean;
  activeConversationId: string | null;
  typingUsers: Record<string, boolean>; // userId -> isTyping
  readReceipts: Record<string, { lastMessageId: string; readAt: string }>;
  userPresence: Record<string, string>; // userId -> status
  lastEvent: WSOutboundFrame | null;
}

const getWsUrl = (token: string): string => {
  if (process.env.EXPO_PUBLIC_WS_URL) {
    const raw = process.env.EXPO_PUBLIC_WS_URL.replace(/\/+$/, "");
    return `${raw}?token=${encodeURIComponent(token)}`;
  }

  const rawBaseUrl =
    process.env.EXPO_PUBLIC_BASE_URL || "http://localhost:8080/api/v1";
  const cleanBaseUrl = rawBaseUrl.replace(/\/+$/, "");
  const wsScheme = cleanBaseUrl.startsWith("https") ? "wss" : "ws";
  const hostPath = cleanBaseUrl.replace(/^https?:\/\//, "");

  return `${wsScheme}://${hostPath}/ws/chat?token=${encodeURIComponent(token)}`;
};

export const useChatWebSocket = (targetConversationId?: string) => {
  const token = useSelector(selectToken);
  const currentUser = useSelector(selectUser);
  const { modal } = useToast();

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const reconnectAttemptsRef = useRef<number>(0);
  const activeConversationIdRef = useRef<string | null>(
    targetConversationId || null,
  );
  const scheduleReconnectRef = useRef<() => void>(() => {});
  const connectRef = useRef<() => void>(() => {});

  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [lastConnectedAt, setLastConnectedAt] = useState<number>(0);
  const [typingUsers, setTypingUsers] = useState<Record<string, boolean>>({});
  const [readReceipts, setReadReceipts] = useState<
    Record<string, { lastMessageId: string; readAt: string }>
  >({});
  const [userPresence, setUserPresence] = useState<Record<string, string>>({});
  const [lastEvent, setLastEvent] = useState<WSOutboundFrame | null>(null);
  const [latestMessage, setLatestMessage] = useState<ChatMessage | null>(null);
  const [editedMessage, setEditedMessage] = useState<ChatMessage | null>(null);
  const [deletedMessageId, setDeletedMessageId] = useState<string | null>(null);

  const sendRaw = useCallback((payload: Record<string, any>): boolean => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }, []);

  const subscribe = useCallback(
    (conversationId: string) => {
      activeConversationIdRef.current = conversationId;
      sendRaw({
        action: "subscribe",
        conversation_id: conversationId,
      });
    },
    [sendRaw],
  );

  const unsubscribe = useCallback(
    (conversationId: string) => {
      if (activeConversationIdRef.current === conversationId) {
        activeConversationIdRef.current = null;
      }
      sendRaw({
        action: "unsubscribe",
        conversation_id: conversationId,
      });
    },
    [sendRaw],
  );

  // Keep targetConversationId in sync
  useEffect(() => {
    activeConversationIdRef.current = targetConversationId || null;
    if (isConnected && targetConversationId) {
      subscribe(targetConversationId);
    }
  }, [targetConversationId, isConnected, subscribe]);

  const sendMessage = useCallback(
    (
      conversationId: string,
      content: string,
      messageType: "text" | "image" | "document" = "text",
      mediaUrls: string[] = [],
      replyTo?: ChatMessageReply | null,
    ): boolean => {
      return sendRaw({
        action: "send_message",
        conversation_id: conversationId,
        message_type: messageType,
        content,
        media_urls: mediaUrls,
        ...(replyTo?.id ? { reply_to_id: replyTo.id } : {}),
      });
    },
    [sendRaw],
  );

  const sendTyping = useCallback(
    (conversationId: string, isTyping: boolean) => {
      sendRaw({
        action: isTyping ? "typing_start" : "typing_stop",
        conversation_id: conversationId,
      });
    },
    [sendRaw],
  );

  const markRead = useCallback(
    (conversationId: string, lastMessageId: string) => {
      sendRaw({
        action: "mark_read",
        conversation_id: conversationId,
        last_message_id: lastMessageId,
      });
    },
    [sendRaw],
  );

  const scheduleReconnect = useCallback(() => {
    if (!token) return;

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }

    const attempts = reconnectAttemptsRef.current;
    const initialInterval = 1000;
    const maxInterval = 30000;
    const jitter = Math.random() * 500;

    const delay = Math.min(
      initialInterval * Math.pow(2, attempts) + jitter,
      maxInterval,
    );
    reconnectAttemptsRef.current += 1;

    reconnectTimeoutRef.current = setTimeout(() => {
      connectRef.current();
    }, delay);
  }, [token]);

  useEffect(() => {
    scheduleReconnectRef.current = scheduleReconnect;
  }, [scheduleReconnect]);

  const connect = useCallback(() => {
    if (!token) return;

    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    const url = getWsUrl(token);
    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
        setLastConnectedAt(Date.now());
        reconnectAttemptsRef.current = 0;

        // Auto resubscribe to active room if set
        if (activeConversationIdRef.current) {
          subscribe(activeConversationIdRef.current);
        }
      };

      ws.onmessage = (event: MessageEvent) => {
        try {
          const raw = JSON.parse(event.data) as WSOutboundFrame;
          setLastEvent(raw);

          const eventName: WSEventType | undefined = raw.event || raw.type;
          const payloadData = raw.data || raw.payload || {};

          switch (eventName) {
            case "message:new": {
              const msg = payloadData as ChatMessage;
              setLatestMessage(msg);
              const senderId = (msg as any)?.sender_id;
              if (senderId && senderId !== currentUser?.id) {
                setUserPresence((prev) => ({ ...prev, [senderId]: "online" }));
              }
              break;
            }

            case "message:edited": {
              const msg = payloadData as ChatMessage;
              setEditedMessage(msg);
              break;
            }

            case "message:deleted": {
              const msgId = payloadData.message_id || payloadData.id;
              if (msgId) {
                setDeletedMessageId(msgId);
              }
              break;
            }

            case "user:typing": {
              const typingData = payloadData as UserTypingData;
              if (typingData.user_id !== currentUser?.id) {
                setTypingUsers((prev) => ({
                  ...prev,
                  [typingData.user_id]: typingData.is_typing,
                }));
                if (typingData.user_id) {
                  setUserPresence((prev) => ({
                    ...prev,
                    [typingData.user_id]: "online",
                  }));
                }
              }
              break;
            }

            case "user:read": {
              const readData = payloadData as UserReadData;
              setReadReceipts((prev) => ({
                ...prev,
                [readData.user_id]: {
                  lastMessageId: readData.last_message_id,
                  readAt: readData.read_at,
                },
              }));
              if (readData.user_id && readData.user_id !== currentUser?.id) {
                setUserPresence((prev) => ({
                  ...prev,
                  [readData.user_id]: "online",
                }));
              }
              break;
            }

            case "user:presence": {
              const presenceData = payloadData as UserPresenceData;
              if (presenceData.user_id) {
                const resolvedStatus =
                  typeof presenceData.is_online === "boolean"
                    ? presenceData.is_online
                      ? "online"
                      : "offline"
                    : presenceData.status === "online"
                      ? "online"
                      : "offline";
                setUserPresence((prev) => ({
                  ...prev,
                  [presenceData.user_id]: resolvedStatus,
                }));
              }
              break;
            }

            case "error": {
              const errorMsg =
                payloadData.message || "WebSocket operation failed";
              modal.error({
                message: errorMsg,
              });
              break;
            }

            default:
              break;
          }
        } catch (err) {
          console.warn("[WebSocket Parsing Error]:", err);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        if (wsRef.current === ws) {
          scheduleReconnect();
        }
      };

      ws.onerror = (error) => {
        console.warn("[WebSocket Error]:", error);
        ws.close();
      };
    } catch (err) {
      console.warn("[WebSocket Connection Exception]:", err);
      scheduleReconnect();
    }
  }, [token, currentUser, subscribe, modal, scheduleReconnect]);

  useEffect(() => {
    connectRef.current = connect;
  }, [connect]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        const closing = wsRef.current;
        wsRef.current = null;
        closing.close();
      }
    };
  }, [connect]);

  return {
    isConnected,
    lastConnectedAt,
    subscribe,
    unsubscribe,
    sendMessage,
    sendTyping,
    markRead,
    typingUsers,
    readReceipts,
    userPresence,
    lastEvent,
    latestMessage,
    editedMessage,
    deletedMessageId,
  };
};
