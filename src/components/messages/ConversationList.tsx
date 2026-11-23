import { ConversationRow } from '@/components/messages/ConversationRow';
import { ConversationListSkeleton } from '@/components/ui/conversation-skeleton';
import { EmptyState } from '@/components/ui/empty-state';
import { Palette, SpacingScale } from '@/constants/theme';
import { ConversationListItem } from '@/types/message';
import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';

export type ConversationFilterType = 'all' | 'property' | 'service_request';

export interface ConversationListProps {
  conversations: ConversationListItem[];
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  isRefreshing?: boolean;
  onRefresh?: () => void;
  onEndReached?: () => void;
  isFetchingMore?: boolean;
  searchQuery?: string;
  activeFilter?: ConversationFilterType;
  onConversationPress?: (conversation: ConversationListItem) => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  isLoading = false,
  isError = false,
  errorMessage,
  onRetry,
  isRefreshing = false,
  onRefresh,
  onEndReached,
  isFetchingMore = false,
  searchQuery = '',
  activeFilter = 'all',
  onConversationPress,
}) => {
  if (isLoading && conversations.length === 0) {
    return <ConversationListSkeleton count={6} />;
  }

  if (isError && conversations.length === 0) {
    return (
      <EmptyState
        variant="error"
        iconName="cloud-offline-outline"
        title="Unable to Load Inbox"
        subtitle={
          errorMessage ||
          'A network error occurred while loading your conversations. Check your connection and try again.'
        }
        actionLabel={onRetry ? 'Try Again' : undefined}
        onAction={onRetry}
      />
    );
  }

  const renderItem: ListRenderItem<ConversationListItem> = ({ item }) => (
    <ConversationRow conversation={item} onPress={onConversationPress} />
  );

  const renderEmptyComponent = () => {
    const isSearchActive = Boolean(searchQuery.trim());

    if (isSearchActive) {
      const scopeLabel =
        activeFilter === 'property'
          ? 'property conversations'
          : activeFilter === 'service_request'
            ? 'service tickets'
            : 'loaded messages';

      return (
        <EmptyState
          variant="empty"
          iconName="search-outline"
          title="No Results Found"
          subtitle={`No conversations matching "${searchQuery.trim()}" found in ${scopeLabel}.`}
        />
      );
    }

    if (activeFilter === 'property') {
      return (
        <EmptyState
          variant="empty"
          iconName="home-outline"
          title="No Property Conversations Yet"
          subtitle="Inquiries and discussions regarding property listings will appear here."
        />
      );
    }

    if (activeFilter === 'service_request') {
      return (
        <EmptyState
          variant="empty"
          iconName="construct-outline"
          title="No Service Tickets Yet"
          subtitle="Maintenance and service request chats with service providers will appear here."
        />
      );
    }

    return (
      <EmptyState
        variant="empty"
        iconName="chatbubbles-outline"
        title="No Messages Yet"
        subtitle="Your conversations with landlords, agents, and service providers will appear here."
      />
    );
  };

  const renderFooter = () => {
    if (!isFetchingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
      </View>
    );
  };

  return (
    <FlatList
      data={conversations}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={renderEmptyComponent}
      ListFooterComponent={renderFooter}
      onEndReached={onEndReached}
      onEndReachedThreshold={0.3}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            colors={[Palette.primary.forestGreen]}
            tintColor={Palette.primary.forestGreen}
          />
        ) : undefined
      }
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 32,
    flexGrow: 1,
  },
  footerLoader: {
    paddingVertical: SpacingScale.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
