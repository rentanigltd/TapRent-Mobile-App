import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { DOCUMENT_VAULT_FILTER_OPTIONS } from '@/utils/documentVault';

export interface DocumentVaultFilterBarProps {
  searchQuery: string;
  onChangeSearchQuery: (value: string) => void;
  selectedDocumentType: string;
  onSelectDocumentType: (value: string) => void;
  selectedTenancyId?: string;
  onClearTenancyId?: () => void;
  hasActiveFilters: boolean;
  onClearAllFilters: () => void;
}

export const DocumentVaultFilterBar = React.memo(function DocumentVaultFilterBar({
  searchQuery,
  onChangeSearchQuery,
  selectedDocumentType,
  onSelectDocumentType,
  selectedTenancyId,
  onClearTenancyId,
  hasActiveFilters,
  onClearAllFilters,
}: DocumentVaultFilterBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <Ionicons name="search-outline" size={18} color={Palette.neutrals.ash} />
        <TextInput
          placeholder="Search by title, document number, or type..."
          placeholderTextColor="#9CA3AF"
          value={searchQuery}
          onChangeText={onChangeSearchQuery}
          style={styles.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity
            onPress={() => onChangeSearchQuery('')}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close-circle" size={17} color={Palette.neutrals.ash} />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScrollContent}
      >
        {DOCUMENT_VAULT_FILTER_OPTIONS.map((option) => {
          const isSelected = selectedDocumentType === option.value;
          return (
            <TouchableOpacity
              key={option.value || 'all'}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => onSelectDocumentType(option.value)}
              activeOpacity={0.75}
            >
              <Ionicons
                name={option.icon as any}
                size={14}
                color={isSelected ? Palette.neutrals.white : Palette.neutrals.charcoal}
              />
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {(selectedTenancyId || hasActiveFilters) && (
        <View style={styles.activeFilterRow}>
          {selectedTenancyId ? (
            <View style={styles.tenancyTag}>
              <Ionicons name="home-outline" size={13} color={Palette.primary.darkGreen} />
              <Text style={styles.tenancyTagText} numberOfLines={1}>
                Tenancy: {selectedTenancyId.slice(0, 12)}...
              </Text>
              {onClearTenancyId && (
                <TouchableOpacity onPress={onClearTenancyId} activeOpacity={0.7}>
                  <Ionicons name="close-circle" size={15} color={Palette.primary.darkGreen} />
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <View />
          )}

          {hasActiveFilters && (
            <TouchableOpacity
              style={styles.clearAllBtn}
              onPress={onClearAllFilters}
              activeOpacity={0.7}
            >
              <Ionicons name="refresh-outline" size={13} color={Palette.primary.darkGreen} />
              <Text style={styles.clearAllText}>Reset Filters</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    gap: SpacingScale.sm,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ink,
    paddingVertical: 0,
  },
  chipsScrollContent: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipSelected: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  chipText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.neutrals.charcoal,
  },
  chipTextSelected: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  activeFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tenancyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    maxWidth: '70%',
  },
  tenancyTagText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  clearAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  clearAllText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
});

