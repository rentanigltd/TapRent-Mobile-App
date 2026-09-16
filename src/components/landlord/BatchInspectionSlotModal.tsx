import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  ScrollView,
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

function getTomorrowDateString(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const yyyy = tomorrow.getFullYear();
  const mm = String(tomorrow.getMonth() + 1).padStart(2, '0');
  const dd = String(tomorrow.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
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

  const [date, setDate] = useState(getTomorrowDateString());
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState(30);
  const [breakDuration, setBreakDuration] = useState(0);

  const handleSubmit = async () => {
    if (!date.trim() || !startTime.trim() || !endTime.trim()) {
      toast.error('Please fill in Date, Start Time, and End Time');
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
          break_duration_minutes: breakDuration,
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
              <Text style={styles.label}>Inspection Date (YYYY-MM-DD)</Text>
              <View style={styles.inputWrapper}>
                <Ionicons name="today-outline" size={18} color={Palette.primary.darkGreen} />
                <TextInput
                  style={styles.input}
                  value={date}
                  onChangeText={setDate}
                  placeholder="e.g. 2026-09-20"
                  placeholderTextColor={Palette.neutrals.ash}
                />
              </View>
            </View>

            {/* Time Window (Start & End Time) */}
            <View style={styles.row}>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Start Time (HH:MM)</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
                  <TextInput
                    style={styles.input}
                    value={startTime}
                    onChangeText={setStartTime}
                    placeholder="09:00"
                    placeholderTextColor={Palette.neutrals.ash}
                  />
                </View>
              </View>

              <View style={styles.fieldHalf}>
                <Text style={styles.label}>End Time (HH:MM)</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
                  <TextInput
                    style={styles.input}
                    value={endTime}
                    onChangeText={setEndTime}
                    placeholder="17:00"
                    placeholderTextColor={Palette.neutrals.ash}
                  />
                </View>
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
  input: {
    flex: 1,
    ...Typography.bodyM,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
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
