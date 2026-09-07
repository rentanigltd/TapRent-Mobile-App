import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export type PriceOption = 'all' | 'under50k' | '50k-200k' | 'above200k';
export type TypeOption = 'all' | 'Self-con' | 'Apartment' | 'Bungalow' | 'Villa' | 'Multi-Family';
export type BedroomOption = 'all' | '1' | '2' | '3+';

export interface FilterState {
  price: PriceOption;
  type: TypeOption;
  bedrooms: BedroomOption;
}

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterState;
  onApplyFilters: (newFilters: FilterState) => void;
  onResetFilters: () => void;
  matchingCount?: number;
}

export const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  filters,
  onApplyFilters,
  onResetFilters,
  matchingCount = 0,
}) => {
  const [localFilters, setLocalFilters] = React.useState<FilterState>(filters);

  React.useEffect(() => {
    setLocalFilters(filters);
  }, [filters, visible]);

  const priceOptions: { label: string; value: PriceOption }[] = [
    { label: 'All Prices', value: 'all' },
    { label: 'Under ₦50k', value: 'under50k' },
    { label: '₦50k - ₦200k', value: '50k-200k' },
    { label: 'Above ₦200k', value: 'above200k' },
  ];

  const typeOptions: { label: string; value: TypeOption }[] = [
    { label: 'All Types', value: 'all' },
    { label: 'Self-con', value: 'Self-con' },
    { label: 'Apartment', value: 'Apartment' },
    { label: 'Bungalow', value: 'Bungalow' },
    { label: 'Villa', value: 'Villa' },
    { label: 'Multi-Family', value: 'Multi-Family' },
  ];

  const bedroomOptions: { label: string; value: BedroomOption }[] = [
    { label: 'Any', value: 'all' },
    { label: '1 Bed', value: '1' },
    { label: '2 Beds', value: '2' },
    { label: '3+ Beds', value: '3+' },
  ];

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  const handleReset = () => {
    const resetState: FilterState = { price: 'all', type: 'all', bedrooms: 'all' };
    setLocalFilters(resetState);
    onResetFilters();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={styles.sheetContainer}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Header handle & Title */}
          <View style={styles.handleBar} />
          
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle}>Filter Properties</Text>
            <TouchableOpacity onPress={handleReset} activeOpacity={0.7}>
              <Text style={styles.resetText}>Reset All</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Price Range Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons name="pricetag-outline" size={18} color={Palette.primary.darkGreen} />
                <Text style={styles.sectionTitle}>Price Range</Text>
              </View>
              <View style={styles.chipsWrap}>
                {priceOptions.map((opt) => {
                  const isSelected = localFilters.price === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      onPress={() => setLocalFilters((prev) => ({ ...prev, price: opt.value }))}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Property Type Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons name="home-outline" size={18} color={Palette.primary.darkGreen} />
                <Text style={styles.sectionTitle}>Property Type</Text>
              </View>
              <View style={styles.chipsWrap}>
                {typeOptions.map((opt) => {
                  const isSelected = localFilters.type === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      onPress={() => setLocalFilters((prev) => ({ ...prev, type: opt.value }))}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Bedrooms Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons name="bed-outline" size={18} color={Palette.primary.darkGreen} />
                <Text style={styles.sectionTitle}>Bedrooms</Text>
              </View>
              <View style={styles.chipsWrap}>
                {bedroomOptions.map((opt) => {
                  const isSelected = localFilters.bedrooms === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      onPress={() => setLocalFilters((prev) => ({ ...prev, bedrooms: opt.value }))}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextActive]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Footer Apply Button */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.applyButton}
              onPress={handleApply}
              activeOpacity={0.85}
            >
              <Text style={styles.applyButtonText}>
                Show {matchingCount} Properties
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '82%',
    paddingBottom: 24,
  },
  handleBar: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#D1D5DB',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.lg,
    paddingBottom: SpacingScale.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  resetText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.md,
  },
  section: {
    marginBottom: SpacingScale.xl,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: SpacingScale.sm,
  },
  sectionTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  chipText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    fontSize: 13,
  },
  chipTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P600',
  },
  footer: {
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.sm,
  },
  applyButton: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
