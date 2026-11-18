import { LocationPicker } from '@/components/ui/location-picker';
import { getAmenitiesForCategory } from '@/constants/propertyAmenities';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useLocationPicker } from '@/hooks/useLocationPicker';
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
}

export const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  onClose,
  filters,
  onApplyFilters,
  onResetFilters,
  matchingCount = 0,
}) => {
  const normalizedState = filters.state && filters.state !== 'all' ? filters.state : '';
  const normalizedLga = filters.lga && filters.lga !== 'all' ? filters.lga : '';
  const [localFilters, setLocalFilters] = React.useState<FilterState>({
    ...filters,
    state: normalizedState,
    lga: normalizedLga,
  });
  const [prevProps, setPrevProps] = React.useState({ filters, visible });
  if (prevProps.filters !== filters || prevProps.visible !== visible) {
    setPrevProps({ filters, visible });
    setLocalFilters({
      ...filters,
      state: normalizedState,
      lga: normalizedLga,
    });
  }

  const locationPicker = useLocationPicker(normalizedState);

  React.useEffect(() => {
    const s = filters.state && filters.state !== 'all' ? filters.state : '';
    const l = filters.lga && filters.lga !== 'all' ? filters.lga : '';
    locationPicker.setStateName(s);
    locationPicker.setLga(l);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, visible]);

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
    { label: 'Under ₦50k', value: 'under50k' },
    { label: '₦50k - ₦200k', value: '50k-200k' },
    { label: 'Above ₦200k', value: 'above200k' },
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
      lga: localFilters.lga || '',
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
      lga: '',
      amenities: [],
    };
    locationPicker.setStateName('');
    locationPicker.setLga('');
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
            <TouchableOpacity
              onPress={handleReset}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Reset all filters"
            >
              <Text style={styles.resetText}>Reset All</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Location (State & LGA) Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeaderRow}>
                <Ionicons
                  name="location-outline"
                  size={18}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.sectionTitle}>Location (State & LGA)</Text>
                {(Boolean(localFilters.state && localFilters.state !== 'all') || Boolean(localFilters.lga && localFilters.lga !== 'all')) ? (
                  <TouchableOpacity
                    onPress={() => {
                      locationPicker.setStateName('');
                      locationPicker.setLga('');
                      setLocalFilters((prev) => ({ ...prev, state: '', lga: '' }));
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
                        lga: '',
                      }));
                    }}
                  />
                  {localFilters.state && localFilters.state !== 'all' ? (
                    <TouchableOpacity
                      onPress={() => {
                        locationPicker.setStateName('');
                        locationPicker.setLga('');
                        setLocalFilters((prev) => ({ ...prev, state: '', lga: '' }));
                      }}
                      style={styles.inlineClearBtn}
                    >
                      <Ionicons name="close-circle-outline" size={14} color="#6B7280" />
                      <Text style={styles.inlineClearText}>Clear State</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                <View>
                  <LocationPicker
                    label="Local Government Area (LGA)"
                    placeholder={
                      localFilters.state && localFilters.state !== 'all'
                        ? 'Select LGA'
                        : 'Select a state first'
                    }
                    value={localFilters.lga && localFilters.lga !== 'all' ? localFilters.lga : ''}
                    options={locationPicker.lgasList}
                    isLoading={locationPicker.isLoadingLgas}
                    onSelect={(selected) => {
                      locationPicker.setLga(selected);
                      setLocalFilters((prev) => ({
                        ...prev,
                        lga: selected,
                      }));
                    }}
                  />
                  {localFilters.lga && localFilters.lga !== 'all' ? (
                    <TouchableOpacity
                      onPress={() => {
                        locationPicker.setLga('');
                        setLocalFilters((prev) => ({ ...prev, lga: '' }));
                      }}
                      style={styles.inlineClearBtn}
                    >
                      <Ionicons name="close-circle-outline" size={14} color="#6B7280" />
                      <Text style={styles.inlineClearText}>Clear LGA</Text>
                    </TouchableOpacity>
                  ) : null}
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
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.applyButton}
              onPress={handleApply}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={`Show ${matchingCount} Properties`}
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
    maxHeight: '86%',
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
  inlineClearBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  inlineClearText: {
    ...Typography.bodyS,
    color: '#6B7280',
    fontSize: 12,
  },
});
