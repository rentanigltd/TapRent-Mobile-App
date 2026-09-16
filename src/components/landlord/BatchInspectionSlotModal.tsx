import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Platform,
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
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

function getTomorrowDate(): Date {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow;
}

function createTimeDate(hours: number, minutes: number): Date {
  const d = new Date();
  d.setHours(hours, minutes, 0, 0);
  return d;
}

function formatDateToYYYYMMDD(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function formatTimeToHHMM(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatTimeToDisplay12h(d: Date): string {
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${hours}:${minutes} ${ampm}`;
}

export function BatchInspectionSlotModal({
  visible,
  onClose,
  propertyId,
  propertyTitle,
  onSuccess,
}: BatchInspectionSlotModalProps) {
  const { toast } = useToast();
  const [createBatchSlots, { isLoading }] = useCreateInspectionSlotsBatchMutation();

  const [date, setDate] = useState<Date>(getTomorrowDate());
  const [startTime, setStartTime] = useState<Date>(createTimeDate(9, 0));
  const [endTime, setEndTime] = useState<Date>(createTimeDate(17, 0));
  const [slotDuration, setSlotDuration] = useState(30);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);

  const openPicker = (picker: 'date' | 'start' | 'end') => {
    setShowDatePicker(picker === 'date');
    setShowStartTimePicker(picker === 'start');
    setShowEndTimePicker(picker === 'end');
  };

  const closeAllPickers = () => {
    setShowDatePicker(false);
    setShowStartTimePicker(false);
    setShowEndTimePicker(false);
  };

  const handleDateChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const handleStartTimeChange = (_event: DateTimePickerEvent, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowStartTimePicker(false);
    }
    if (selectedTime) {
      setStartTime(selectedTime);
    }
  };

  const handleEndTimeChange = (_event: DateTimePickerEvent, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowEndTimePicker(false);
    }
    if (selectedTime) {
      setEndTime(selectedTime);
    }
  };

  const handleSubmit = async () => {
    if (endTime <= startTime) {
      toast.error('End time must be later than start time');
      return;
    }

    const formattedDate = formatDateToYYYYMMDD(date);
    const formattedStartTime = formatTimeToHHMM(startTime);
    const formattedEndTime = formatTimeToHHMM(endTime);

    try {
      const res = await createBatchSlots({
        property_id: propertyId,
        body: {
          date: formattedDate,
          start_time: formattedStartTime,
          end_time: formattedEndTime,
          slot_duration_minutes: slotDuration,
          break_duration_minutes: 0,
        },
      }).unwrap();

      toast.success(
        res?.message || 'Inspection slots generated successfully!'
      );
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(
        err?.data?.message || err?.data?.error || 'Failed to generate inspection slots'
      );
    }
  };

  const formattedStartTimeStr = formatTimeToHHMM(startTime);
  const formattedEndTimeStr = formatTimeToHHMM(endTime);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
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

          <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
            {/* Inspection Date */}
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Inspection Date</Text>
              <TouchableOpacity
                style={styles.inputWrapper}
                onPress={() => openPicker('date')}
                activeOpacity={0.8}
              >
                <Ionicons name="today-outline" size={18} color={Palette.primary.darkGreen} />
                <Text style={styles.inputText}>
                  {formatDateToYYYYMMDD(date)} ({date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })})
                </Text>
                <Ionicons name="chevron-down" size={16} color={Palette.neutrals.ash} />
              </TouchableOpacity>

              {showDatePicker && (
                <View style={styles.pickerBox}>
                  <DateTimePicker
                    value={date}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'inline' : 'default'}
                    onChange={handleDateChange}
                    minimumDate={new Date()}
                  />
                  {Platform.OS === 'ios' && (
                    <TouchableOpacity style={styles.doneBtn} onPress={closeAllPickers}>
                      <Text style={styles.doneBtnText}>Done</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>

            {/* Time Window (Start & End Time) */}
            <View style={styles.row}>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Start Time</Text>
                <TouchableOpacity
                  style={styles.inputWrapper}
                  onPress={() => openPicker('start')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
                  <Text style={styles.inputText}>{formatTimeToDisplay12h(startTime)}</Text>
                  <Ionicons name="chevron-down" size={14} color={Palette.neutrals.ash} />
                </TouchableOpacity>

                {showStartTimePicker && (
                  <View style={styles.pickerBox}>
                    <DateTimePicker
                      value={startTime}
                      mode="time"
                      is24Hour={false}
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={handleStartTimeChange}
                    />
                    {Platform.OS === 'ios' && (
                      <TouchableOpacity style={styles.doneBtn} onPress={closeAllPickers}>
                        <Text style={styles.doneBtnText}>Done</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>

              <View style={styles.fieldHalf}>
                <Text style={styles.label}>End Time</Text>
                <TouchableOpacity
                  style={styles.inputWrapper}
                  onPress={() => openPicker('end')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
                  <Text style={styles.inputText}>{formatTimeToDisplay12h(endTime)}</Text>
                  <Ionicons name="chevron-down" size={14} color={Palette.neutrals.ash} />
                </TouchableOpacity>

                {showEndTimePicker && (
                  <View style={styles.pickerBox}>
                    <DateTimePicker
                      value={endTime}
                      mode="time"
                      is24Hour={false}
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={handleEndTimeChange}
                    />
                    {Platform.OS === 'ios' && (
                      <TouchableOpacity style={styles.doneBtn} onPress={closeAllPickers}>
                        <Text style={styles.doneBtnText}>Done</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            </View>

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
                Generates repeating time slots between {formattedStartTimeStr} and {formattedEndTimeStr} for prospective tenant bookings.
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
      </View>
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
    maxHeight: '85%',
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
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 8,
    marginTop: 4,
    alignItems: 'center',
  },
  doneBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 8,
    marginTop: 4,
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

