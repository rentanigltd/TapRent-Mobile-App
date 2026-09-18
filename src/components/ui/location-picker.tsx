import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    KeyboardAvoidingView,
    Modal,
    Platform,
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
  options: string[];
  isLoading?: boolean;
  onSelect: (selected: string) => void;
}

export const LocationPicker: React.FC<LocationPickerProps> = ({
  label,
  placeholder = 'Select option',
  value,
  options,
  isLoading = false,
  onSelect,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOptions = options.filter((item) =>
    item.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  const handleSelectOption = (item: string) => {
    onSelect(item);
    setModalVisible(false);
    setSearchQuery('');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={styles.pickerBox}
        activeOpacity={0.8}
        onPress={() => setModalVisible(true)}
      >
        <Text style={[styles.valueText, !value && styles.placeholderText]}>
          {value || placeholder}
        </Text>
        {isLoading ? (
          <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
        ) : (
          <Ionicons name="chevron-down" size={18} color={Palette.neutrals.ink} />
        )}
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.keyboardContainer}
          >
            <View style={styles.modalSheet} onStartShouldSetResponder={() => true}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>{label}</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
                </TouchableOpacity>
              </View>

              <View style={styles.searchBox}>
                <Ionicons name="search" size={18} color={Palette.neutrals.ash} />
                <TextInput
                  style={styles.searchInput}
                  placeholder={`Search ${label}...`}
                  placeholderTextColor={Palette.neutrals.ash}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>

              <ScrollView
                style={styles.optionsList}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {isLoading ? (
                  <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
                  </View>
                ) : filteredOptions.length > 0 ? (
                  filteredOptions.map((item, index) => {
                    const isSelected = item === value;
                    return (
                      <TouchableOpacity
                        key={index}
                        style={[styles.optionRow, isSelected && styles.optionRowSelected]}
                        onPress={() => handleSelectOption(item)}
                      >
                        <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                          {item}
                        </Text>
                        {isSelected && (
                          <Ionicons name="checkmark" size={18} color={Palette.primary.darkGreen} />
                        )}
                      </TouchableOpacity>
                    );
                  })
                ) : (
                  <View style={styles.centerContainer}>
                    <Text style={styles.emptyText}>No matching options found</Text>
                  </View>
                )}
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal>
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
  valueText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    fontSize: 13,
  },
  placeholderText: {
    color: Palette.neutrals.ash,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  keyboardContainer: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: '75%',
    padding: SpacingScale.md,
    paddingBottom: Platform.OS === 'ios' ? 30 : SpacingScale.md,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.md,
  },
  sheetTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 40,
    marginBottom: SpacingScale.md,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  optionsList: {
    maxHeight: 350,
  },
  optionRow: {
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionRowSelected: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 8,
  },
  optionText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  optionTextSelected: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  centerContainer: {
    paddingVertical: SpacingScale.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
});
