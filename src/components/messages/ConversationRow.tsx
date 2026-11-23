import { Palette, Radii, SpacingScale, Surface, Typography } from '@/constants/theme';
import { ConversationListItem } from '@/types/message';
import { UserAvatar } from '@/utils/avatar';
import { getConversationContextBadge } from '@/utils/conversationUtils';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface ConversationRowProps {
  conversation: ConversationListItem;
  onPress?: (conversation: ConversationListItem) => void;
}

export const ConversationRow: React.FC<ConversationRowProps> = React.memo(
  ({ conversation, onPress }) => {
    const contextBadge = getConversationContextBadge(conversation.contextType);

    return (
      <TouchableOpacity
        activeOpacity={0.75}
        style={[styles.rowContainer, conversation.unread && styles.rowContainerUnread]}
        onPress={() => onPress?.(conversation)}
        accessibilityRole="button"
        accessibilityLabel={`${conversation.userName}${contextBadge ? `, ${contextBadge.label}` : ''}${conversation.unread ? `, ${conversation.unreadCount || 1} unread` : ''}, ${conversation.lastMessage}`}
      >
        <View style={styles.avatarWrapper}>
          <UserAvatar
            name={conversation.userName}
            avatarUrl={conversation.userAvatar}
            size={48}
          />
        </View>

        <View style={styles.infoContainer}>
          {/* Top Row: Clear Participant Identity + Accurate Timestamp */}
          <View style={styles.topRow}>
            <Text
              style={[styles.userName, conversation.unread && styles.userNameUnread]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {conversation.userName}
            </Text>
            <Text
              style={[styles.timestamp, conversation.unread && styles.timestampUnread]}
              numberOfLines={1}
            >
              {conversation.timestamp}
            </Text>
          </View>

          {/* Subtle Neutral Context Line (Property / Service Ticket) */}
          {contextBadge && (
            <View style={styles.contextLine}>
              <Ionicons name={contextBadge.icon} size={11} color={Palette.neutrals.ash} />
              <Text style={styles.contextLineText} numberOfLines={1}>
                {contextBadge.label}
              </Text>
            </View>
          )}

          {/* Bottom Row: Readable Preview + Restrained Forest-Green Unread Indicator */}
          <View style={styles.bottomRow}>
            <Text
              style={[styles.lastMessage, conversation.unread && styles.lastMessageUnread]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {conversation.lastMessage}
            </Text>

            {conversation.unread && conversation.unreadCount > 0 ? (
              <View style={styles.unreadPillBadge}>
                <Text style={styles.unreadPillBadgeText}>
                  {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
                </Text>
              </View>
            ) : conversation.unread ? (
              <View style={styles.unreadDot} />
            ) : null}
          </View>

          <View style={styles.divider} />
        </View>
      </TouchableOpacity>
    );
  }
);

ConversationRow.displayName = 'ConversationRow';

const styles = StyleSheet.create({
  rowContainer: {
    flexDirection: 'row',
    paddingHorizontal: SpacingScale.md,
    paddingTop: 14,
    backgroundColor: Surface.card,
  },
  rowContainerUnread: {
    backgroundColor: '#FAFDFB',
  },
  avatarWrapper: {
    marginRight: SpacingScale.md,
    paddingTop: 2,
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
    minWidth: 0,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpacingScale.sm,
    marginBottom: 2,
  },
  userName: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    fontSize: 15,
    color: Palette.neutrals.ink,
    flex: 1,
  },
  userNameUnread: {
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  timestamp: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    flexShrink: 0,
  },
  timestampUnread: {
    color: Palette.primary.forestGreen,
    fontFamily: 'P600',
  },
  contextLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 3,
  },
  contextLineText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 11.5,
    color: Palette.neutrals.ash,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpacingScale.sm,
    paddingBottom: 14,
  },
  lastMessage: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    fontSize: 13.5,
    lineHeight: 19,
    color: Palette.neutrals.ash,
    flex: 1,
  },
  lastMessageUnread: {
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  unreadPillBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primary.forestGreen,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadPillBadgeText: {
    color: Palette.neutrals.white,
    fontSize: 10.5,
    fontFamily: 'P700',
    textAlign: 'center',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.primary.forestGreen,
  },
  divider: {
    height: 1,
    backgroundColor: Surface.hairline,
    width: '100%',
  },
});
