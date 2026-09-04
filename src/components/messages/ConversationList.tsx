import { ConversationRow } from '@/components/messages/ConversationRow';
import { Conversation } from '@/types/message';
import React from 'react';
import { FlatList, ListRenderItem, StyleSheet } from 'react-native';

interface ConversationListProps {
  conversations: Conversation[];
  onConversationPress?: (conversation: Conversation) => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  onConversationPress,
}) => {
  const renderItem: ListRenderItem<Conversation> = ({ item }) => (
    <ConversationRow
      conversation={item}
      onPress={onConversationPress}
    />
  );

  return (
    <FlatList
      data={conversations}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 100, // Extra padding for bottom tab bar
  },
});
