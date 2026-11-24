import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import {
  DocumentVaultCard,
  DocumentVaultFilterBar,
  DocumentVaultPaginationFooter,
} from '@/components/portal/document-vault';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useDocumentVault } from '@/hooks/useDocumentVault';
import { PorterLeaseSummary } from '@/types/porter';

export interface DocumentItem {
  id: string;
  title: string;
  type: string;
  icon?: string;
  category?: 'legal' | 'receipt' | 'checklist' | string;
  description?: string;
  url?: string;
  createdAt?: string;
}

export interface DocumentVaultListProps {
  leaseSummary?: PorterLeaseSummary;
  initialDocumentType?: string;
  initialTenancyId?: string;
  onOpenGeneratorPortal?: () => void;
}

export function DocumentVaultList({
  initialDocumentType,
  initialTenancyId,
  onOpenGeneratorPortal,
}: DocumentVaultListProps) {
  const {
    documents,
    filteredDocuments,
    pagination,
    selectedDocumentType,
    setSelectedDocumentType,
    selectedTenancyId,
    setSelectedTenancyId,
    searchQuery,
    setSearchQuery,
    hasActiveFilters,
    clearFilters,
    isLoading,
    isLoadingMore,
    isRefreshing,
    isError,
    errorMessage,
    loadNextPage,
    refreshVault,
    retryVault,
    openDocumentDetail,
  } = useDocumentVault({
    initialDocumentType,
    initialTenancyId,
  });

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View style={styles.headerTextCol}>
          <Text style={styles.title}>Document Vault</Text>
          <Text style={styles.subtitle}>
            Verified digital agreements, statutory notices, checklists, and rent receipts
          </Text>
        </View>

        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={refreshVault}
          disabled={isLoading || isRefreshing}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Refresh Document Vault"
          accessibilityState={{ disabled: isLoading || isRefreshing, busy: isRefreshing }}
        >
          {isRefreshing ? (
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
          ) : (
            <Ionicons
              name="refresh-outline"
              size={18}
              color={Palette.primary.darkGreen}
            />
          )}
        </TouchableOpacity>
      </View>

      <DocumentVaultFilterBar
        searchQuery={searchQuery}
        onChangeSearchQuery={setSearchQuery}
        selectedDocumentType={selectedDocumentType}
        onSelectDocumentType={setSelectedDocumentType}
        selectedTenancyId={selectedTenancyId || undefined}
        onClearTenancyId={() => setSelectedTenancyId('')}
        hasActiveFilters={hasActiveFilters}
        onClearAllFilters={clearFilters}
      />

      {isLoading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
          <Text style={styles.stateTitle}>Loading Document Vault...</Text>
          <Text style={styles.stateSubtitle}>
            Synchronizing your vaulted legal records and receipts.
          </Text>
        </View>
      ) : isError && documents.length === 0 ? (
        <View style={styles.stateContainer}>
          <View style={styles.errorIconCircle}>
            <Ionicons name="alert-circle-outline" size={32} color={Palette.semantic.error} />
          </View>
          <Text style={styles.stateTitle}>Unable to Load Vault</Text>
          <Text style={styles.stateSubtitle}>
            {errorMessage || 'An unexpected error occurred while loading your documents.'}
          </Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={retryVault}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Retry loading Document Vault"
          >
            <Ionicons
              name="refresh-outline"
              size={16}
              color={Palette.neutrals.white}
            />
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : filteredDocuments.length === 0 ? (
        <View style={styles.stateContainer}>
          <View style={styles.emptyIconBox}>
            <Ionicons
              name={hasActiveFilters ? 'filter-outline' : 'folder-open-outline'}
              size={34}
              color={Palette.neutrals.ash}
            />
          </View>
          <Text style={styles.stateTitle}>
            {hasActiveFilters ? 'No Matching Documents' : 'No Vaulted Documents Yet'}
          </Text>
          <Text style={styles.stateSubtitle}>
            {hasActiveFilters
              ? 'No documents match your active filter or search criteria. Try clearing your filters to view all vaulted records.'
              : 'Issued rent receipts, property inventory checklists, tenancy agreements, and statutory notices will appear here automatically.'}
          </Text>

          {hasActiveFilters ? (
            <TouchableOpacity
              style={styles.secondaryActionBtn}
              onPress={clearFilters}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Reset Filters"
            >
              <Ionicons
                name="close-circle-outline"
                size={16}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.secondaryActionText}>Reset Filters</Text>
            </TouchableOpacity>
          ) : onOpenGeneratorPortal ? (
            <TouchableOpacity
              style={styles.secondaryActionBtn}
              onPress={onOpenGeneratorPortal}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Open Legal & Document Portal"
            >
              <Ionicons
                name="add-circle-outline"
                size={16}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.secondaryActionText}>
                Open Legal &amp; Document Portal
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : (
        <View style={styles.listContainer}>
          {isError && errorMessage ? (
            <View style={styles.inlineErrorBanner}>
              <Ionicons name="alert-circle-outline" size={16} color={Palette.semantic.error} />
              <Text style={styles.inlineErrorText} numberOfLines={2}>
                {errorMessage}
              </Text>
              <TouchableOpacity
                onPress={retryVault}
                activeOpacity={0.75}
                style={styles.inlineRetryBtn}
                accessibilityRole="button"
                accessibilityLabel="Retry loading Document Vault"
              >
                <Text style={styles.inlineRetryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={styles.list}>
            {filteredDocuments.map((doc) => (
              <DocumentVaultCard
                key={doc.id}
                document={doc}
                onPress={openDocumentDetail}
              />
            ))}
          </View>

          <DocumentVaultPaginationFooter
            loadedCount={filteredDocuments.length}
            pagination={pagination}
            isLoadingMore={isLoadingMore}
            onLoadMore={loadNextPage}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.base,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SpacingScale.md,
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  subtitle: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
    lineHeight: 18,
  },
  refreshBtn: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContainer: {
    gap: SpacingScale.md,
  },
  list: {
    gap: SpacingScale.sm,
  },
  stateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale.xl,
    paddingHorizontal: SpacingScale.md,
    gap: SpacingScale.sm,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  errorIconCircle: {
    width: 60,
    height: 60,
    borderRadius: Radii.pill,
    backgroundColor: Palette.semantic.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  stateTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
  },
  stateSubtitle: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 19,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.lg,
    borderRadius: Radii.md,
    marginTop: SpacingScale.xs,
  },
  retryBtnText: {
    ...Typography.labelL,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.md,
    marginTop: SpacingScale.xs,
  },
  secondaryActionText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  inlineErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    borderRadius: Radii.md,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
  },
  inlineErrorText: {
    ...Typography.bodyS,
    color: Palette.semantic.error,
    flex: 1,
  },
  inlineRetryBtn: {
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.sm,
  },
  inlineRetryText: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.semantic.error,
  },
});
