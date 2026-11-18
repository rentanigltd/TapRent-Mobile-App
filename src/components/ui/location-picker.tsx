import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface LocationPickerProps {
  label: string;
  placeholder?: string;
  value: string;
  options?: string[];
  isLoading?: boolean;
  onSelect: (selected: string) => void;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  label,
  placeholder = 'Select option',
  value,
  options = [],
  isLoading = false,
  onSelect,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const safeOptions = useMemo(() => {
    return Array.isArray(options) ? options : [];
  }, [options]);

  const filteredOptions = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return safeOptions;
    return safeOptions.filter(
      (item) => typeof item === 'string' && item.toLowerCase().includes(q)
    );
  }, [safeOptions, searchQuery]);

  const handleSelectOption = (item: string) => {
    console.log(`[LocationPicker] Selected ${label}:`, item);
    try {
      onSelect(item);
    } catch (err) {
      console.error(`[LocationPicker] Error in onSelect for ${label}:`, err);
    }
    setIsExpanded(false);
    setSearchQuery('');
  };

  const handleToggle = () => {
    console.log(`[LocationPicker] Toggled ${label}. New state:`, !isExpanded);
    setIsExpanded((prev) => !prev);
    if (!isExpanded) {
      setSearchQuery('');
    }
  };

  return (
    <View style={styles.container}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <TouchableOpacity
        style={[styles.pickerBox, isExpanded && styles.pickerBoxActive]}
        activeOpacity={0.8}
        onPress={handleToggle}
      >
        <Text
          style={[styles.valueText, !value && styles.placeholderText]}
          numberOfLines={1}
        >
          {value || placeholder}
        </Text>

        {isLoading ? (
          <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
        ) : (
          <Ionicons
            name={isExpanded ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={isExpanded ? Palette.primary.darkGreen : Palette.neutrals.ink}
          />
        )}
      </TouchableOpacity>

      {/* Inline Dropdown Panel */}
      {isExpanded && (
        <View style={styles.dropdownContainer}>
          {/* Search Field */}
          <View style={styles.searchBox}>
            <Ionicons name="search" size={16} color={Palette.neutrals.ash} />
            <TextInput
              style={styles.searchInput}
              placeholder={`Search ${label || 'options'}...`}
              placeholderTextColor={Palette.neutrals.ash}
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoCapitalize="none"
              autoCorrect={false}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={16} color={Palette.neutrals.ash} />
              </TouchableOpacity>
            )}
          </View>

          {/* Options List */}
          <ScrollView
            style={styles.optionsList}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={true}
            keyboardShouldPersistTaps="handled"
          >
            {isLoading ? (
              <View style={styles.centerContainer}>
                <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                <Text style={styles.loadingText}>Loading options...</Text>
              </View>
            ) : filteredOptions.length > 0 ? (
              filteredOptions.map((item, index) => {
                const isSelected = item === value;
                return (
                  <TouchableOpacity
                    key={`${item}-${index}`}
                    style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                    onPress={() => handleSelectOption(item)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[styles.optionText, isSelected && styles.optionTextSelected]}
                      numberOfLines={1}
                    >
                      {item}
                    </Text>
                    {isSelected && (
                      <Ionicons
                        name="checkmark-circle"
                        size={18}
                        color={Palette.primary.darkGreen}
                      />
                    )}
                  </TouchableOpacity>
                );
              })
            ) : (
              <View style={styles.centerContainer}>
                <Text style={styles.emptyText}>No matching locations</Text>
              </View>
            )}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  pickerBox: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerBoxActive: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.neutrals.white,
  },
  valueText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    fontSize: 13,
    flex: 1,
    marginRight: 8,
  },
  placeholderText: {
    color: Palette.neutrals.ash,
  },
  dropdownContainer: {
    marginTop: 6,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 36,
    marginBottom: 6,
    gap: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    paddingVertical: 0,
  },
  optionsList: {
    maxHeight: 200,
  },
  optionRow: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionRowSelected: {
    backgroundColor: Palette.primary.paleGreen,
  },
  optionText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    fontSize: 13,
    flex: 1,
  },
  optionTextSelected: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  centerContainer: {
    paddingVertical: SpacingScale.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  loadingText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  emptyText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
});
