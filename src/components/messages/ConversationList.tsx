import { ConversationRow } from '@/components/messages/ConversationRow';
import { ConversationListSkeleton } from '@/components/ui/conversation-skeleton';
import { Palette, Typography } from '@/constants/theme';
import { Conversation } from '@/types/message';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { FlatList, ListRenderItem, StyleSheet, Text, View } from 'react-native';

interface ConversationListProps {
  conversations: Conversation[];
  isLoading?: boolean;
  onConversationPress?: (conversation: Conversation) => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  isLoading = false,
  onConversationPress,
}) => {
  if (isLoading) {
    return <ConversationListSkeleton count={6} />;
  }

  const renderItem: ListRenderItem<Conversation> = ({ item }) => (
    <ConversationRow conversation={item} onPress={onConversationPress} />
  );

  const renderEmptyComponent = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconBox}>
        <Ionicons name="chatbubbles-outline" size={48} color={Palette.primary.darkGreen} />
      </View>
      <Text style={styles.emptyTitle}>No Messages Yet</Text>
      <Text style={styles.emptySub}>
        Your conversations with landlords, agents, and tenants will appear here.
      </Text>
    </View>
  );

  return (
    <FlatList
      data={conversations}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={renderEmptyComponent}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 100, // Extra padding for bottom tab bar
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 60,
  },
  emptyIconBox: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: 6,
  },
  emptySub: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
});
