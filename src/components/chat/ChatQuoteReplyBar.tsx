import { Palette, SpacingScale, Typography } from '@/constants/theme';
import type { ChatMessage } from '@/types/message';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface ChatQuoteReplyBarProps {
  replyingTo: ChatMessage;
  onCancelReply: () => void;
}

export const ChatQuoteReplyBar: React.FC<ChatQuoteReplyBarProps> = React.memo(({
  replyingTo,
  onCancelReply,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.accentBar} />
      <View style={styles.content}>
        <Text style={styles.replyingToLabel}>
          Replying to {replyingTo.isSender ? 'yourself' : 'message'}
        </Text>
        <Text style={styles.replyingToText} numberOfLines={1}>
          {replyingTo.content || (replyingTo.media_urls && replyingTo.media_urls.length > 0 ? '📷 Photo' : 'Message')}
        </Text>
      </View>
      <TouchableOpacity
        onPress={onCancelReply}
        style={styles.closeBtn}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel="Cancel reply"
      >
        <Ionicons name="close" size={18} color={Palette.neutrals.ash} />
      </TouchableOpacity>
    </View>
  );
});

ChatQuoteReplyBar.displayName = 'ChatQuoteReplyBar';

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  accentBar: {
    width: 3,
    height: '100%',
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 2,
    marginRight: SpacingScale.sm,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
  },
  replyingToLabel: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  replyingToText: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  closeBtn: {
    padding: 4,
    marginLeft: SpacingScale.sm,
  },
});

