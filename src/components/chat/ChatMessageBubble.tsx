import { Palette, Radii, SpacingScale, Surface, Typography } from '@/constants/theme';
import type { ChatMessage } from '@/types/message';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useCallback, useMemo } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

interface ChatMediaImageProps {
  url: string;
  onTap: (url: string) => void;
  onLongPress?: () => void;
}

const ChatMediaImage: React.FC<ChatMediaImageProps> = React.memo(({
  url,
  onTap,
  onLongPress,
}) => {
  const pressedOpacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: pressedOpacity.value,
  }));

  const gesture = useMemo(() => {
    const tapGesture = Gesture.Tap()
      .numberOfTaps(1)
      .maxDistance(18)
      .maxDuration(450)
      .hitSlop(8)
      .onBegin(() => {
        pressedOpacity.value = withTiming(0.82, { duration: 80 });
      })
      .onEnd((_event, success) => {
        if (success) {
          runOnJS(onTap)(url);
        }
      })
      .onFinalize(() => {
        pressedOpacity.value = withTiming(1, { duration: 120 });
      });

    if (!onLongPress) {
      return tapGesture;
    }

    const longPressGesture = Gesture.LongPress()
      .minDuration(400)
      .maxDistance(18)
      .onStart(() => {
        runOnJS(onLongPress)();
      });

    // Exclusive ensures a short single-finger tap fires immediately on lift,
    // while holding for >= 400ms triggers message selection without opening the image.
    return Gesture.Exclusive(longPressGesture, tapGesture);
  }, [onLongPress, onTap, pressedOpacity, url]);

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        collapsable={false}
        style={animatedStyle}
        accessibilityRole="imagebutton"
        accessibilityLabel="View photo"
      >
        <Image source={{ uri: url }} style={styles.mediaImage} resizeMode="cover" />
      </Animated.View>
    </GestureDetector>
  );
});

ChatMediaImage.displayName = 'ChatMediaImage';

export interface ChatMessageBubbleProps {
  message: ChatMessage;
  status?: 'sending' | 'sent' | 'delivered' | 'read' | 'failed' | 'unknown';
  isSelected?: boolean;
  onLongPress?: () => void;
  onPress?: () => void;
  onRetry?: () => void;
  onImagePress?: (url: string) => void;
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = React.memo(({
  message,
  status,
  isSelected = false,
  onLongPress,
  onPress,
  onRetry,
  onImagePress,
}) => {
  const isSender = message.isSender;
  const isDeleted = message.is_deleted;
  const resolvedStatus = status || message.status;

  const handleMediaTap = useCallback(
    (url: string) => {
      if (isSelected) {
        onPress?.();
      } else if (onImagePress) {
        onImagePress(url);
      }
    },
    [isSelected, onImagePress, onPress]
  );

  if (message.isSystem) {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        onLongPress={onLongPress}
        style={styles.systemContainer}
      >
        <View style={[styles.systemCard, isSelected && styles.rowSelected]}>
          <Ionicons
            name="information-circle-outline"
            size={15}
            color={Palette.primary.forestGreen}
            style={styles.systemIcon}
          />
          <Text style={styles.systemText}>
            {message.text || message.content}
          </Text>
        </View>
        {message.timestamp ? (
          <Text style={styles.systemTime}>{message.timestamp}</Text>
        ) : null}
      </TouchableOpacity>
    );
  }

  const renderStatusIcon = () => {
    if (!isSender) return null;

    if (resolvedStatus === 'sending') {
      return <ActivityIndicator size={10} color={Palette.neutrals.white} style={styles.statusTick} />;
    }
    if (resolvedStatus === 'failed') {
      return (
        <TouchableOpacity
          onPress={onRetry}
          style={styles.retryBtn}
          accessibilityRole="button"
          accessibilityLabel="Retry sending message"
        >
          <Ionicons name="alert-circle" size={14} color="#EF4444" />
        </TouchableOpacity>
      );
    }
    if (resolvedStatus === 'read') {
      return <Ionicons name="checkmark-done" size={14} color="#6EE7B7" style={styles.statusTick} />;
    }
    if (resolvedStatus === 'delivered') {
      return <Ionicons name="checkmark-done" size={14} color="#D1D5DB" style={styles.statusTick} />;
    }
    if (resolvedStatus === 'sent') {
      return <Ionicons name="checkmark" size={14} color="#D1D5DB" style={styles.statusTick} />;
    }
    if (resolvedStatus === 'unknown') {
      return (
        <TouchableOpacity
          onPress={onRetry}
          style={styles.retryBtn}
          accessibilityRole="button"
          accessibilityLabel="Check message status"
        >
          <Ionicons name="help-circle-outline" size={14} color="#FBBF24" />
        </TouchableOpacity>
      );
    }
    return null;
  };

  return (
    <View
      style={[
        styles.rowContainer,
        isSender ? styles.rowSender : styles.rowReceiver,
        isSelected && styles.rowSelected,
      ]}
    >
      <View
        style={[
          styles.bubble,
          isSender ? styles.bubbleSender : styles.bubbleReceiver,
          isDeleted && styles.bubbleDeleted,
        ]}
      >
        {/* Reply Quote Banner */}
        {message.reply_to && !isDeleted && (
          <View
            style={[
              styles.replyQuote,
              isSender ? styles.replyQuoteSender : styles.replyQuoteReceiver,
            ]}
          >
            <Text
              style={[
                styles.replyQuoteText,
                isSender ? styles.replyQuoteTextSender : styles.replyQuoteTextReceiver,
              ]}
              numberOfLines={2}
            >
              {message.reply_to.content}
            </Text>
          </View>
        )}

        {/* Media Images — RNGH v2 Tap/LongPress gesture avoids conflicts with SwipeableMessageRow */}
        {(() => {
          const rawMedia =
            message.media_urls ||
            ((message as { media_url?: string }).media_url
              ? [(message as { media_url?: string }).media_url as string]
              : []);
          const mediaList = Array.isArray(rawMedia) ? rawMedia.filter(Boolean) : [];
          if (mediaList.length === 0 || isDeleted) return null;
          return (
            <View style={styles.mediaContainer}>
              {mediaList.map((url, idx) => (
                <ChatMediaImage
                  key={`${url}-${idx}`}
                  url={url}
                  onTap={handleMediaTap}
                  onLongPress={onLongPress}
                />
              ))}
            </View>
          );
        })()}

        {/* Message Text & Metadata */}
        <Pressable
          onLongPress={onLongPress}
          onPress={isSelected ? onPress : undefined}
          delayLongPress={350}
        >
        <Text
          style={[
            styles.messageText,
            isSender ? styles.messageTextSender : styles.messageTextReceiver,
            isDeleted && styles.messageTextDeleted,
          ]}
        >
          {message.text || message.content}
        </Text>

        {/* Timestamp & Status Footer */}
        <View style={styles.footerRow}>
          <Text
            style={[
              styles.timeText,
              isSender ? styles.timeTextSender : styles.timeTextReceiver,
            ]}
          >
            {message.timestamp}
          </Text>
          {renderStatusIcon()}
        </View>
        </Pressable>
      </View>
    </View>
  );
});

ChatMessageBubble.displayName = 'ChatMessageBubble';

const styles = StyleSheet.create({
  systemContainer: {
    alignItems: 'center',
    marginVertical: 6,
    paddingHorizontal: SpacingScale.md,
  },
  systemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    borderRadius: Radii.md,
    paddingHorizontal: 12,
    paddingVertical: 6,
    maxWidth: '90%',
  },
  systemIcon: {
    marginRight: 6,
  },
  systemText: {
    ...Typography.caption,
    color: Palette.primary.forestGreen,
    fontFamily: 'P500',
    fontSize: 12,
  },
  systemTime: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    fontSize: 10,
    marginTop: 2,
  },
  rowContainer: {
    paddingHorizontal: SpacingScale.sm,
    marginVertical: 3,
    flexDirection: 'row',
  },
  rowSender: {
    justifyContent: 'flex-end',
  },
  rowReceiver: {
    justifyContent: 'flex-start',
  },
  rowSelected: {
    backgroundColor: Surface.tint,
  },
  bubble: {
    maxWidth: '82%',
    borderRadius: Radii.lg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1,
  },
  bubbleSender: {
    backgroundColor: Palette.primary.forestGreen,
    borderBottomRightRadius: 4,
  },
  bubbleReceiver: {
    backgroundColor: Surface.card,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  bubbleDeleted: {
    opacity: 0.7,
  },
  replyQuote: {
    borderLeftWidth: 3,
    paddingLeft: 8,
    paddingVertical: 2,
    marginBottom: 6,
    borderRadius: 4,
  },
  replyQuoteSender: {
    borderLeftColor: Palette.primary.paleGreen,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  replyQuoteReceiver: {
    borderLeftColor: Palette.primary.forestGreen,
    backgroundColor: Surface.subtle,
  },
  replyQuoteText: {
    fontSize: 11,
    fontFamily: 'P400',
  },
  replyQuoteTextSender: {
    color: '#D1FAE5',
  },
  replyQuoteTextReceiver: {
    color: '#4B5563',
  },
  mediaContainer: {
    marginBottom: 6,
    borderRadius: 10,
    overflow: 'hidden',
  },
  mediaImage: {
    width: 200,
    height: 150,
    borderRadius: 8,
  },
  messageText: {
    ...Typography.bodyM,
    fontSize: 14,
    lineHeight: 20,
  },
  messageTextSender: {
    color: Palette.neutrals.white,
    fontFamily: 'P400',
  },
  messageTextReceiver: {
    color: Palette.neutrals.ink,
    fontFamily: 'P400',
  },
  messageTextDeleted: {
    fontStyle: 'italic',
    color: '#9CA3AF',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 4,
    marginTop: 2,
  },
  timeText: {
    fontSize: 10,
    fontFamily: 'P400',
  },
  timeTextSender: {
    color: 'rgba(255, 255, 255, 0.75)',
  },
  timeTextReceiver: {
    color: Palette.neutrals.ash,
  },
  statusTick: {
    marginLeft: 2,
  },
  retryBtn: {
    marginLeft: 2,
    padding: 2,
  },
});
