import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import {
  useCreateInspectionSlotMutation,
  useCreateInspectionSlotsBatchMutation,
} from '@/services/landlordApi';
import {
  BATCH_MAX_DAYS,
  DraftInspectionSlotConfig,
  InspectionDurationPreset,
  WeekdayKey,
  computeCalendarDaySpan,
  computePresetDateRange,
  countActiveInspectionDays,
  estimateSlotsPerDay,
  executeChunkedBatchSlotCreation,
  formatLocalDateISO,
  splitBatchSlotConfigIntoChunks,
  validateDraftSlotConfig,
} from '@/utils/listingSlots';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useMemo, useRef, useState } from 'react';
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
import { useSelector } from 'react-redux';

interface BatchInspectionSlotModalProps {
  visible: boolean;
  onClose: () => void;
  propertyId: string;
  propertyTitle?: string;
  initialMode?: 'single' | 'batch';
  onSuccess?: () => void;
}

const DURATION_OPTIONS = [15, 30, 45, 60, 90];
const BREAK_OPTIONS = [
  { label: 'None (0m)', value: 0 },
  { label: '5 mins', value: 5 },
  { label: '10 mins', value: 10 },
  { label: '15 mins', value: 15 },
];

const WEEKDAY_OPTIONS = [
  { key: 'monday', label: 'Mon', isWeekend: false },
  { key: 'tuesday', label: 'Tue', isWeekend: false },
  { key: 'wednesday', label: 'Wed', isWeekend: false },
  { key: 'thursday', label: 'Thu', isWeekend: false },
  { key: 'friday', label: 'Fri', isWeekend: false },
  { key: 'saturday', label: 'Sat', isWeekend: true },
  { key: 'sunday', label: 'Sun', isWeekend: true },
];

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

function formatDate(d: Date): string {
  return formatLocalDateISO(d);
}

function getUpcomingDays(count = 95): { dateStr: string; displayStr: string; dateObj: Date }[] {
  const days: { dateStr: string; displayStr: string; dateObj: Date }[] = [];
  const today = new Date();

  for (let i = 1; i <= count; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);

    const dateStr = formatDate(d);
    const weekday = d.toLocaleDateString(undefined, { weekday: 'short' });
    const month = d.toLocaleDateString(undefined, { month: 'short' });
    const displayStr = `${weekday}, ${d.getDate()} ${month}`;

    days.push({ dateStr, displayStr, dateObj: d });
  }

  return days;
}

type PickerType = 'none' | 'singleDate' | 'startDate' | 'endDate' | 'start' | 'end';

export function BatchInspectionSlotModal({
  visible,
  onClose,
  propertyId,
  propertyTitle,
  initialMode = 'single',
  onSuccess,
}: BatchInspectionSlotModalProps) {
  const { toast, modal } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);

  const [scheduleMode, setScheduleMode] = useState<'single' | 'batch'>(initialMode);
  const [createSingleSlot, { isLoading: isCreatingSingle }] = useCreateInspectionSlotMutation();
  const [createBatchSlots, { isLoading: isCreatingBatch }] = useCreateInspectionSlotsBatchMutation();
  const isLoading = isCreatingSingle || isCreatingBatch;

  const upcomingDays = useMemo(() => getUpcomingDays(95), []);
  const tomorrowStr = upcomingDays[0]?.dateStr || formatDate(new Date(Date.now() + 86400000));
  const twoWeeksLaterStr =
    upcomingDays[13]?.dateStr || formatDate(new Date(Date.now() + 14 * 86400000));

  // Single Slot State
  const [date, setDate] = useState<string>(tomorrowStr);

  // Batch Mode States
  const [startDate, setStartDate] = useState<string>(tomorrowStr);
  const [endDate, setEndDate] = useState<string>(twoWeeksLaterStr);
  const [selectedPreset, setSelectedPreset] = useState<InspectionDurationPreset | null>('14d');
  const [excludeWeekends, setExcludeWeekends] = useState<boolean>(true);
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const [slotDuration, setSlotDuration] = useState<number>(30);
  const [breakDuration, setBreakDuration] = useState<number>(0);
  const persistedChunkKeysRef = useRef<Set<string>>(new Set());
  const lastChunkSignatureRef = useRef<string>('');

  // Time Window (Shared)
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('17:00');

  // Active expanded picker
  const [activePicker, setActivePicker] = useState<PickerType>('none');

  const togglePicker = (picker: PickerType) => {
    setActivePicker((prev) => (prev === picker ? 'none' : picker));
  };

  const closeAllPickers = () => {
    setActivePicker('none');
  };

  const applyPresetRange = (preset: InspectionDurationPreset) => {
    const baseStart = startDate.trim() || tomorrowStr;
    const range = computePresetDateRange(baseStart, preset);
    setStartDate(range.startDate);
    setEndDate(range.endDate);
    setSelectedPreset(preset);
    persistedChunkKeysRef.current.clear();
    closeAllPickers();
  };

  const toggleDayFilter = (dayKey: string) => {
    persistedChunkKeysRef.current.clear();
    setSelectedDays((prev) =>
      prev.includes(dayKey) ? prev.filter((d) => d !== dayKey) : [...prev, dayKey]
    );
  };

  const getStartTimeLabel = () => {
    const found = TIME_OPTIONS.find((t) => t.value === startTime);
    return found ? found.label : startTime;
  };

  const getEndTimeLabel = () => {
    const found = TIME_OPTIONS.find((t) => t.value === endTime);
    return found ? found.label : endTime;
  };

  // Estimate calendar days, active inspection days, and total slots in range using local date math
  const dayCounts = useMemo(
    () =>
      countActiveInspectionDays(
        startDate.trim(),
        endDate.trim(),
        excludeWeekends,
        selectedDays as WeekdayKey[]
      ),
    [startDate, endDate, excludeWeekends, selectedDays]
  );

  const estimatedDays = dayCounts.activeDays;
  const calendarDays = dayCounts.calendarDays;
  const slotsPerDay = useMemo(
    () => estimateSlotsPerDay(startTime, endTime, slotDuration, breakDuration),
    [startTime, endTime, slotDuration, breakDuration]
  );
  const estimatedTotalSlots = estimatedDays * slotsPerDay;

  const batchDraftCandidate = useMemo<DraftInspectionSlotConfig>(
    () => ({
      tempId: `batch-${propertyId}`,
      mode: 'batch',
      startDate: startDate.trim(),
      endDate: endDate.trim(),
      startTime: startTime.trim(),
      endTime: endTime.trim(),
      excludeWeekends,
      daysOfWeek: selectedDays as WeekdayKey[],
      slotDurationMinutes: slotDuration,
      breakDurationMinutes: breakDuration,
      allowChunkedBatch:
        selectedPreset === '3m' ||
        computeCalendarDaySpan(startDate.trim(), endDate.trim()) > BATCH_MAX_DAYS,
      rangePreset: selectedPreset,
    }),
    [
      propertyId,
      startDate,
      endDate,
      startTime,
      endTime,
      excludeWeekends,
      selectedDays,
      slotDuration,
      breakDuration,
      selectedPreset,
    ]
  );

  const plannedChunks = useMemo(
    () => splitBatchSlotConfigIntoChunks(batchDraftCandidate),
    [batchDraftCandidate]
  );

  const handleSubmit = async () => {
    // 1. Host Role / Permissions Validation
    const effectiveRole = (
      accountType ||
      user?.activeRole ||
      user?.accountType ||
      ''
    ).toLowerCase();

    const isAuthorizedHost =
      effectiveRole === 'landlord' ||
      effectiveRole === 'agent' ||
      effectiveRole === 'admin';

    if (!isAuthorizedHost) {
      modal.error({
        title: 'Permission Denied',
        message: 'Only property owners (landlords) and assigned agents are permitted to manage inspection schedules.',
      });
      return;
    }

    const todayStr = formatDate(new Date());

    // 2. Validate Time Window (Shared)
    const trimmedStart = startTime.trim();
    const trimmedEnd = endTime.trim();
    if (!trimmedStart || !trimmedEnd) {
      toast.error('Start time and end time are required');
      return;
    }
    if (trimmedEnd <= trimmedStart) {
      toast.error('End time must be later than start time');
      return;
    }

    if (scheduleMode === 'single') {
      // Single Mode Validations
      const trimmedDate = date.trim();
      if (!trimmedDate) {
        toast.error('Please select an inspection date');
        return;
      }
      const datePattern = /^\d{4}-\d{2}-\d{2}$/;
      if (!datePattern.test(trimmedDate)) {
        toast.error('Date must be in YYYY-MM-DD format');
        return;
      }
      if (trimmedDate < todayStr) {
        toast.error('Inspection date cannot be in the past');
        return;
      }

      try {
        const res = await createSingleSlot({
          property_id: propertyId,
          body: {
            date: trimmedDate,
            start_time: trimmedStart,
            end_time: trimmedEnd,
          },
        }).unwrap();

        modal.success({
          title: 'Success',
          message: res?.message || 'Inspection slot created successfully!',
        });
        if (onSuccess) onSuccess();
        onClose();
      } catch (err: any) {
        const errorMsg =
          err?.data?.error || err?.data?.message || err?.message || 'Failed to create inspection slot';
        if (/overlap|conflict|already exists|already booked/i.test(errorMsg)) {
          modal.error({
            title: 'Overlapping Slot',
            message:
              'This inspection time overlaps with an existing schedule for this property. Please select a different time window.',
          });
        } else {
          modal.error({
            title: 'Error',
            message: errorMsg,
          });
        }
      }
    } else {
      // Batch Mode Validations (supports up to 3 calendar months via <=60-day sequential batch chunks)
      const validationError = validateDraftSlotConfig(batchDraftCandidate, todayStr);
      if (validationError) {
        if (/exceed/i.test(validationError)) {
          modal.error({
            title: 'Range Too Large',
            message: validationError,
          });
        } else {
          toast.error(validationError);
        }
        return;
      }

      const scheduleSignature = JSON.stringify({
        propertyId,
        startDate: batchDraftCandidate.startDate,
        endDate: batchDraftCandidate.endDate,
        startTime: batchDraftCandidate.startTime,
        endTime: batchDraftCandidate.endTime,
        excludeWeekends: batchDraftCandidate.excludeWeekends,
        daysOfWeek: batchDraftCandidate.daysOfWeek,
        slotDurationMinutes: batchDraftCandidate.slotDurationMinutes,
        breakDurationMinutes: batchDraftCandidate.breakDurationMinutes,
      });
      if (lastChunkSignatureRef.current !== scheduleSignature) {
        lastChunkSignatureRef.current = scheduleSignature;
        persistedChunkKeysRef.current.clear();
      }

      const executionResult = await executeChunkedBatchSlotCreation({
        propertyId,
        config: batchDraftCandidate,
        completedChunkKeys: persistedChunkKeysRef.current,
        submitBatch: (args) => createBatchSlots(args).unwrap(),
      });

      if (executionResult.success) {
        persistedChunkKeysRef.current.clear();
        const count = executionResult.totalCreatedSlots || estimatedTotalSlots;
        const totalDays = executionResult.totalActiveDays || estimatedDays;

        modal.success({
          title: 'Batch Slots Created',
          message:
            executionResult.totalChunks > 1
              ? `Successfully generated ${count} inspection slot${
                  count === 1 ? '' : 's'
                } across ${totalDays} active inspection day${
                  totalDays === 1 ? '' : 's'
                } (${executionResult.totalChunks} sequential batches saved).`
              : `Successfully generated ${count} inspection slot${
                  count === 1 ? '' : 's'
                } across ${totalDays} active day${totalDays === 1 ? '' : 's'}.`,
        });
        if (onSuccess) onSuccess();
        onClose();
        return;
      }

      const errorMsg = executionResult.errorMessage || 'Failed to generate inspection slots';
      if (executionResult.partialSuccess && executionResult.failedChunk) {
        if (onSuccess) onSuccess();
        modal.info({
          title: 'Partial Schedule Saved',
          message: `Saved ${executionResult.completedChunkKeys.length} of ${executionResult.totalChunks} batch windows (${batchDraftCandidate.startDate} through ${executionResult.chunks[0]?.endDate}). Remaining window (${executionResult.failedChunk.startDate} to ${executionResult.failedChunk.endDate}) failed: ${errorMsg}`,
          confirmLabel: 'Retry Remaining Range',
          cancelLabel: 'Close',
          onConfirm: () => {
            void handleSubmit();
          },
          onCancel: () => {
            onClose();
          },
        });
        return;
      }

      if (/overlap|conflict|already exists|already booked/i.test(errorMsg)) {
        modal.error({
          title: 'Schedule Conflict',
          message:
            'One or more generated slots overlap with existing inspection bookings. Please choose a different range or time window.',
        });
      } else {
        modal.error({
          title: 'Batch Generation Failed',
          message: errorMsg,
        });
      }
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
              <Text style={styles.modalTitle}>
                {scheduleMode === 'single' ? 'Schedule Inspection Slot' : 'Batch Inspection Schedule'}
              </Text>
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

          {/* Schedule Mode Segmented Control */}
          <View style={styles.modeToggleContainer}>
            <TouchableOpacity
              style={[styles.modeTab, scheduleMode === 'single' && styles.modeTabActive]}
              onPress={() => {
                setScheduleMode('single');
                closeAllPickers();
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name="time-outline"
                size={16}
                color={scheduleMode === 'single' ? Palette.primary.darkGreen : Palette.neutrals.charcoal}
              />
              <Text
                style={[
                  styles.modeTabText,
                  scheduleMode === 'single' && styles.modeTabTextActive,
                ]}
              >
                Single Slot
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.modeTab, scheduleMode === 'batch' && styles.modeTabActive]}
              onPress={() => {
                setScheduleMode('batch');
                closeAllPickers();
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name="layers-outline"
                size={16}
                color={scheduleMode === 'batch' ? Palette.primary.darkGreen : Palette.neutrals.charcoal}
              />
              <Text
                style={[
                  styles.modeTabText,
                  scheduleMode === 'batch' && styles.modeTabTextActive,
                ]}
              >
                Batch Generator
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollBody}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* SINGLE MODE: Single Date Field */}
            {scheduleMode === 'single' && (
              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Inspection Date</Text>
                <TouchableOpacity
                  style={styles.inputWrapper}
                  onPress={() => togglePicker('singleDate')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="today-outline" size={18} color={Palette.primary.darkGreen} />
                  <Text style={styles.inputText}>{date}</Text>
                  <Ionicons
                    name={activePicker === 'singleDate' ? 'chevron-up' : 'chevron-down'}
                    size={16}
                    color={Palette.neutrals.ash}
                  />
                </TouchableOpacity>

                {/* Single Date Picker Box */}
                {activePicker === 'singleDate' && (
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
                              closeAllPickers();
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

                    <View style={styles.manualInputRow}>
                      <Text style={styles.manualInputLabel}>Or enter date:</Text>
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
            )}

            {/* BATCH MODE: Date Range & Controls */}
            {scheduleMode === 'batch' && (
              <>
                {/* Quick Presets */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Schedule Range Presets</Text>
                  <View style={styles.presetsRow}>
                    <TouchableOpacity
                      style={[
                        styles.presetChip,
                        selectedPreset === '14d' && styles.presetChipActive,
                      ]}
                      onPress={() => applyPresetRange('14d')}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          selectedPreset === '14d' && styles.presetChipTextActive,
                        ]}
                      >
                        14 Days
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.presetChip,
                        selectedPreset === '30d' && styles.presetChipActive,
                      ]}
                      onPress={() => applyPresetRange('30d')}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          selectedPreset === '30d' && styles.presetChipTextActive,
                        ]}
                      >
                        30 Days
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.presetChip,
                        selectedPreset === '3m' && styles.presetChipActive,
                      ]}
                      onPress={() => applyPresetRange('3m')}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          selectedPreset === '3m' && styles.presetChipTextActive,
                        ]}
                      >
                        3 Months
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.presetChip,
                        selectedPreset === '7d' && styles.presetChipActive,
                      ]}
                      onPress={() => applyPresetRange('7d')}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={[
                          styles.presetChipText,
                          selectedPreset === '7d' && styles.presetChipTextActive,
                        ]}
                      >
                        7 Days
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Start Date & End Date Row */}
                <View style={styles.row}>
                  <View style={styles.fieldHalf}>
                    <Text style={styles.label}>Start Date</Text>
                    <TouchableOpacity
                      style={styles.inputWrapper}
                      onPress={() => togglePicker('startDate')}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="calendar-outline" size={16} color={Palette.primary.darkGreen} />
                      <Text style={styles.inputText}>{startDate}</Text>
                      <Ionicons
                        name={activePicker === 'startDate' ? 'chevron-up' : 'chevron-down'}
                        size={14}
                        color={Palette.neutrals.ash}
                      />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.fieldHalf}>
                    <Text style={styles.label}>End Date (Up to 3M)</Text>
                    <TouchableOpacity
                      style={styles.inputWrapper}
                      onPress={() => togglePicker('endDate')}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="calendar-outline" size={16} color={Palette.primary.darkGreen} />
                      <Text style={styles.inputText}>{endDate}</Text>
                      <Ionicons
                        name={activePicker === 'endDate' ? 'chevron-up' : 'chevron-down'}
                        size={14}
                        color={Palette.neutrals.ash}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Start Date Picker Box */}
                {activePicker === 'startDate' && (
                  <View style={styles.pickerBox}>
                    <Text style={styles.pickerBoxHeader}>Select Start Date</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.dateChipsContainer}
                    >
                      {upcomingDays.map((item) => {
                        const isActive = item.dateStr === startDate;
                        const weekday = item.dateObj.toLocaleDateString(undefined, { weekday: 'short' });
                        const dayNum = item.dateObj.getDate();
                        const month = item.dateObj.toLocaleDateString(undefined, { month: 'short' });

                        return (
                          <TouchableOpacity
                            key={`start-${item.dateStr}`}
                            style={[styles.dateCard, isActive && styles.dateCardActive]}
                            onPress={() => {
                              setStartDate(item.dateStr);
                              if (selectedPreset) {
                                const r = computePresetDateRange(item.dateStr, selectedPreset);
                                if (r.endDate) setEndDate(r.endDate);
                              }
                              persistedChunkKeysRef.current.clear();
                              closeAllPickers();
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

                    <View style={styles.manualInputRow}>
                      <Text style={styles.manualInputLabel}>Or enter start date:</Text>
                      <TextInput
                        style={styles.manualInput}
                        value={startDate}
                        onChangeText={(val) => {
                          setStartDate(val);
                          setSelectedPreset(null);
                          persistedChunkKeysRef.current.clear();
                        }}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor={Palette.neutrals.ash}
                      />
                    </View>
                    <TouchableOpacity style={styles.doneBtn} onPress={closeAllPickers}>
                      <Text style={styles.doneBtnText}>Done</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* End Date Picker Box */}
                {activePicker === 'endDate' && (
                  <View style={styles.pickerBox}>
                    <Text style={styles.pickerBoxHeader}>Select End Date</Text>
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.dateChipsContainer}
                    >
                      {upcomingDays.map((item) => {
                        const isActive = item.dateStr === endDate;
                        const weekday = item.dateObj.toLocaleDateString(undefined, { weekday: 'short' });
                        const dayNum = item.dateObj.getDate();
                        const month = item.dateObj.toLocaleDateString(undefined, { month: 'short' });

                        return (
                          <TouchableOpacity
                            key={`end-${item.dateStr}`}
                            style={[styles.dateCard, isActive && styles.dateCardActive]}
                            onPress={() => {
                              setEndDate(item.dateStr);
                              setSelectedPreset(null);
                              persistedChunkKeysRef.current.clear();
                              closeAllPickers();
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

                    <View style={styles.manualInputRow}>
                      <Text style={styles.manualInputLabel}>Or enter end date:</Text>
                      <TextInput
                        style={styles.manualInput}
                        value={endDate}
                        onChangeText={(val) => {
                          setEndDate(val);
                          setSelectedPreset(null);
                          persistedChunkKeysRef.current.clear();
                        }}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor={Palette.neutrals.ash}
                      />
                    </View>
                    <TouchableOpacity style={styles.doneBtn} onPress={closeAllPickers}>
                      <Text style={styles.doneBtnText}>Done</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Weekend Exclusion Toggle Card */}
                <TouchableOpacity
                  style={[styles.toggleCard, excludeWeekends && styles.toggleCardActive]}
                  onPress={() => setExcludeWeekends(!excludeWeekends)}
                  activeOpacity={0.8}
                >
                  <View style={styles.toggleCardLeft}>
                    <Ionicons
                      name={excludeWeekends ? 'checkbox' : 'square-outline'}
                      size={20}
                      color={excludeWeekends ? Palette.primary.darkGreen : Palette.neutrals.ash}
                    />
                    <View style={styles.toggleCardTextCol}>
                      <Text style={styles.toggleCardTitle}>Exclude Weekends</Text>
                      <Text style={styles.toggleCardSubtitle}>
                        Automatically skips Saturdays & Sundays across the range
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>

                {/* Specific Weekdays Filter */}
                <View style={styles.fieldGroup}>
                  <View style={styles.sectionHeaderRow}>
                    <Text style={styles.label}>Days of Week Filter</Text>
                    {selectedDays.length > 0 && (
                      <TouchableOpacity onPress={() => setSelectedDays([])}>
                        <Text style={styles.clearFilterText}>Reset (All Days)</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={styles.weekdaysRow}>
                    {WEEKDAY_OPTIONS.map((day) => {
                      const isSelected = selectedDays.includes(day.key);
                      const isWeekendExcluded = excludeWeekends && day.isWeekend;

                      return (
                        <TouchableOpacity
                          key={day.key}
                          style={[
                            styles.weekdayChip,
                            isSelected && styles.weekdayChipActive,
                            isWeekendExcluded && styles.weekdayChipDisabled,
                          ]}
                          disabled={isWeekendExcluded}
                          onPress={() => toggleDayFilter(day.key)}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.weekdayChipText,
                              isSelected && styles.weekdayChipTextActive,
                              isWeekendExcluded && styles.weekdayChipTextDisabled,
                            ]}
                          >
                            {day.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </>
            )}

            {/* Time Window (Start & End Time) */}
            <View style={styles.row}>
              {/* Start Time Field */}
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Start Time</Text>
                <TouchableOpacity
                  style={styles.inputWrapper}
                  onPress={() => togglePicker('start')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
                  <Text style={styles.inputText}>{getStartTimeLabel()}</Text>
                  <Ionicons
                    name={activePicker === 'start' ? 'chevron-up' : 'chevron-down'}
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
                  onPress={() => togglePicker('end')}
                  activeOpacity={0.8}
                >
                  <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
                  <Text style={styles.inputText}>{getEndTimeLabel()}</Text>
                  <Ionicons
                    name={activePicker === 'end' ? 'chevron-up' : 'chevron-down'}
                    size={14}
                    color={Palette.neutrals.ash}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Expanded Start Time Selector Grid */}
            {activePicker === 'start' && (
              <View style={styles.pickerBox}>
                <Text style={styles.pickerBoxHeader}>Select Daily Start Time</Text>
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
                            closeAllPickers();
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
            {activePicker === 'end' && (
              <View style={styles.pickerBox}>
                <Text style={styles.pickerBoxHeader}>Select Daily End Time</Text>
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
                            closeAllPickers();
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

            {/* Batch Mode: Slot Duration & Break Duration */}
            {scheduleMode === 'batch' && (
              <>
                {/* Slot Duration */}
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
                          {mins}m
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Break Duration Buffer */}
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Rest Break Buffer Between Slots</Text>
                  <View style={styles.optionsRow}>
                    {BREAK_OPTIONS.map((opt) => (
                      <TouchableOpacity
                        key={opt.value}
                        style={[
                          styles.optionChip,
                          breakDuration === opt.value && styles.optionChipActive,
                        ]}
                        onPress={() => setBreakDuration(opt.value)}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            breakDuration === opt.value && styles.chipTextActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </>
            )}

            {/* Information Banner & Summary */}
            <View style={styles.infoBanner}>
              <Ionicons name="information-circle-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.infoBannerText}>
                {scheduleMode === 'single'
                  ? `Creates a single inspection window from ${getStartTimeLabel()} to ${getEndTimeLabel()} on ${date}.`
                  : `Range: ${startDate} to ${endDate} • ${calendarDays} calendar day${
                      calendarDays === 1 ? '' : 's'
                    } • ${estimatedDays} active inspection day${
                      estimatedDays === 1 ? '' : 's'
                    } • ~${estimatedTotalSlots} total slot${
                      estimatedTotalSlots === 1 ? '' : 's'
                    } (${slotsPerDay} slot${slotsPerDay === 1 ? '' : 's'}/day, ${slotDuration}m + ${breakDuration}m break)${
                      plannedChunks.length > 1
                        ? ` • Saved in ${plannedChunks.length} sequential batches (max 60 days per batch)`
                        : ''
                    }.`}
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
                <Text style={styles.submitBtnText}>
                  {scheduleMode === 'single' ? 'Create Slot' : 'Generate Slots'}
                </Text>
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
    maxHeight: '90%',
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
    paddingBottom: SpacingScale.sm,
  },
  fieldGroup: {
    gap: 6,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clearFilterText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    fontSize: 11,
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
  presetsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  presetChipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  presetChipText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 11,
  },
  presetChipTextActive: {
    color: '#FFFFFF',
    fontFamily: 'P700',
  },
  toggleCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  toggleCardActive: {
    backgroundColor: '#F0FDF4',
    borderColor: '#86EFAC',
  },
  toggleCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  toggleCardTextCol: {
    flex: 1,
    paddingRight: 6,
  },
  toggleCardTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 13,
  },
  toggleCardSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 2,
  },
  weekdaysRow: {
    flexDirection: 'row',
    gap: 6,
  },
  weekdayChip: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekdayChipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  weekdayChipDisabled: {
    opacity: 0.35,
    backgroundColor: '#E5E7EB',
  },
  weekdayChipText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 11,
  },
  weekdayChipTextActive: {
    color: '#FFFFFF',
    fontFamily: 'P700',
  },
  weekdayChipTextDisabled: {
    color: Palette.neutrals.ash,
    textDecorationLine: 'line-through',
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
  modeToggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 3,
    marginBottom: 4,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
  },
  modeTabActive: {
    backgroundColor: Palette.neutrals.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 2,
  },
  modeTabText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
    fontSize: 12,
  },
  modeTabTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
});


