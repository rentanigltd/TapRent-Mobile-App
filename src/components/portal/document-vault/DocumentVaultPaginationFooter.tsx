import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { DocumentVaultPagination } from '@/types/documents';

export interface DocumentVaultPaginationFooterProps {
  loadedCount: number;
  pagination: DocumentVaultPagination;
  isLoadingMore: boolean;
  onLoadMore: () => void;
}

export const DocumentVaultPaginationFooter = React.memo(
  function DocumentVaultPaginationFooter({
    loadedCount,
    pagination,
    isLoadingMore,
    onLoadMore,
  }: DocumentVaultPaginationFooterProps) {
    const totalRecords =
      pagination.total_records > 0 ? pagination.total_records : loadedCount;
    const totalPages = pagination.total_pages > 0 ? pagination.total_pages : 1;
    const currentPage = pagination.current_page > 0 ? pagination.current_page : 1;

    return (
      <View style={styles.container}>
        <Text style={styles.summaryText}>
          Showing {loadedCount} of {totalRecords} vaulted{' '}
          {totalRecords === 1 ? 'document' : 'documents'} • Page {currentPage} of{' '}
          {totalPages}
        </Text>

        {pagination.has_next && (
          <TouchableOpacity
            style={[styles.loadMoreBtn, isLoadingMore && styles.loadMoreBtnDisabled]}
            onPress={onLoadMore}
            disabled={isLoadingMore}
            activeOpacity={0.8}
          >
            {isLoadingMore ? (
              <>
                <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                <Text style={styles.loadMoreText}>Loading next page...</Text>
              </>
            ) : (
              <>
                <Ionicons
                  name="arrow-down-circle-outline"
                  size={17}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.loadMoreText}>Load More Documents</Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>
    );
  }
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: SpacingScale.sm,
    gap: 10,
  },
  summaryText: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  loadMoreBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
    width: '100%',
  },
  loadMoreBtnDisabled: {
    opacity: 0.65,
  },
  loadMoreText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
});

