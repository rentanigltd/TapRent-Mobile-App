import {
  ChatDateHeader,
  ChatHeader,
  ChatInputBar,
  ChatMediaPreviewModal,
  ChatMessageBubble,
  ChatOptionsModal,
  ChatQuoteReplyBar,
  ChatReportModal,
  ChatReviewModal,
  ChatUncertainMessageModal,
} from '@/components/chat';
import { SwipeableMessageRow } from '@/components/messages/SwipeableMessageRow';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useChatDetails } from '@/hooks/useChatDetails';
import type { ChatMessage } from '@/types/message';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function MessageDetailScreen() {
  const chat = useChatDetails();
  const insets = useSafeAreaInsets();
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent =
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent =
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => {
      setIsKeyboardVisible(true);
      setTimeout(() => {
        chat.flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [chat.flatListRef]);

  const renderMessageItem = useCallback(
    ({ item }: { item: ChatMessage }) => {
      const isSelected = chat.selectedMessageIds.includes(item.id);

      if (item.isSystem) {
        return (
          <ChatMessageBubble
            message={item}
            isSelected={isSelected}
            onPress={() => chat.handlePressMessage(item.id)}
            onLongPress={() => chat.handleLongPressMessage(item.id)}
          />
        );
      }

      return (
        <SwipeableMessageRow
          isSender={item.isSender}
          disabled={chat.isSelectionMode}
          onSwipeReply={() => chat.handleInitiateReply(item)}
        >
          <ChatMessageBubble
            message={item}
            status={chat.getOutgoingStatus(item)}
            isSelected={isSelected}
            onPress={() => chat.handlePressMessage(item.id)}
            onLongPress={() => chat.handleLongPressMessage(item.id)}
            onRetry={() => chat.handleRetryMessage(item)}
            onImagePress={chat.handleImagePress}
          />
        </SwipeableMessageRow>
      );
    },
    [chat]
  );

  return (
    <View style={styles.safeArea}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
        <View style={[styles.headerSafeTop, { paddingTop: insets.top }]}>
          <ChatHeader
            userName={chat.userName}
            userAvatar={chat.userAvatar}
            isOnline={chat.isOtherUserOnline}
            isTyping={chat.isOtherUserTyping}
            isSelectionMode={chat.isSelectionMode}
            selectedCount={chat.selectedMessageIds.length}
            onBack={chat.handleGoBack}
            onCallPress={chat.handleCallPress}
            onOptionsPress={() => chat.setMenuVisible(true)}
            onDeleteSelectedPress={chat.handleDeleteSelected}
            onCopySelectedPress={chat.handleStarSelected}
          />
        </View>

        <View style={styles.chatBackground}>
          <FlatList
            ref={chat.flatListRef}
            data={chat.messages}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.messagesListContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={
              Platform.OS === 'ios' ? 'interactive' : 'on-drag'
            }
            onContentSizeChange={() => {
              if (isKeyboardVisible) {
                chat.flatListRef.current?.scrollToEnd({ animated: true });
              }
            }}
            ListHeaderComponent={<ChatDateHeader date="Today" />}
            ListFooterComponent={
              chat.isOtherUserTyping ? (
                <View style={styles.typingIndicatorWrapper}>
                  <View style={styles.typingBubble}>
                    <Ionicons
                      name="chatbubble-ellipses-outline"
                      size={16}
                      color={Palette.primary.darkGreen}
                    />
                    <Text style={styles.typingText}>
                      {chat.userName} is typing...
                    </Text>
                  </View>
                </View>
              ) : null
            }
            renderItem={renderMessageItem}
          />
        </View>

        {chat.replyingToMessage && (
          <ChatQuoteReplyBar
            replyingTo={chat.replyingToMessage}
            onCancelReply={chat.handleCancelReply}
          />
        )}

        <View
          style={[
            styles.inputBarSafeBottom,
            { paddingBottom: isKeyboardVisible ? 0 : insets.bottom },
          ]}
        >
          <ChatInputBar
            inputText={chat.inputText}
            selectedImageUri={chat.selectedImageUri}
            isUploadingMedia={chat.isUploadingMedia}
            isSubmitting={chat.isSubmitting}
            inputRef={chat.inputRef}
            onChangeText={chat.handleInputChange}
            onPickImage={chat.handlePickImage}
            onRemoveSelectedImage={chat.handleRemoveSelectedImage}
            onSend={chat.handleSendMessage}
          />
        </View>
      </KeyboardAvoidingView>

      <ChatOptionsModal
        visible={chat.menuVisible}
        canReview={chat.canReviewCounterpart}
        onClose={() => chat.setMenuVisible(false)}
        onReportPress={() => chat.handleMenuOption('Report Chat')}
        onReviewPress={() => chat.handleMenuOption('Rate Service Provider')}
        onClearChatPress={() => chat.handleMenuOption('Delete Chat')}
      />

      <ChatReportModal
        visible={chat.reportModalVisible}
        userName={chat.userName}
        reportReason={chat.reportReason}
        reportDetails={chat.reportDetails}
        isSubmitting={chat.isSubmittingReport}
        onSelectReason={chat.setReportReason}
        onChangeDetails={chat.setReportDetails}
        onClose={() => chat.setReportModalVisible(false)}
        onSubmit={chat.handleSubmitReport}
      />

      <ChatReviewModal
        visible={chat.ratingModalVisible}
        userName={chat.userName}
        rating={chat.serviceRating}
        reviewText={chat.ratingReview}
        selectedTags={chat.selectedRatingTags}
        error={chat.ratingError}
        isSubmitting={chat.isSubmittingRating}
        onRate={chat.setServiceRating}
        onToggleTag={chat.toggleRatingTag}
        onChangeReviewText={chat.setRatingReview}
        onClose={() => chat.setRatingModalVisible(false)}
        onSubmit={chat.handleSubmitRating}
      />

      <ChatMediaPreviewModal
        visible={Boolean(chat.previewImageUri)}
        imageUri={chat.previewImageUri}
        onClose={chat.handleCloseImagePreview}
      />

      <ChatUncertainMessageModal
        visible={chat.uncertainModalVisible}
        message={chat.targetUncertainMsg}
        onClose={() => chat.setUncertainModalVisible(false)}
        onRetry={() => {
          if (chat.targetUncertainMsg) {
            chat.handleRetryMessage(chat.targetUncertainMsg);
          }
          chat.setUncertainModalVisible(false);
        }}
        onMarkFailed={() => {
          chat.setUncertainModalVisible(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerSafeTop: {
    backgroundColor: Palette.primary.darkGreen,
  },
  keyboardContainer: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  inputBarSafeBottom: {
    backgroundColor: Palette.neutrals.white,
  },
  chatBackground: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  messagesListContent: {
    paddingVertical: SpacingScale.sm,
    paddingHorizontal: SpacingScale.xs,
  },
  typingIndicatorWrapper: {
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 6,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.neutrals.white,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  typingText: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    fontFamily: 'P400',
    fontSize: 12,
  },
});
