import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { Conversation } from '@/types/message';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ConversationRowProps {
  conversation: Conversation;
  onPress?: (conversation: Conversation) => void;
}

export const ConversationRow: React.FC<ConversationRowProps> = ({
  conversation,
  onPress,
}) => {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={styles.rowContainer}
      onPress={() => onPress && onPress(conversation)}
    >
      {/* User Avatar */}
      <View style={styles.avatarWrapper}>
        {conversation.userAvatar ? (
          <Image
            source={{ uri: conversation.userAvatar }}
            style={styles.avatarImage}
          />
        ) : (
          <View style={styles.avatarFallback}>
            <Ionicons name="person" size={24} color="#9CA3AF" />
          </View>
        )}
      </View>

      {/* Message Info */}
      <View style={styles.infoContainer}>
        <View style={styles.topRow}>
          <Text style={styles.userName} numberOfLines={1}>
            {conversation.userName}
          </Text>
          <Text style={styles.timestamp}>{conversation.timestamp}</Text>
        </View>

        <View style={styles.bottomRow}>
          <Text style={styles.lastMessage} numberOfLines={1}>
            {conversation.lastMessage}
          </Text>

          {/* Red unread dot indicator */}
          {conversation.unread && <View style={styles.unreadDot} />}
        </View>

        {/* Divider line */}
        <View style={styles.divider} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  rowContainer: {
    flexDirection: 'row',
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    backgroundColor: Palette.neutrals.white,
  },
  avatarWrapper: {
    marginRight: SpacingScale.md,
  },
  avatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  avatarFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  userName: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
    flex: 1,
    marginRight: SpacingScale.sm,
  },
  timestamp: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: SpacingScale.md,
  },
  lastMessage: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    flex: 1,
    marginRight: SpacingScale.sm,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    width: '100%',
  },
});
