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
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useCreateInspectionSlotsBatchMutation } from '@/services/landlordApi';
import { useToast } from '@omnitoast/native';

interface BatchInspectionSlotModalProps {
  visible: boolean;
  onClose: () => void;
  propertyId: string;
  propertyTitle?: string;
  onSuccess?: () => void;
}

const DURATION_OPTIONS = [15, 30, 45, 60];

const TIME_OPTIONS = [
  { label: '07:00 AM', value: '07:00' },
  { label: '07:30 AM', value: '07:30' },
  { label: '08:00 AM', value: '08:00' },
  { label: '08:30 AM', value: '08:30' },
  { label: '09:00 AM', value: '09:00' },
  { label: '09:30 AM', value: '09:30' },
  { label: '10:00 AM', value: '10:00' },
  { label: '10:30 AM', value: '10:30' },
  { label: '11:00 AM', value: '11:00' },
  { label: '11:30 AM', value: '11:30' },
  { label: '12:00 PM', value: '12:00' },
  { label: '12:30 PM', value: '12:30' },
  { label: '01:00 PM', value: '13:00' },
  { label: '01:30 PM', value: '13:30' },
  { label: '02:00 PM', value: '14:00' },
  { label: '02:30 PM', value: '14:30' },
  { label: '03:00 PM', value: '15:00' },
  { label: '03:30 PM', value: '15:30' },
  { label: '04:00 PM', value: '16:00' },
  { label: '04:30 PM', value: '16:30' },
  { label: '05:00 PM', value: '17:00' },
  { label: '05:30 PM', value: '17:30' },
  { label: '06:00 PM', value: '18:00' },
  { label: '06:30 PM', value: '18:30' },
  { label: '07:00 PM', value: '19:00' },
  { label: '07:30 PM', value: '19:30' },
  { label: '08:00 PM', value: '20:00' },
];

function getUpcomingDays(count = 14): { dateStr: string; displayStr: string; dateObj: Date }[] {
  const days: { dateStr: string; displayStr: string; dateObj: Date }[] = [];
  const start = new Date();
  start.setDate(start.getDate() + 1); // start tomorrow

  for (let i = 0; i < count; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;

    const weekday = d.toLocaleDateString(undefined, { weekday: 'short' });
    const month = d.toLocaleDateString(undefined, { month: 'short' });
    const displayStr = `${weekday}, ${d.getDate()} ${month}`;

    days.push({ dateStr, displayStr, dateObj: d });
  }

  return days;
}

export function BatchInspectionSlotModal({
  visible,
  onClose,
  propertyId,
  propertyTitle,
  onSuccess,
}: BatchInspectionSlotModalProps) {
  const { toast, modal } = useToast();
  const [createBatchSlots, { isLoading }] = useCreateInspectionSlotsBatchMutation();

  const upcomingDays = getUpcomingDays(14);

  const [date, setDate] = useState<string>(upcomingDays[0].dateStr);
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('17:00');
  const [slotDuration, setSlotDuration] = useState(30);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  const openPicker = (picker: 'date' | 'start' | 'end') => {
    setShowDatePicker((prev) => (picker === 'date' ? !prev : false));
    setShowStartTimePicker((prev) => (picker === 'start' ? !prev : false));
    setShowEndTimePicker((prev) => (picker === 'end' ? !prev : false));
  };

  const closeAllPickers = () => {
    setShowDatePicker(false);
    setShowStartTimePicker(false);
    setShowEndTimePicker(false);
  };

  const selectedDayItem = upcomingDays.find((d) => d.dateStr === date);
  const selectedDateLabel = selectedDayItem
    ? `${selectedDayItem.dateStr} (${selectedDayItem.displayStr})`
    : date;

  const getStartTimeLabel = () => {
    const found = TIME_OPTIONS.find((t) => t.value === startTime);
    return found ? found.label : startTime;
  };

  const getEndTimeLabel = () => {
    const found = TIME_OPTIONS.find((t) => t.value === endTime);
    return found ? found.label : endTime;
  };

  const handleSubmit = async () => {
    if (!date.trim()) {
      toast.error('Please select an inspection date');
      return;
    }

    if (endTime <= startTime) {
      toast.error('End time must be later than start time');
      return;
    }

    try {
      const res = await createBatchSlots({
        property_id: propertyId,
        body: {
          date: date.trim(),
          start_time: startTime.trim(),
          end_time: endTime.trim(),
          slot_duration_minutes: slotDuration,
          break_duration_minutes: 0,
        },
      }).unwrap();

      modal.success({
        title: "Success",
        message: res?.message || 'Inspection slots generated successfully!',
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      modal.error({
        title: "Error",
        message: err?.data?.message || err?.data?.error || 'Failed to generate inspection slots',
      });
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View style={styles.modalCard}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <View style={styles.headerTitleContainer}>
              <Ionicons name="calendar" size={22} color={Palette.primary.darkGreen} />
              <Text style={styles.modalTitle}>Batch Inspection Schedule</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={Palette.neutrals.ash} />
            </TouchableOpacity>
          </View>

          {propertyTitle ? (
            <Text style={styles.propertySubtitle} numberOfLines={1}>
              Property: {propertyTitle}
            </Text>
          ) : null}

          <ScrollView
            contentContainerStyle={styles.scrollBody}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Inspection Date Field */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Inspection Date</Text>
              <TouchableOpacity
                style={styles.inputWrapper}
                onPress={() => openPicker('date')}
                activeOpacity={0.8}
              >
                <Ionicons name="today-outline" size={18} color={Palette.primary.darkGreen} />
                <Text style={styles.inputText}>{selectedDateLabel}</Text>
                <Ionicons
                  name={showDatePicker ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={Palette.neutrals.ash}
                />
              </TouchableOpacity>

              {/* Date Chips Selector */}
              {showDatePicker && (
                <View style={styles.pickerBox}>
                  <Text style={styles.pickerBoxHeader}>Select Inspection Date</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.dateChipsContainer}
                  >
                    {upcomingDays.map((item) => {
                      const isActive = item.dateStr === date;
                      const weekday = item.dateObj.toLocaleDateString(undefined, { weekday: 'short' });
                      const dayNum = item.dateObj.getDate();
                      const month = item.dateObj.toLocaleDateString(undefined, { month: 'short' });

                      return (
                        <TouchableOpacity
                          key={item.dateStr}
                          style={[styles.dateCard, isActive && styles.dateCardActive]}
                          onPress={() => {
                            setDate(item.dateStr);
                            setShowDatePicker(false);
                          }}
                        >
                          <Text style={[styles.dateCardWeekday, isActive && styles.dateCardTextActive]}>
                            {weekday}
                          </Text>
                          <Text style={[styles.dateCardDay, isActive && styles.dateCardTextActive]}>
                            {dayNum}
                          </Text>
                          <Text style={[styles.dateCardMonth, isActive && styles.dateCardTextActive]}>
                            {month}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  {/* Manual Date Input Option */}
                  <View style={styles.manualInputRow}>
                    <Text style={styles.manualInputLabel}>Or enter date (YYYY-MM-DD):</Text>
                    <TextInput
                      style={styles.manualInput}
                      value={date}
                      onChangeText={setDate}
                      placeholder="YYYY-MM-DD"
                      placeholderTextColor={Palette.neutrals.ash}
                    />
                  </View>

                  <TouchableOpacity style={styles.doneBtn} onPress={closeAllPickers}>
                    <Text style={styles.doneBtnText}>Done</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Time Window (Start & End Time) */}
            <View style={styles.row}>
              {/* Start Time Field */}
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Start Time</Text>
                <TouchableOpacity
                  style={styles.inputWrapper}
                  onPress={() => openPicker('start')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
                  <Text style={styles.inputText}>{getStartTimeLabel()}</Text>
                  <Ionicons
                    name={showStartTimePicker ? 'chevron-up' : 'chevron-down'}
                    size={14}
                    color={Palette.neutrals.ash}
                  />
                </TouchableOpacity>
              </View>

              {/* End Time Field */}
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>End Time</Text>
                <TouchableOpacity
                  style={styles.inputWrapper}
                  onPress={() => openPicker('end')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
                  <Text style={styles.inputText}>{getEndTimeLabel()}</Text>
                  <Ionicons
                    name={showEndTimePicker ? 'chevron-up' : 'chevron-down'}
                    size={14}
                    color={Palette.neutrals.ash}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Expanded Start Time Selector Grid */}
            {showStartTimePicker && (
              <View style={styles.pickerBox}>
                <Text style={styles.pickerBoxHeader}>Select Start Time</Text>
                <ScrollView nestedScrollEnabled style={{ maxHeight: 180 }}>
                  <View style={styles.timeGrid}>
                    {TIME_OPTIONS.map((t) => {
                      const isActive = t.value === startTime;
                      return (
                        <TouchableOpacity
                          key={t.value}
                          style={[styles.timeChip, isActive && styles.timeChipActive]}
                          onPress={() => {
                            setStartTime(t.value);
                            setShowStartTimePicker(false);
                          }}
                        >
                          <Text style={[styles.timeChipText, isActive && styles.timeChipTextActive]}>
                            {t.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
                <TouchableOpacity style={styles.doneBtn} onPress={closeAllPickers}>
                  <Text style={styles.doneBtnText}>Done</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Expanded End Time Selector Grid */}
            {showEndTimePicker && (
              <View style={styles.pickerBox}>
                <Text style={styles.pickerBoxHeader}>Select End Time</Text>
                <ScrollView nestedScrollEnabled style={{ maxHeight: 180 }}>
                  <View style={styles.timeGrid}>
                    {TIME_OPTIONS.map((t) => {
                      const isActive = t.value === endTime;
                      return (
                        <TouchableOpacity
                          key={t.value}
                          style={[styles.timeChip, isActive && styles.timeChipActive]}
                          onPress={() => {
                            setEndTime(t.value);
                            setShowEndTimePicker(false);
                          }}
                        >
                          <Text style={[styles.timeChipText, isActive && styles.timeChipTextActive]}>
                            {t.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
                <TouchableOpacity style={styles.doneBtn} onPress={closeAllPickers}>
                  <Text style={styles.doneBtnText}>Done</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Slot Duration Selector */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Slot Duration (Minutes)</Text>
              <View style={styles.optionsRow}>
                {DURATION_OPTIONS.map((mins) => (
                  <TouchableOpacity
                    key={mins}
                    style={[
                      styles.optionChip,
                      slotDuration === mins && styles.optionChipActive,
                    ]}
                    onPress={() => setSlotDuration(mins)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        slotDuration === mins && styles.chipTextActive,
                      ]}
                    >
                      {mins} mins
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Information Banner */}
            <View style={styles.infoBanner}>
              <Ionicons name="information-circle-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.infoBannerText}>
                Generates repeating time slots between {startTime} and {endTime} for prospective tenant bookings.
              </Text>
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose} activeOpacity={0.8}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.submitBtn, isLoading && styles.disabledBtn]}
              onPress={handleSubmit}
              disabled={isLoading}
              activeOpacity={0.85}
            >
              {isLoading ? (
                <ActivityIndicator color={Palette.neutrals.white} />
              ) : (
                <Text style={styles.submitBtnText}>Generate Slots</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: SpacingScale.lg,
    maxHeight: '88%',
    gap: SpacingScale.md,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 18,
  },
  closeBtn: {
    padding: 4,
  },
  propertySubtitle: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    marginTop: -8,
  },
  scrollBody: {
    flexGrow: 1,
    gap: SpacingScale.md,
  },
  fieldGroup: {
    gap: 6,
  },
  label: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    paddingHorizontal: 12,
    height: 46,
    gap: 8,
  },
  inputText: {
    flex: 1,
    ...Typography.bodyM,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    fontSize: 13,
  },
  pickerBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 12,
    marginTop: 4,
    gap: 10,
  },
  pickerBoxHeader: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  dateChipsContainer: {
    gap: 8,
    paddingVertical: 4,
  },
  dateCard: {
    width: 60,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  dateCardActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  dateCardWeekday: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 10,
    color: Palette.neutrals.ash,
    textTransform: 'uppercase',
  },
  dateCardDay: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginVertical: -2,
  },
  dateCardMonth: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 10,
    color: Palette.neutrals.ash,
  },
  dateCardTextActive: {
    color: '#FFFFFF',
  },
  manualInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  manualInputLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  manualInput: {
    flex: 1,
    height: 36,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 8,
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  timeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeChip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  timeChipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  timeChipText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  timeChipTextActive: {
    color: '#FFFFFF',
    fontFamily: 'P700',
  },
  doneBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 8,
  },
  doneBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  row: {
    flexDirection: 'row',
    gap: SpacingScale.md,
  },
  fieldHalf: {
    flex: 1,
    gap: 6,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  optionChip: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  optionChipActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  chipText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 11,
  },
  chipTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.primary.paleGreen,
    padding: 10,
    borderRadius: 12,
  },
  infoBannerText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    flex: 1,
    fontSize: 11,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    marginTop: SpacingScale.xs,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  submitBtn: {
    flex: 2,
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  disabledBtn: {
    opacity: 0.6,
  },
});

