import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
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
      {/* Primary Filtering Controls */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Single Authoritative Filters Entry Point */}
        <TouchableOpacity
          activeOpacity={0.75}
          style={[
            styles.chip,
            activeCount > 0 ? styles.chipActive : styles.chipNeutral,
          ]}
          onPress={onOpenAllFilters}
          hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
          accessibilityRole="button"
          accessibilityLabel={
            activeCount > 0 ? `Filters, ${activeCount} active` : 'Open all filters'
          }
        >
          <Ionicons
            name="options-outline"
            size={15}
            color={activeCount > 0 ? Palette.neutrals.white : Palette.neutrals.ink}
          />
          <Text
            style={[
              styles.chipText,
              activeCount > 0 ? styles.chipTextActive : styles.chipTextInactive,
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

        {/* Listing Type Chip ("For Rent" / "For Sale") */}
        <TouchableOpacity
          activeOpacity={0.75}
          style={[
            styles.chip,
            filters.type !== 'all' ? styles.chipActive : styles.chipNeutral,
          ]}
          onPress={onOpenTypeFilter}
          hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
          accessibilityRole="button"
          accessibilityLabel={`Listing type filter, ${getTypeLabel()}`}
        >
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
            color={filters.type !== 'all' ? Palette.neutrals.white : Palette.neutrals.ash}
          />
        </TouchableOpacity>

        {/* Category Chip */}
        <TouchableOpacity
          activeOpacity={0.75}
          style={[
            styles.chip,
            filters.category !== 'all' ? styles.chipActive : styles.chipNeutral,
          ]}
          onPress={() => {
            if (onSelectCategory) {
              setCategoryModalVisible(true);
            } else {
              onOpenCategoryFilter();
            }
          }}
          hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
          accessibilityRole="button"
          accessibilityLabel={`Property category filter, ${getCategoryLabel()}`}
        >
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
            color={filters.category !== 'all' ? Palette.neutrals.white : Palette.neutrals.ash}
          />
        </TouchableOpacity>

        {/* State / Location Chip */}
        <TouchableOpacity
          activeOpacity={0.75}
          style={[
            styles.chip,
            hasActiveState ? styles.chipActive : styles.chipNeutral,
          ]}
          onPress={onOpenAllFilters}
          hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
          accessibilityRole="button"
          accessibilityLabel={`State filter, ${hasActiveState ? filters.state : 'empty, tap to select state'}`}
        >
          <Ionicons
            name="location-outline"
            size={14}
            color={hasActiveState ? Palette.neutrals.white : Palette.neutrals.ash}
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
            color={hasActiveState ? Palette.neutrals.white : Palette.neutrals.ash}
          />
        </TouchableOpacity>

        {/* Contextual Reset Chip — appears only when filters are active */}
        {activeCount > 0 && (
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.resetChip}
            onPress={onResetFilters}
            hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
            accessibilityRole="button"
            accessibilityLabel="Reset all filters"
          >
            <Ionicons name="close-circle-outline" size={15} color={Palette.primary.forestGreen} />
            <Text style={styles.resetChipText}>Reset</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Dedicated Match Alert Strip — concise, non-truncating copy */}
      <TouchableOpacity
        activeOpacity={0.75}
        style={styles.matchAlertStrip}
        onPress={onOpenMatchAlert}
        accessibilityRole="button"
        accessibilityLabel="Set up Match Alert for new listings"
      >
        <View style={styles.matchAlertLeft}>
          <Ionicons
            name="notifications-outline"
            size={16}
            color={Palette.primary.forestGreen}
          />
          <Text style={styles.matchAlertLabel}>New listing alerts</Text>
        </View>
        <View style={styles.matchAlertRight}>
          <Text style={styles.matchAlertAction}>Set up</Text>
          <Ionicons
            name="chevron-forward"
            size={14}
            color={Palette.primary.forestGreen}
          />
        </View>
      </TouchableOpacity>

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
                style={styles.modalCloseBtn}
                onPress={() => setCategoryModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Close category selector"
              >
                <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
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
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Ionicons
                      name={opt.icon as any}
                      size={18}
                      color={isSelected ? Palette.primary.forestGreen : Palette.neutrals.ash}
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
                        color={Palette.primary.forestGreen}
                        style={styles.checkIcon}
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
    paddingTop: SpacingScale.xs,
    paddingBottom: SpacingScale.sm,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  scrollContent: {
    paddingLeft: SpacingScale.md,
    paddingRight: SpacingScale.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  chip: {
    minHeight: 40,
    borderRadius: Radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    gap: 6,
  },
  chipActive: {
    backgroundColor: Palette.primary.forestGreen,
    borderWidth: 1,
    borderColor: Palette.primary.forestGreen,
  },
  chipNeutral: {
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
  },
  chipText: {
    ...Typography.bodyS,
    fontSize: 13,
  },
  chipTextActive: {
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  chipTextInactive: {
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  resetChip: {
    minHeight: 40,
    borderRadius: Radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: Surface.tint,
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 4,
  },
  resetChipText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.primary.forestGreen,
  },
  badgeCountContainer: {
    minWidth: 18,
    height: 18,
    borderRadius: Radii.pill,
    paddingHorizontal: 5,
    backgroundColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeCountText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 10,
    color: Palette.primary.forestGreen,
  },
  matchAlertStrip: {
    marginHorizontal: SpacingScale.md,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Surface.canvas,
    borderWidth: 1,
    borderColor: Surface.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  matchAlertLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    flex: 1,
    minWidth: 0,
  },
  matchAlertLabel: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.ink,
    flexShrink: 1,
  },
  matchAlertRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    flexShrink: 0,
  },
  matchAlertAction: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.primary.forestGreen,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.lg,
  },
  dropdownModalContent: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SpacingScale.md,
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  modalTitle: {
    ...Typography.h4,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  modalCloseBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -SpacingScale.sm,
  },
  modalScroll: {
    maxHeight: 360,
  },
  categoryOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    paddingVertical: SpacingScale.sm,
    paddingHorizontal: SpacingScale.sm,
    borderRadius: Radii.md,
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.xs,
  },
  categoryOptionItemSelected: {
    backgroundColor: Surface.tint,
  },
  categoryOptionText: {
    ...Typography.bodyM,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
  },
  categoryOptionTextSelected: {
    fontFamily: 'P700',
    color: Palette.primary.forestGreen,
  },
  checkIcon: {
    marginLeft: 'auto',
  },
});
