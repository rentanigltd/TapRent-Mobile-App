import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack, useRouter } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import {
  LegalReviewFilterBar,
  LegalReviewQueueCard,
} from '@/components/legal-review';
import { DocumentVaultPaginationFooter } from '@/components/portal/document-vault';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useLegalReviewQueue } from '@/hooks/useLegalReviewQueue';
import { VaultDocument } from '@/types/documents';

export default function LegalReviewQueueScreen() {
  const router = useRouter();
  const {
    accountSessionKey,
    isLegalPractitioner,
    canAccessLegalReview,
    queueItems,
    totalLoadedCount,
    pagination,
    selectedDocumentType,
    selectedStatus,
    jurisdictionFilter,
    searchQuery,
    hasActiveFilters,
    isLoadingInitial,
    isRefreshing,
    isLoadingMore,
    isError,
    isLoadMoreError,
    isForbiddenError,
    errorMessage,
    setDocumentTypeFilter,
    setStatusFilter,
    setJurisdictionFilter,
    setSearchQuery,
    clearAllFilters,
    refreshQueue,
    retryQueue,
    loadNextPage,
    openReviewDetail,
  } = useLegalReviewQueue();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          activeOpacity={0.75}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>

        <View style={styles.headerTitleCol}>
          <Text style={styles.headerTitle}>Legal Review Queue</Text>
          <Text style={styles.headerSubtitle}>
            Statutory notices & tenancy agreements for vetting
          </Text>
        </View>

        {canAccessLegalReview ? (
          <TouchableOpacity
            onPress={refreshQueue}
            style={styles.refreshBtn}
            activeOpacity={0.75}
            disabled={isRefreshing || isLoadingMore}
          >
            {isRefreshing ? (
              <ActivityIndicator size="small" color={Palette.neutrals.white} />
            ) : (
              <Ionicons
                name="refresh-outline"
                size={20}
                color={Palette.neutrals.white}
              />
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      {!isLegalPractitioner ? (
        <View style={styles.centerCardWrap}>
          <View style={styles.stateCard}>
            <View style={styles.stateIconCircle}>
              <Ionicons
                name="lock-closed-outline"
                size={28}
                color={Palette.primary.darkGreen}
              />
            </View>
            <Text style={styles.stateTitle}>Access Restricted</Text>
            <Text style={styles.stateMessage}>
              The Legal Review Queue is restricted to authenticated Legal Practitioner accounts.
            </Text>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={() => router.back()}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryBtnText}>Return to Previous Screen</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View key={accountSessionKey} style={styles.bodyContainer}>
          <LegalReviewFilterBar
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            selectedDocumentType={selectedDocumentType}
            onSelectDocumentType={setDocumentTypeFilter}
            selectedStatus={selectedStatus}
            onSelectStatus={setStatusFilter}
            jurisdictionFilter={jurisdictionFilter}
            onChangeJurisdictionFilter={setJurisdictionFilter}
            hasActiveFilters={hasActiveFilters}
            onClearAllFilters={clearAllFilters}
          />

          {isLoadingInitial ? (
            <View style={styles.centerState}>
              <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
              <Text style={styles.loadingTitle}>Loading Legal Review Queue...</Text>
              <Text style={styles.loadingSub}>
                Fetching submitted legal instruments from the platform pool.
              </Text>
            </View>
          ) : isError ? (
            <View style={styles.centerCardWrap}>
              <View style={styles.stateCard}>
                <View style={styles.stateIconCircle}>
                  <Ionicons
                    name={
                      isForbiddenError
                        ? 'shield-outline'
                        : 'cloud-offline-outline'
                    }
                    size={28}
                    color={Palette.primary.darkGreen}
                  />
                </View>
                <Text style={styles.stateTitle}>
                  {isForbiddenError
                    ? 'Review Queue Unavailable'
                    : 'Unable to Load Review Queue'}
                </Text>
                <Text style={styles.stateMessage}>
                  {errorMessage || 'An unexpected error occurred while loading the queue.'}
                </Text>
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={retryQueue}
                  activeOpacity={0.85}
                >
                  <Text style={styles.primaryBtnText}>Retry</Text>
                </TouchableOpacity>
                {isForbiddenError ? (
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => router.push('/(app)/verification' as any)}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.secondaryBtnText}>
                      Check Account Verification
                    </Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          ) : (
            <FlatList<VaultDocument>
              data={queueItems}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl
                  refreshing={isRefreshing}
                  onRefresh={refreshQueue}
                  tintColor={Palette.primary.darkGreen}
                />
              }
              renderItem={({ item }) => (
                <LegalReviewQueueCard
                  document={item}
                  onPress={openReviewDetail}
                />
              )}
              ListEmptyComponent={
                <View style={styles.stateCard}>
                  <View style={styles.stateIconCircle}>
                    <Ionicons
                      name="document-text-outline"
                      size={28}
                      color={Palette.primary.darkGreen}
                    />
                  </View>
                  <Text style={styles.stateTitle}>
                    {hasActiveFilters
                      ? 'No Matching Review Documents'
                      : 'Legal Review Queue is Empty'}
                  </Text>
                  <Text style={styles.stateMessage}>
                    {hasActiveFilters
                      ? 'No queued documents match your active filters. Try clearing or adjusting your filters.'
                      : 'There are currently no documents awaiting legal practitioner review.'}
                  </Text>
                  {hasActiveFilters ? (
                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={clearAllFilters}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.primaryBtnText}>Clear Filters</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.primaryBtn}
                      onPress={refreshQueue}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.primaryBtnText}>Refresh Queue</Text>
                    </TouchableOpacity>
                  )}
                </View>
              }
              ListFooterComponent={
                totalLoadedCount > 0 ? (
                  <View style={styles.footerWrap}>
                    {isLoadMoreError ? (
                      <View style={styles.loadMoreErrorCard}>
                        <Text style={styles.loadMoreErrorText}>
                          {errorMessage || 'Failed to load the next page of documents.'}
                        </Text>
                        <TouchableOpacity
                          style={styles.retryPageBtn}
                          onPress={retryQueue}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.retryPageBtnText}>Retry Page</Text>
                        </TouchableOpacity>
                      </View>
                    ) : null}
                    <DocumentVaultPaginationFooter
                      loadedCount={totalLoadedCount}
                      pagination={pagination}
                      isLoadingMore={isLoadingMore}
                      onLoadMore={loadNextPage}
                    />
                  </View>
                ) : null
              }
            />
          )}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    backgroundColor: Palette.primary.darkGreen,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleCol: {
    flex: 1,
    marginHorizontal: 8,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 17,
    color: Palette.neutrals.white,
  },
  headerSubtitle: {
    ...Typography.caption,
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
  },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSpacer: {
    width: 36,
  },
  bodyContainer: {
    flex: 1,
    backgroundColor: '#F7F9F7',
  },
  listContent: {
    padding: SpacingScale.md,
    gap: 12,
    paddingBottom: SpacingScale['2xl'],
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.xl,
    gap: 10,
  },
  loadingTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  loadingSub: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  centerCardWrap: {
    flex: 1,
    backgroundColor: '#F7F9F7',
    padding: SpacingScale.md,
    justifyContent: 'center',
  },
  stateCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.xl,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    alignItems: 'center',
    gap: 10,
  },
  stateIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stateTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  stateMessage: {
    ...Typography.bodyS,
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 19,
  },
  primaryBtn: {
    marginTop: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 10,
  },
  primaryBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  secondaryBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  secondaryBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  footerWrap: {
    gap: 10,
  },
  loadMoreErrorCard: {
    backgroundColor: Palette.semantic.errorLight,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  loadMoreErrorText: {
    flex: 1,
    ...Typography.caption,
    fontSize: 12,
    color: Palette.semantic.error,
  },
  retryPageBtn: {
    backgroundColor: Palette.semantic.error,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  retryPageBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.neutrals.white,
  },
});

