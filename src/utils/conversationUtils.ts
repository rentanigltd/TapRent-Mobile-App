import { Conversation, ConversationListItem } from '@/types/message';

export interface CurrentUserIdentity {
  id?: string;
  user_id?: string;
  email?: string;
  name?: string;
  full_name?: string;
}

export interface CounterpartResolutionResult {
  name: string;
  avatar?: string;
  role?: string;
  id?: string;
  isContextFallback: boolean;
}

export const capitalizeWords = (str?: string): string => {
  if (!str) return '';
  return str
    .trim()
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

export const formatInboxTimestamp = (isoString?: string | null): string => {
  if (!isoString) return '';
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return '';

    const now = new Date();
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    if (isToday) {
      return date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
    }

    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday =
      date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear();

    if (isYesterday) {
      return 'Yesterday';
    }

    const isCurrentYear = date.getFullYear() === now.getFullYear();
    if (isCurrentYear) {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }

    return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return '';
  }
};

/**
 * Deterministically resolves the conversation counterpart.
 * Safeguard:
 * 1. Checks verified user IDs first.
 * 2. Uses verified email as secondary check.
 * 3. Does NOT rely on matching names for identity.
 * 4. If current-user identity is unavailable, falls back directly to context-based title.
 */
export const resolveCounterpart = (
  conversation: Conversation,
  currentUser?: CurrentUserIdentity | null
): CounterpartResolutionResult => {
  const currentUserId = (currentUser?.id || currentUser?.user_id)?.trim();
  const currentUserEmail = currentUser?.email?.toLowerCase().trim();

  // If current-user identity is completely unavailable, DO NOT guess or pick a participant.
  const hasVerifiedIdentity = Boolean(currentUserId || currentUserEmail);

  if (hasVerifiedIdentity) {
    const isSelfParticipant = (participantUserId?: string, participantEmail?: string): boolean => {
      if (currentUserId && participantUserId && participantUserId.trim() === currentUserId) {
        return true;
      }
      if (currentUserEmail && participantEmail && participantEmail.toLowerCase().trim() === currentUserEmail) {
        return true;
      }
      return false;
    };

    // Tier 1: Look in conversation.participants array
    if (Array.isArray(conversation.participants) && conversation.participants.length > 0) {
      const otherParticipant = conversation.participants.find((p) => {
        const pUserId = (p.user_id || p.profile?.user_id)?.trim();
        const pEmail = p.profile?.email?.toLowerCase().trim();

        // Must have an identifier to be verified as a non-self counterpart
        if (!pUserId && !pEmail) return false;

        return !isSelfParticipant(pUserId, pEmail);
      });

      if (otherParticipant) {
        const name =
          otherParticipant.profile?.full_name ||
          otherParticipant.profile?.name ||
          otherParticipant.full_name ||
          otherParticipant.name;
        const avatar =
          otherParticipant.profile?.avatar_url ||
          otherParticipant.profile?.avatar ||
          otherParticipant.avatar_url ||
          otherParticipant.avatar;
        const role = otherParticipant.profile?.role;
        const id = (otherParticipant.user_id || otherParticipant.profile?.user_id)?.trim();

        if (name && name.trim()) {
          return {
            name: capitalizeWords(name),
            avatar,
            role,
            id,
            isContextFallback: false,
          };
        }
      }
    }

    // Tier 2: Check conversation.recipient
    if (conversation.recipient) {
      const rUserId = conversation.recipient.user_id?.trim();
      const rEmail = conversation.recipient.email?.toLowerCase().trim();

      if (!isSelfParticipant(rUserId, rEmail)) {
        const name = conversation.recipient.full_name || conversation.recipient.name;
        if (name && name.trim()) {
          return {
            name: capitalizeWords(name),
            avatar: conversation.recipient.avatar_url || conversation.recipient.avatar,
            role: conversation.recipient.role,
            id: rUserId,
            isContextFallback: false,
          };
        }
      }
    }
  }

  // Tier 3: Context-Based Fallback (Identity uncertain or no counterpart found)
  if (conversation.context_type === 'service_request') {
    const match = conversation.last_message_preview?.match(/^\[(.*?)\]/);
    if (match && match[1]) {
      return {
        name: `${match[1].trim()} Service Ticket`,
        isContextFallback: true,
      };
    }
    const shortId = conversation.context_id ? conversation.context_id.slice(-6) : '';
    return {
      name: `Service Ticket ${shortId ? `#${shortId}` : ''}`.trim(),
      isContextFallback: true,
    };
  }

  if (conversation.context_type === 'property') {
    return {
      name: 'Property Inquiry',
      isContextFallback: true,
    };
  }

  if (conversation.context_type === 'hire_agent') {
    return {
      name: 'Agent Inquiry',
      isContextFallback: true,
    };
  }

  return {
    name: 'Conversation',
    isContextFallback: true,
  };
};

export const getConversationContextBadge = (
  contextType?: string
): { label: string; icon: any; color: string; bgColor: string } | null => {
  if (!contextType) return null;

  switch (contextType) {
    case 'service_request':
      return {
        label: 'Service Ticket',
        icon: 'construct-outline',
        color: '#0D9488',
        bgColor: '#CCFBF1',
      };
    case 'property':
      return {
        label: 'Property',
        icon: 'home-outline',
        color: '#15803D',
        bgColor: '#DCFCE7',
      };
    case 'hire_agent':
      return {
        label: 'Agent',
        icon: 'briefcase-outline',
        color: '#B45309',
        bgColor: '#FEF3C7',
      };
    case 'tenancy':
      return {
        label: 'Tenancy',
        icon: 'document-text-outline',
        color: '#1D4ED8',
        bgColor: '#DBEAFE',
      };
    default:
      return null;
  }
};

export const mapConversationToListItem = (
  conversation: Conversation,
  currentUser?: CurrentUserIdentity | null
): ConversationListItem => {
  const { name, avatar, role, id: counterpartId, isContextFallback } = resolveCounterpart(
    conversation,
    currentUser
  );

  let lastMsgText = 'No messages yet';
  if (conversation.last_message?.content) {
    lastMsgText = conversation.last_message.content;
  } else if (conversation.last_message_preview) {
    lastMsgText = conversation.last_message_preview;
  } else if (conversation.last_message?.message_type === 'image') {
    lastMsgText = '📷 Photo attachment';
  } else if (conversation.last_message?.message_type === 'document') {
    lastMsgText = '📄 Document attachment';
  }

  const rawTimeStr =
    conversation.last_message_at ||
    conversation.last_message?.created_at ||
    conversation.updated_at ||
    conversation.created_at;

  const rawTimestamp = rawTimeStr ? new Date(rawTimeStr).getTime() : 0;
  const timestamp = formatInboxTimestamp(rawTimeStr);

  const unreadCount = Number(conversation.my_unread ?? conversation.unread_count ?? 0);
  const unread = unreadCount > 0;

  return {
    id: conversation.id,
    userName: name,
    userAvatar: avatar,
    lastMessage: lastMsgText,
    timestamp,
    rawTimestamp,
    unread,
    unreadCount,
    contextType: conversation.context_type || 'direct',
    contextId: conversation.context_id || '',
    counterpartId,
    counterpartRole: role,
    isContextFallback,
  };
};
