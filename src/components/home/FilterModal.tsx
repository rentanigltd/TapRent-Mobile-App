import { LocationPicker } from '@/components/ui/location-picker';
import { getAmenitiesForCategory } from '@/constants/propertyAmenities';
import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export type PriceOption = 'all' | 'under200k' | 'under500k' | 'above500k';
export type TypeOption = 'all' | 'For Rent' | 'For Sale';
export type CategoryOption =
  | 'all'
  | 'House'
  | 'Land'
  | 'Apartment'
  | 'Duplex'
  | 'Commercial'
  | 'Office'
  | 'Warehouse'
  | 'Estate'
  | 'Others';
export type BedroomOption = 'all' | '1' | '2' | '3+' | '4+';
export type BathroomOption = 'all' | '1' | '2' | '3+';

export interface FilterState {
  price: PriceOption;
  type: TypeOption;
  category: CategoryOption;
  bedrooms: BedroomOption;
  bathrooms: BathroomOption;
  state?: string;
  city?: string;
  lga?: string;
  amenities?: string[];
}

export const AMENITIES_OPTIONS = [
  'Furnished',
  'Fenced Compound',
  'Parking',
  'Parking Space',
  'Swimming Pool',
  'Gym',
  '24/7 Security',
  'Backup Generator',
  'Borehole Water',
  'Fitted Kitchen',
];

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: FilterState;
  onApplyFilters: (newFilters: FilterState) => void;
  onResetFilters: () => void;
  initialTab?: 'all' | 'type' | 'category';
  matchingCount?: number;
  computeMatchingCount?: (draftFilters: FilterState) => number;
}

export const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  filters,
  onApplyFilters,
  onResetFilters,
  matchingCount = 0,
  computeMatchingCount,
}) => {
  const insets = useSafeAreaInsets();
  const normalizedState = filters.state && filters.state !== 'all' ? filters.state : '';
  const normalizedCity = filters.city && filters.city !== 'all' ? filters.city : '';
  const [localFilters, setLocalFilters] = React.useState<FilterState>({
    ...filters,
    state: normalizedState,
    city: normalizedCity,
    lga: '',
  });
  const [prevProps, setPrevProps] = React.useState({ filters, visible });
  if (prevProps.filters !== filters || prevProps.visible !== visible) {
    setPrevProps({ filters, visible });
    setLocalFilters({
      ...filters,
      state: normalizedState,
      city: normalizedCity,
      lga: '',
    });
  }

  const locationPicker = useLocationPicker(normalizedState);

  React.useEffect(() => {
    const s = filters.state && filters.state !== 'all' ? filters.state : '';
    locationPicker.setStateName(s);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, visible]);

  const liveMatchingCount = React.useMemo(() => {
    if (typeof computeMatchingCount === 'function') {
      return computeMatchingCount(localFilters);
    }
    return matchingCount;
  }, [computeMatchingCount, localFilters, matchingCount]);

  const dynamicAmenities = React.useMemo(
    () => getAmenitiesForCategory(localFilters.category),
    [localFilters.category]
  );

  const typeOptions: { label: string; value: TypeOption }[] = [
    { label: 'All (Rent & Sale)', value: 'all' },
    { label: 'For Rent', value: 'For Rent' },
    { label: 'For Sale', value: 'For Sale' },
  ];

  const categoryOptions: { label: string; value: CategoryOption }[] = [
    { label: 'All Categories', value: 'all' },
    { label: 'House', value: 'House' },
    { label: 'Land', value: 'Land' },
    { label: 'Apartment', value: 'Apartment' },
    { label: 'Duplex', value: 'Duplex' },
    { label: 'Commercial', value: 'Commercial' },
    { label: 'Office', value: 'Office' },
    { label: 'Warehouse', value: 'Warehouse' },
    { label: 'Estate', value: 'Estate' },
    { label: 'Others', value: 'Others' },
  ];

  const priceOptions: { label: string; value: PriceOption }[] = [
    { label: 'All Prices', value: 'all' },
    { label: 'Under ₦200k', value: 'under200k' },
    { label: 'Under ₦500k', value: 'under500k' },
    { label: 'Above ₦500k', value: 'above500k' },
  ];

  const bedroomOptions: { label: string; value: BedroomOption }[] = [
    { label: 'Any Beds', value: 'all' },
    { label: '1 Bed', value: '1' },
    { label: '2 Beds', value: '2' },
    { label: '3+ Beds', value: '3+' },
    { label: '4+ Beds', value: '4+' },
  ];

  const bathroomOptions: { label: string; value: BathroomOption }[] = [
    { label: 'Any Baths', value: 'all' },
    { label: '1 Bath', value: '1' },
    { label: '2 Baths', value: '2' },
    { label: '3+ Baths', value: '3+' },
  ];

  const handleApply = () => {
    onApplyFilters({
      ...localFilters,
      state: localFilters.state || '',
      city: (localFilters.city || '').trim(),
      lga: '',
    });
    onClose();
  };

  const handleReset = () => {
    const resetState: FilterState = {
      price: 'all',
      type: 'all',
      category: 'all',
      bedrooms: 'all',
      bathrooms: 'all',
      state: '',
      city: '',
      lga: '',
      amenities: [],
    };
    locationPicker.setStateName('');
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
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Close filters"
            >
              <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
            </TouchableOpacity>
            <Text style={styles.headerTitle} accessibilityRole="header">
              Filter Properties
            </Text>
            <TouchableOpacity
              onPress={handleReset}
              style={styles.resetBtn}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Reset all filters"
            >
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Location (State & City) Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons
                  name="location-outline"
                  size={18}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.sectionTitle}>Location (State & City)</Text>
                {(Boolean(localFilters.state && localFilters.state !== 'all') || Boolean(localFilters.city && localFilters.city.trim())) ? (
                  <TouchableOpacity
                    onPress={() => {
                      locationPicker.setStateName('');
                      setLocalFilters((prev) => ({ ...prev, state: '', city: '', lga: '' }));
                    }}
                    style={{ marginLeft: 'auto' }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel="Clear location filter"
                  >
                    <Text style={styles.resetText}>Clear</Text>
                  </TouchableOpacity>
                ) : null}
              </View>

              <View style={{ gap: 10, marginTop: 4 }}>
                <View>
                  <LocationPicker
                    label="State"
                    placeholder="All States (Nigeria)"
                    value={localFilters.state && localFilters.state !== 'all' ? localFilters.state : ''}
                    options={locationPicker.statesList}
                    isLoading={locationPicker.isLoadingStates}
                    onSelect={(selected) => {
                      locationPicker.handleStateSelect(selected);
                      setLocalFilters((prev) => ({
                        ...prev,
                        state: selected,
                      }));
                    }}
                  />
                  {localFilters.state && localFilters.state !== 'all' ? (
                    <TouchableOpacity
                      onPress={() => {
                        locationPicker.setStateName('');
                        setLocalFilters((prev) => ({ ...prev, state: '' }));
                      }}
                      style={styles.inlineClearBtn}
                    >
                      <Ionicons name="close-circle-outline" size={14} color="#6B7280" />
                      <Text style={styles.inlineClearText}>Clear State</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                <View>
                  <Text style={styles.cityLabel}>City</Text>
                  <View style={styles.cityInputWrapper}>
                    <Ionicons name="business-outline" size={16} color={Palette.primary.darkGreen} />
                    <TextInput
                      style={styles.cityInput}
                      value={localFilters.city || ''}
                      onChangeText={(text) =>
                        setLocalFilters((prev) => ({
                          ...prev,
                          city: text,
                        }))
                      }
                      placeholder="Enter city (e.g. Lekki, Ikeja, Wuse)"
                      placeholderTextColor="#9CA3AF"
                      returnKeyType="done"
                    />
                    {Boolean(localFilters.city && localFilters.city.trim()) ? (
                      <TouchableOpacity
                        onPress={() => setLocalFilters((prev) => ({ ...prev, city: '' }))}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Ionicons name="close-circle" size={16} color="#9CA3AF" />
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              </View>
            </View>
            {/* Listing Type Section (For Rent vs For Sale) */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons
                  name="swap-horizontal-outline"
                  size={18}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.sectionTitle}>Listing Type</Text>
              </View>
              <View style={styles.chipsWrap}>
                {typeOptions.map((opt) => {
                  const isSelected = localFilters.type === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      onPress={() =>
                        setLocalFilters((prev) => ({ ...prev, type: opt.value }))
                      }
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityLabel={`${opt.label}${isSelected ? ', selected' : ''}`}
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          isSelected && styles.chipTextActive,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Property Category Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons
                  name="grid-outline"
                  size={18}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.sectionTitle}>Property Category</Text>
              </View>
              <View style={styles.chipsWrap}>
                {categoryOptions.map((opt) => {
                  const isSelected = localFilters.category === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      onPress={() =>
                        setLocalFilters((prev) => ({
                          ...prev,
                          category: opt.value,
                        }))
                      }
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityLabel={`${opt.label}${isSelected ? ', selected' : ''}`}
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          isSelected && styles.chipTextActive,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Price Range Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons
                  name="pricetag-outline"
                  size={18}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.sectionTitle}>Price Range</Text>
              </View>
              <View style={styles.chipsWrap}>
                {priceOptions.map((opt) => {
                  const isSelected = localFilters.price === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      onPress={() =>
                        setLocalFilters((prev) => ({ ...prev, price: opt.value }))
                      }
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityLabel={`${opt.label}${isSelected ? ', selected' : ''}`}
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          isSelected && styles.chipTextActive,
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Bedrooms & Bathrooms Sections (Hidden for Land) */}
            {localFilters.category !== 'Land' && (
              <>
                {/* Bedrooms Section */}
                <View style={styles.section}>
                  <View style={styles.sectionHeaderRow}>
                    <Ionicons
                      name="bed-outline"
                      size={18}
                      color={Palette.primary.darkGreen}
                    />
                    <Text style={styles.sectionTitle}>Bedrooms</Text>
                  </View>
                  <View style={styles.chipsWrap}>
                    {bedroomOptions.map((opt) => {
                      const isSelected = localFilters.bedrooms === opt.value;
                      return (
                        <TouchableOpacity
                          key={opt.value}
                          style={[styles.chip, isSelected && styles.chipActive]}
                          onPress={() =>
                            setLocalFilters((prev) => ({
                              ...prev,
                              bedrooms: opt.value,
                            }))
                          }
                          activeOpacity={0.8}
                          accessibilityRole="button"
                          accessibilityLabel={`${opt.label}${isSelected ? ', selected' : ''}`}
                          accessibilityState={{ selected: isSelected }}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              isSelected && styles.chipTextActive,
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                {/* Bathrooms Section */}
                <View style={styles.section}>
                  <View style={styles.sectionHeaderRow}>
                    <Ionicons
                      name="water-outline"
                      size={18}
                      color={Palette.primary.darkGreen}
                    />
                    <Text style={styles.sectionTitle}>Bathrooms</Text>
                  </View>
                  <View style={styles.chipsWrap}>
                    {bathroomOptions.map((opt) => {
                      const isSelected = localFilters.bathrooms === opt.value;
                      return (
                        <TouchableOpacity
                          key={opt.value}
                          style={[styles.chip, isSelected && styles.chipActive]}
                          onPress={() =>
                            setLocalFilters((prev) => ({
                              ...prev,
                              bathrooms: opt.value,
                            }))
                          }
                          activeOpacity={0.8}
                          accessibilityRole="button"
                          accessibilityLabel={`${opt.label}${isSelected ? ', selected' : ''}`}
                          accessibilityState={{ selected: isSelected }}
                        >
                          <Text
                            style={[
                              styles.chipText,
                              isSelected && styles.chipTextActive,
                            ]}
                          >
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </>
            )}

            {/* Amenities Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={18}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.sectionTitle}>Amenities & Features</Text>
              </View>
              <View style={styles.chipsWrap}>
                {dynamicAmenities.map((item) => {
                  const isSelected = (localFilters.amenities || []).includes(item);
                  return (
                    <TouchableOpacity
                      key={item}
                      style={[styles.chip, isSelected && styles.chipActive]}
                      onPress={() => {
                        const current = localFilters.amenities || [];
                        const next = current.includes(item)
                          ? current.filter((x) => x !== item)
                          : [...current, item];
                        setLocalFilters((prev) => ({
                          ...prev,
                          amenities: next,
                        }));
                      }}
                      activeOpacity={0.8}
                      accessibilityRole="button"
                      accessibilityLabel={`${item}${isSelected ? ', selected' : ''}`}
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          isSelected && styles.chipTextActive,
                        ]}
                      >
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          </ScrollView>

          {/* Footer Apply Button */}
          <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, SpacingScale.md) }]}>
            <TouchableOpacity
              style={styles.applyButton}
              onPress={handleApply}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={`Show ${liveMatchingCount} ${liveMatchingCount === 1 ? 'Property' : 'Properties'}`}
            >
              <Text style={styles.applyButtonText}>
                Show {liveMatchingCount} {liveMatchingCount === 1 ? 'Property' : 'Properties'}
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
    backgroundColor: Surface.card,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '88%',
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Surface.inputBorder,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 6,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  closeBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h4,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  resetBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.xs,
  },
  resetText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.md,
    paddingBottom: SpacingScale.md,
  },
  section: {
    marginBottom: SpacingScale.lg,
    paddingBottom: SpacingScale.lg,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: SpacingScale.sm,
  },
  sectionTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
  },
  chip: {
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: Palette.primary.forestGreen,
    borderColor: Palette.primary.forestGreen,
  },
  chipText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    fontSize: 13,
  },
  chipTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P600',
  },
  footer: {
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
    backgroundColor: Surface.card,
  },
  applyButton: {
    backgroundColor: Palette.primary.forestGreen,
    minHeight: 48,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  inlineClearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    alignSelf: 'flex-end',
  },
  inlineClearText: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  cityLabel: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: 6,
  },
  cityInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: Radii.md,
    paddingHorizontal: 12,
    minHeight: 46,
  },
  cityInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    paddingVertical: 10,
  },
});
