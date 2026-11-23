import {
  ConversationFilterTabs,
  ConversationList,
  MessageHeader,
  MessageOptionsModal,
  MessageSearchBar,
} from '@/components/messages';
import { Surface } from '@/constants/theme';
import { useConversations } from '@/hooks/useConversations';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const Message = () => {
  const {
    activeFilter,
    setActiveFilter,
    unreadCounts,
    filteredConversations,
    conversationsForTab,
    isLoadingInitial,
    isErrorInitial,
    errorMessage,
    isRefreshingList,
    isFetchingMore,
    handleRefresh,
    handleEndReached,
    handleConversationPress,
    handleSupportPress,
    searchQuery,
    setSearchQuery,
    isSearching,
    setIsSearching,
    handleToggleSearch,
    isOptionsModalOpen,
    setIsOptionsModalOpen,
    handleManualRefreshFromMenu,
    handleSupportPressFromMenu,
  } = useConversations();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top Header Bar */}
      <MessageHeader
        onSearchPress={handleToggleSearch}
        onSupportPress={handleSupportPress}
        onOptionsPress={() => setIsOptionsModalOpen(true)}
      />

      {/* Local Search Bar */}
      {isSearching && (
        <MessageSearchBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onClose={() => {
            setSearchQuery('');
            setIsSearching(false);
          }}
          totalCount={conversationsForTab.length}
          filteredCount={filteredConversations.length}
          activeFilter={activeFilter}
        />
      )}

      {/* Conversation List & Filter Tabs */}
      <View style={styles.contentWrapper}>
        <ConversationFilterTabs
          activeFilter={activeFilter}
          onSelectFilter={setActiveFilter}
          unreadCounts={unreadCounts}
        />

        <ConversationList
          conversations={filteredConversations}
          isLoading={isLoadingInitial}
          isError={isErrorInitial}
          errorMessage={errorMessage}
          onRetry={handleRefresh}
          isRefreshing={isRefreshingList}
          onRefresh={handleRefresh}
          onEndReached={handleEndReached}
          isFetchingMore={isFetchingMore}
          searchQuery={searchQuery}
          activeFilter={activeFilter}
          onConversationPress={handleConversationPress}
        />
      </View>

      {/* 3-Dots Quick Access Options Modal */}
      <MessageOptionsModal
        visible={isOptionsModalOpen}
        onClose={() => setIsOptionsModalOpen(false)}
        onToggleSearch={handleToggleSearch}
        onRefresh={handleManualRefreshFromMenu}
        onSupport={handleSupportPressFromMenu}
      />
    </SafeAreaView>
  );
};

export default Message;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  contentWrapper: {
    flex: 1,
    backgroundColor: Surface.card,
  },
});
