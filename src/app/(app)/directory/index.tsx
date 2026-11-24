import {
  DirectoryHeader,
  DirectoryListContent,
  DirectorySearchBar,
  DirectoryTabs,
  ServiceRequestModal,
} from '@/components/directory';
import { Surface } from '@/constants/theme';
import { useDirectoryScreen } from '@/hooks/useDirectoryScreen';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DirectoryScreen() {
  const {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    searchPlaceholder,
    handleClearSearch,
    landlordsList,
    agentsList,
    serviceProvidersList,
    isLoading,
    refreshing,
    handleRefresh,
    isItemSaved,
    toggleSaveToDirectory,
    startingChatId,
    handleChatWithAgent,
    handleChatWithLandlord,
    requestModalVisible,
    selectedRecipient,
    requestTitle,
    setRequestTitle,
    requestDescription,
    setRequestDescription,
    requestUrgency,
    setRequestUrgency,
    requestDate,
    setRequestDate,
    isSubmittingRequest,
    openServiceRequest,
    closeServiceRequest,
    handleSendServiceRequest,
    handleOpenAgentProfile,
    handleOpenLandlordProfile,
    handleOpenServiceProviderProfile,
    handleGoBack,
  } = useDirectoryScreen();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      <DirectoryHeader onBack={handleGoBack} />
      <View style={styles.content}>
        <DirectorySearchBar
          searchQuery={searchQuery}
          placeholder={searchPlaceholder}
          onChangeSearchQuery={setSearchQuery}
          onClearSearchQuery={handleClearSearch}
        />
        <DirectoryTabs activeTab={activeTab} onSelectTab={setActiveTab} />
        <DirectoryListContent
          activeTab={activeTab}
          searchQuery={searchQuery}
          agentsList={agentsList}
          landlordsList={landlordsList}
          serviceProvidersList={serviceProvidersList}
          isLoading={isLoading}
          refreshing={refreshing}
          startingChatId={startingChatId}
          onRefresh={handleRefresh}
          isItemSaved={isItemSaved}
          onToggleBookmark={toggleSaveToDirectory}
          onOpenAgentProfile={handleOpenAgentProfile}
          onChatWithAgent={handleChatWithAgent}
          onOpenLandlordProfile={handleOpenLandlordProfile}
          onChatWithLandlord={handleChatWithLandlord}
          onOpenServiceProviderProfile={handleOpenServiceProviderProfile}
          onRequestService={openServiceRequest}
        />
      </View>

      <ServiceRequestModal
        visible={requestModalVisible}
        recipient={selectedRecipient}
        title={requestTitle}
        description={requestDescription}
        urgency={requestUrgency}
        targetDate={requestDate}
        isSubmitting={isSubmittingRequest}
        onChangeTitle={setRequestTitle}
        onChangeDescription={setRequestDescription}
        onChangeUrgency={setRequestUrgency}
        onChangeTargetDate={setRequestDate}
        onClose={closeServiceRequest}
        onSubmit={handleSendServiceRequest}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  content: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
});
