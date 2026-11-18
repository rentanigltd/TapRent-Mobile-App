import { ConversationRow } from '@/components/messages/ConversationRow';
import { ConversationListSkeleton } from '@/components/ui/conversation-skeleton';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { ConversationListItem } from '@/types/message';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItem,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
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
  // Initial loading skeleton
  if (isLoading && conversations.length === 0) {
    return <ConversationListSkeleton count={6} />;
  }

  // Explicit error state when list is empty
  if (isError && conversations.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.errorIconBox}>
          <Ionicons name="alert-circle-outline" size={44} color="#DC2626" />
        </View>
        <Text style={styles.emptyTitle}>Unable to Load Inbox</Text>
        <Text style={styles.emptySub}>
          {errorMessage || 'A network error occurred while loading your conversations. Please check your connection and try again.'}
        </Text>
        {onRetry && (
          <TouchableOpacity style={styles.retryBtn} onPress={onRetry} activeOpacity={0.8}>
            <Ionicons name="refresh-outline" size={18} color="#FFFFFF" />
            <Text style={styles.retryBtnText}>Try Again</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }

  const renderItem: ListRenderItem<ConversationListItem> = ({ item }) => (
    <ConversationRow conversation={item} onPress={onConversationPress} />
  );

  const renderEmptyComponent = () => {
    const isSearchActive = Boolean(searchQuery.trim());

    if (isSearchActive) {
      let scopeLabel = "loaded messages";
      if (activeFilter === "property") scopeLabel = "property conversations";
      if (activeFilter === "service_request") scopeLabel = "service tickets";

      return (
        <View style={styles.emptyContainer}>
          <View style={styles.searchEmptyIconBox}>
            <Ionicons name="search-outline" size={40} color={Palette.neutrals.ash} />
          </View>
          <Text style={styles.emptyTitle}>No Results Found</Text>
          <Text style={styles.emptySub}>
            No conversations matching &ldquo;{searchQuery.trim()}&rdquo; found in {scopeLabel}.
          </Text>
        </View>
      );
    }

    if (activeFilter === "property") {
      return (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="home-outline" size={42} color={Palette.primary.darkGreen} />
          </View>
          <Text style={styles.emptyTitle}>No Property Conversations Yet</Text>
          <Text style={styles.emptySub}>
            Inquiries and discussions regarding property listings will appear here.
          </Text>
        </View>
      );
    }

    if (activeFilter === "service_request") {
      return (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="construct-outline" size={42} color={Palette.primary.darkGreen} />
          </View>
          <Text style={styles.emptyTitle}>No Service Tickets Yet</Text>
          <Text style={styles.emptySub}>
            Maintenance and service request chats with service providers will appear here.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconBox}>
          <Ionicons name="chatbubbles-outline" size={44} color={Palette.primary.darkGreen} />
        </View>
        <Text style={styles.emptyTitle}>No Messages Yet</Text>
        <Text style={styles.emptySub}>
          Your conversations with landlords, agents, and service providers will appear here.
        </Text>
      </View>
    );
  };

  const renderFooter = () => {
    if (!isFetchingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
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
            colors={[Palette.primary.darkGreen]}
            tintColor={Palette.primary.darkGreen}
          />
        ) : undefined
      }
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
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  searchEmptyIconBox: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  errorIconBox: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
    marginBottom: 6,
    textAlign: 'center',
  },
  emptySub: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 20,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryBtnText: {
    color: Palette.neutrals.white,
    fontFamily: 'P600',
    fontSize: 14,
  },
  footerLoader: {
    paddingVertical: SpacingScale.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
