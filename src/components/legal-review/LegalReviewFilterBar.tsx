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
import {
  LEGAL_REVIEW_DOCUMENT_TYPE_FILTERS,
  LEGAL_REVIEW_STATUS_FILTERS,
} from '@/utils/legalReview';

export interface LegalReviewFilterBarProps {
  searchQuery: string;
  onChangeSearchQuery: (value: string) => void;
  selectedDocumentType: string;
  onSelectDocumentType: (value: string) => void;
  selectedStatus: string;
  onSelectStatus: (value: string) => void;
  jurisdictionFilter: string;
  onChangeJurisdictionFilter: (value: string) => void;
  hasActiveFilters: boolean;
  onClearAllFilters: () => void;
}

export const LegalReviewFilterBar = React.memo(function LegalReviewFilterBar({
  searchQuery,
  onChangeSearchQuery,
  selectedDocumentType,
  onSelectDocumentType,
  selectedStatus,
  onSelectStatus,
  jurisdictionFilter,
  onChangeJurisdictionFilter,
  hasActiveFilters,
  onClearAllFilters,
}: LegalReviewFilterBarProps) {
  return (
    <View style={styles.container}>
      {/* Search within loaded queue items */}
      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Palette.neutrals.ash} />
          <TextInput
            placeholder="Search doc number, party, or address..."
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

        <View style={styles.jurisdictionInputWrap}>
          <Ionicons name="location-outline" size={15} color={Palette.neutrals.ash} />
          <TextInput
            placeholder="State"
            placeholderTextColor="#9CA3AF"
            value={jurisdictionFilter}
            onChangeText={onChangeJurisdictionFilter}
            style={styles.jurisdictionInput}
            autoCapitalize="words"
            autoCorrect={false}
          />
          {jurisdictionFilter.length > 0 && (
            <TouchableOpacity
              onPress={() => onChangeJurisdictionFilter('')}
              activeOpacity={0.7}
            >
              <Ionicons name="close-circle" size={14} color={Palette.neutrals.ash} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Status filters (documented on Main collection) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScrollContent}
      >
        {LEGAL_REVIEW_STATUS_FILTERS.map((option) => {
          const isSelected = selectedStatus === option.value;
          return (
            <TouchableOpacity
              key={option.value || 'status-default'}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => onSelectStatus(option.value)}
              activeOpacity={0.75}
            >
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Document type filters (documented on Legal Document API collection) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScrollContent}
      >
        {LEGAL_REVIEW_DOCUMENT_TYPE_FILTERS.map((option) => {
          const isSelected = selectedDocumentType === option.value;
          return (
            <TouchableOpacity
              key={option.value || 'type-all'}
              style={[styles.typeChip, isSelected && styles.typeChipSelected]}
              onPress={() => onSelectDocumentType(option.value)}
              activeOpacity={0.75}
            >
              <Text
                style={[styles.typeChipText, isSelected && styles.typeChipTextSelected]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {hasActiveFilters ? (
        <View style={styles.clearRow}>
          <TouchableOpacity
            onPress={onClearAllFilters}
            style={styles.clearBtn}
            activeOpacity={0.75}
          >
            <Ionicons name="refresh-outline" size={14} color={Palette.primary.darkGreen} />
            <Text style={styles.clearBtnText}>Reset Queue Filters</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    backgroundColor: Palette.neutrals.white,
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.sm,
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.border,
    gap: 8,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 40,
    gap: 6,
  },
  searchInput: {
    flex: 1,
    ...Typography.bodyS,
    fontSize: 13,
    color: Palette.neutrals.ink,
    paddingVertical: 0,
  },
  jurisdictionInputWrap: {
    width: 112,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 8,
    height: 40,
    gap: 4,
  },
  jurisdictionInput: {
    flex: 1,
    ...Typography.bodyS,
    fontSize: 12,
    color: Palette.neutrals.ink,
    paddingVertical: 0,
  },
  chipsScrollContent: {
    gap: 6,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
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
  },
  typeChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  typeChipSelected: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  typeChipText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  typeChipTextSelected: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  clearRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  clearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  clearBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
});

