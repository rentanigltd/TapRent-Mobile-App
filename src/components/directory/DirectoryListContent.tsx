import { EmptyState } from '@/components/ui/empty-state';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import type {
  DirectoryTab,
  PublicServiceProviderProfile,
} from '@/hooks/useDirectories';
import type { PublicAgentProfile, PublicLandlordProfile } from '@/types/directory';
import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { DirectoryAgentCard } from './DirectoryAgentCard';
import { DirectoryLandlordCard } from './directory-landlord-card';
import { DirectoryServiceProviderCard } from './DirectoryServiceProviderCard';

export interface DirectoryListContentProps {
  activeTab: DirectoryTab;
  searchQuery: string;
  agentsList: PublicAgentProfile[];
  landlordsList: PublicLandlordProfile[];
  serviceProvidersList: PublicServiceProviderProfile[];
  isLoading: boolean;
  refreshing: boolean;
  startingChatId: string | null;
  onRefresh: () => void;
  isItemSaved: (id: string) => boolean;
  onToggleBookmark: (id: string, name: string) => void;
  onOpenAgentProfile: (id: string) => void;
  onChatWithAgent: (agent: PublicAgentProfile) => void;
  onOpenLandlordProfile: (id: string) => void;
  onChatWithLandlord: (landlord: PublicLandlordProfile) => void;
  onRequestService: (id: string, name: string, role: string) => void;
  onOpenServiceProviderProfile?: (sp: PublicServiceProviderProfile) => void;
}

export const DirectoryListContent: React.FC<DirectoryListContentProps> = React.memo(({
  activeTab,
  searchQuery,
  agentsList,
  landlordsList,
  serviceProvidersList,
  isLoading,
  refreshing,
  startingChatId,
  onRefresh,
  isItemSaved,
  onToggleBookmark,
  onOpenAgentProfile,
  onChatWithAgent,
  onOpenLandlordProfile,
  onChatWithLandlord,
  onRequestService,
  onOpenServiceProviderProfile,
}) => {
  if (isLoading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
        <Text style={styles.loadingText}>
          Loading {activeTab.replace('_', ' ')}...
        </Text>
      </View>
    );
  }

  const refreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={Palette.primary.darkGreen}
      colors={[Palette.primary.darkGreen]}
    />
  );

  if (activeTab === 'agents') {
    return (
      <FlatList
        data={agentsList}
        keyExtractor={(item, index) => item.id || `agent-${index}`}
        renderItem={({ item }) => (
          <DirectoryAgentCard
            agent={item}
            isSaved={isItemSaved(item.id)}
            isChatting={startingChatId === item.id}
            onToggleBookmark={() => onToggleBookmark(item.id, item.full_name)}
            onOpenProfile={() => onOpenAgentProfile(item.id)}
            onSeeListings={() => onOpenAgentProfile(item.id)}
            onChat={() => onChatWithAgent(item)}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={refreshControl}
        ListEmptyComponent={
          <EmptyState
            iconName="people-outline"
            title="No agents found"
            subtitle={
              searchQuery
                ? `No results matching "${searchQuery}"`
                : 'No agents available.'
            }
          />
        }
      />
    );
  }

  if (activeTab === 'landlords') {
    return (
      <FlatList
        data={landlordsList}
        keyExtractor={(item, index) => item.id || `landlord-${index}`}
        renderItem={({ item }) => (
          <DirectoryLandlordCard
            landlord={item}
            isSaved={isItemSaved(item.id)}
            isChatting={startingChatId === item.id}
            onToggleBookmark={() => onToggleBookmark(item.id, item.full_name)}
            onOpenProfile={() => onOpenLandlordProfile(item.id)}
            onChat={() => onChatWithLandlord(item)}
          />
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={refreshControl}
        ListEmptyComponent={
          <EmptyState
            iconName="business-outline"
            title="No landlords found"
            subtitle={
              searchQuery
                ? `No results matching "${searchQuery}"`
                : 'No landlords available.'
            }
          />
        }
      />
    );
  }

  return (
    <FlatList
      data={serviceProvidersList}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <DirectoryServiceProviderCard
          serviceProvider={item}
          isSaved={isItemSaved(item.id)}
          onToggleBookmark={() => onToggleBookmark(item.id, item.full_name)}
          onPress={() => onOpenServiceProviderProfile?.(item)}
          onRequestService={() =>
            onRequestService(item.user_id || '', item.full_name, 'Service Provider')
          }
        />
      )}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
      ListEmptyComponent={
        <EmptyState
          iconName="construct-outline"
          title="No service providers found"
          subtitle={
            searchQuery
              ? `No results matching "${searchQuery}"`
              : 'No artisans registered yet.'
          }
        />
      }
    />
  );
});

DirectoryListContent.displayName = 'DirectoryListContent';

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    gap: SpacingScale.md,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpacingScale.sm,
  },
  loadingText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
});

