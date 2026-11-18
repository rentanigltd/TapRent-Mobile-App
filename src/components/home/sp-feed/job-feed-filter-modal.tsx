import { LocationPicker } from '@/components/ui/location-picker';
import { Palette } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import {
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

interface FilterLocationProps {
  stateName: string;
  lga: string;
  statesList: string[];
  lgasList: string[];
  isLoadingStates: boolean;
  isLoadingLgas: boolean;
  handleStateSelect: (state: string) => void;
  setLga: (lga: string) => void;
}

interface JobFeedFilterModalProps {
  visible: boolean;
  keyboardHeight: number;
  maxSheetHeight: number;
  filterLocation: FilterLocationProps;
  filterCity: string;
  minBudget: string;
  maxBudget: string;
  onCityChange: (value: string) => void;
  onMinBudgetChange: (value: string) => void;
  onMaxBudgetChange: (value: string) => void;
  onClose: () => void;
  onReset: () => void;
}

export function JobFeedFilterModal({
  visible,
  keyboardHeight,
  maxSheetHeight,
  filterLocation,
  filterCity,
  minBudget,
  maxBudget,
  onCityChange,
  onMinBudgetChange,
  onMaxBudgetChange,
  onClose,
  onReset,
}: JobFeedFilterModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={[
          styles.modalOverlay,
          Platform.OS === 'android' &&
          keyboardHeight > 0 && { paddingBottom: keyboardHeight },
        ]}
        activeOpacity={1}
        onPress={onClose}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
        >
          <View
            style={[styles.filterModalCard, { maxHeight: maxSheetHeight }]}
            onStartShouldSetResponder={() => true}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.filterModalScrollContent}
            >
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Filter Job Leads</Text>
                <TouchableOpacity
                  onPress={onClose}
                >
                  <Ionicons name="close" size={22} color="#4B5563" />
                </TouchableOpacity>
              </View>

              <View style={{ marginBottom: 12 }}>
                <LocationPicker
                  label="State"
                  placeholder="All States"
                  value={filterLocation.stateName}
                  options={filterLocation.statesList}
                  isLoading={filterLocation.isLoadingStates}
                  onSelect={filterLocation.handleStateSelect}
                />
              </View>

              <View style={{ marginBottom: 12 }}>
                <LocationPicker
                  label="LGA (Local Government Area)"
                  placeholder="All LGAs"
                  value={filterLocation.lga}
                  options={filterLocation.lgasList}
                  isLoading={filterLocation.isLoadingLgas}
                  onSelect={filterLocation.setLga}
                />
              </View>

              <Text style={styles.fieldLabel}>City / Neighborhood</Text>
              <TextInput
                style={styles.inputField}
                placeholder="e.g. Lekki, Victoria Island, Yaba..."
                placeholderTextColor="#9CA3AF"
                value={filterCity}
                onChangeText={onCityChange}
              />

              <Text style={styles.fieldLabel}>Price / Budget Range (₦)</Text>
              <View style={styles.rangeRow}>
                <TextInput
                  style={[styles.inputField, { flex: 1 }]}
                  placeholder="Min ₦"
                  placeholderTextColor="#9CA3AF"
                  value={minBudget}
                  onChangeText={onMinBudgetChange}
                  keyboardType="numeric"
                />
                <Text style={{ alignSelf: 'center', color: '#9CA3AF' }}>-</Text>
                <TextInput
                  style={[styles.inputField, { flex: 1 }]}
                  placeholder="Max ₦"
                  placeholderTextColor="#9CA3AF"
                  value={maxBudget}
                  onChangeText={onMaxBudgetChange}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.modalActionButtons}>
                <TouchableOpacity
                  style={styles.resetModalBtn}
                  onPress={onReset}
                >
                  <Text style={styles.resetModalBtnText}>Reset</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.applyModalBtn}
                  onPress={onClose}
                >
                  <Text style={styles.applyModalBtnText}>Apply Filter</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </TouchableOpacity>
    </Modal>
  );
}

// Keep the original StyleSheet values for visual parity; a NativeWind migration
// is outside this presentation-only extraction.
const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  keyboardContainer: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  filterModalCard: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  filterModalScrollContent: {
    gap: 12,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  inputField: {
    height: 42,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  rangeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modalActionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  resetModalBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetModalBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: '#4B5563',
  },
  applyModalBtn: {
    flex: 1.5,
    height: 44,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyModalBtnText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
