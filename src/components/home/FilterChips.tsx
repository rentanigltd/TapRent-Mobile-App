import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { CategoryOption, FilterState } from './FilterModal';

export const CATEGORY_OPTIONS: { label: string; value: CategoryOption; icon: string }[] = [
  { label: 'All Categories', value: 'all', icon: 'grid-outline' },
  { label: 'House', value: 'House', icon: 'home-outline' },
  { label: 'Land', value: 'Land', icon: 'map-outline' },
  { label: 'Apartment', value: 'Apartment', icon: 'business-outline' },
  { label: 'Duplex', value: 'Duplex', icon: 'layers-outline' },
  { label: 'Commercial', value: 'Commercial', icon: 'storefront-outline' },
  { label: 'Office', value: 'Office', icon: 'briefcase-outline' },
  { label: 'Warehouse', value: 'Warehouse', icon: 'cube-outline' },
  { label: 'Estate', value: 'Estate', icon: 'shield-outline' },
  { label: 'Others', value: 'Others', icon: 'ellipsis-horizontal-outline' },
];

interface FilterChipsProps {
  filters: FilterState;
  onOpenMatchAlert: () => void;
  onOpenTypeFilter: () => void;
  onOpenCategoryFilter: () => void;
  onSelectCategory?: (category: CategoryOption) => void;
  onOpenAllFilters: () => void;
  onResetFilters: () => void;
}

export const FilterChips: React.FC<FilterChipsProps> = ({
  filters,
  onOpenMatchAlert,
  onOpenTypeFilter,
  onOpenCategoryFilter,
  onSelectCategory,
  onOpenAllFilters,
  onResetFilters,
}) => {
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const hasActiveState = Boolean(filters.state && filters.state !== 'all');
  const hasActiveCity = Boolean(filters.city && filters.city.trim() && filters.city !== 'all');
  const activeCount =
    (filters.type !== 'all' ? 1 : 0) +
    (filters.category !== 'all' ? 1 : 0) +
    (filters.price !== 'all' ? 1 : 0) +
    (filters.bedrooms !== 'all' ? 1 : 0) +
    (filters.bathrooms !== 'all' ? 1 : 0) +
    (hasActiveState ? 1 : 0) +
    (hasActiveCity ? 1 : 0) +
    ((filters.amenities?.length || 0) > 0 ? 1 : 0);

  const getTypeLabel = () => {
    if (filters.type !== 'all') return filters.type;
    return 'Type';
  };

  const getCategoryLabel = () => {
    if (filters.category !== 'all') return filters.category;
    return 'Category';
  };

  const getStateLabel = () => {
    if (hasActiveState) return filters.state!;
    return 'State';
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Reset / All Chip */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.chip,
            activeCount === 0 ? styles.chipActive : styles.chipInactive,
          ]}
          onPress={onResetFilters}
        >
          <Ionicons
            name="grid-outline"
            size={14}
            color={activeCount === 0 ? Palette.neutrals.white : Palette.primary.darkGreen}
          />
          <Text
            style={[
              styles.chipText,
              activeCount === 0 ? styles.chipTextActive : styles.chipTextInactive,
            ]}
          >
            All
          </Text>
        </TouchableOpacity>

        {/* Match Alert Chip */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.chip, styles.chipMatchAlert]}
          onPress={onOpenMatchAlert}
        >
          <Ionicons
            name="notifications-outline"
            size={14}
            color={Palette.primary.darkGreen}
          />
          <Text style={[styles.chipText, styles.chipTextInactive]}>
            Match Alert
          </Text>
        </TouchableOpacity>

        {/* Listing Type Chip ("For Rent" / "For Sale") */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.chip,
            filters.type !== 'all' ? styles.chipActive : styles.chipInactive,
          ]}
          onPress={onOpenTypeFilter}
        >
          <Ionicons
            name="swap-horizontal-outline"
            size={14}
            color={filters.type !== 'all' ? Palette.neutrals.white : Palette.primary.darkGreen}
          />
          <Text
            style={[
              styles.chipText,
              filters.type !== 'all' ? styles.chipTextActive : styles.chipTextInactive,
            ]}
          >
            {getTypeLabel()}
          </Text>
          <Ionicons
            name="chevron-down"
            size={13}
            color={filters.type !== 'all' ? Palette.neutrals.white : '#9CA3AF'}
          />
        </TouchableOpacity>

        {/* Category Chip (House, Land, Apartment, Duplex, etc.) */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.chip,
            filters.category !== 'all' ? styles.chipActive : styles.chipInactive,
          ]}
          onPress={() => {
            if (onSelectCategory) {
              setCategoryModalVisible(true);
            } else {
              onOpenCategoryFilter();
            }
          }}
        >
          <Ionicons
            name="home-outline"
            size={14}
            color={filters.category !== 'all' ? Palette.neutrals.white : Palette.primary.darkGreen}
          />
          <Text
            style={[
              styles.chipText,
              filters.category !== 'all' ? styles.chipTextActive : styles.chipTextInactive,
            ]}
          >
            {getCategoryLabel()}
          </Text>
          <Ionicons
            name="chevron-down"
            size={13}
            color={filters.category !== 'all' ? Palette.neutrals.white : '#9CA3AF'}
          />
        </TouchableOpacity>

        {/* Location / State Chip */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.chip,
            hasActiveState ? styles.chipActive : styles.chipInactive,
          ]}
          onPress={onOpenAllFilters}
          accessibilityRole="button"
          accessibilityLabel={`State filter, ${hasActiveState ? filters.state : 'empty, tap to select state'}`}
        >
          <Ionicons
            name="location-outline"
            size={14}
            color={hasActiveState ? Palette.neutrals.white : Palette.primary.darkGreen}
          />
          <Text
            style={[
              styles.chipText,
              hasActiveState ? styles.chipTextActive : styles.chipTextInactive,
            ]}
          >
            {getStateLabel()}
          </Text>
          <Ionicons
            name="chevron-down"
            size={13}
            color={hasActiveState ? Palette.neutrals.white : '#9CA3AF'}
          />
        </TouchableOpacity>

        {/* Main Filter Action Button (Opens detailed filter modal) */}
        <TouchableOpacity
          activeOpacity={0.7}
          style={[
            styles.filterButton,
            activeCount > 0 && styles.filterButtonActive,
          ]}
          onPress={onOpenAllFilters}
        >
          <Ionicons
            name="options-outline"
            size={16}
            color={activeCount > 0 ? Palette.neutrals.white : Palette.primary.darkGreen}
          />
          <Text
            style={[
              styles.filterButtonText,
              activeCount > 0 && styles.filterButtonTextActive,
            ]}
          >
            Filters
          </Text>
          {activeCount > 0 && (
            <View style={styles.badgeCountContainer}>
              <Text style={styles.badgeCountText}>{activeCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Category Dropdown Modal */}
      <Modal
        visible={categoryModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCategoryModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setCategoryModalVisible(false)}
        >
          <View style={styles.dropdownModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Property Category</Text>
              <TouchableOpacity
                onPress={() => setCategoryModalVisible(false)}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 360 }} showsVerticalScrollIndicator={false}>
              {CATEGORY_OPTIONS.map((opt) => {
                const isSelected = filters.category === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[
                      styles.categoryOptionItem,
                      isSelected && styles.categoryOptionItemSelected,
                    ]}
                    onPress={() => {
                      onSelectCategory?.(opt.value);
                      setCategoryModalVisible(false);
                    }}
                  >
                    <Ionicons
                      name={opt.icon as any}
                      size={18}
                      color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
                    />
                    <Text
                      style={[
                        styles.categoryOptionText,
                        isSelected && styles.categoryOptionTextSelected,
                      ]}
                    >
                      {opt.label}
                    </Text>
                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={Palette.primary.darkGreen}
                        style={{ marginLeft: 'auto' }}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 10,
    backgroundColor: Palette.neutrals.white,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    height: 38,
    borderRadius: 20,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  chipActive: {
    backgroundColor: Palette.primary.darkGreen,
    shadowColor: Palette.primary.darkGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  chipInactive: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipMatchAlert: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  chipText: {
    ...Typography.bodyS,
    fontSize: 13,
  },
  chipTextActive: {
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  chipTextInactive: {
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  filterButton: {
    height: 38,
    borderRadius: 20,
    paddingHorizontal: 14,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginLeft: 4,
  },
  filterButtonActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  filterButtonText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  filterButtonTextActive: {
    color: Palette.neutrals.white,
  },
  badgeCountContainer: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Palette.primary.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  badgeCountText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 10,
    color: Palette.neutrals.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  dropdownModalContent: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitle: {
    ...Typography.h4,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  categoryOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    gap: 12,
    marginBottom: 4,
  },
  categoryOptionItemSelected: {
    backgroundColor: Palette.primary.paleGreen,
  },
  categoryOptionText: {
    ...Typography.bodyM,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
  },
  categoryOptionTextSelected: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
});
