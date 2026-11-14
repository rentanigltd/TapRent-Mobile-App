import { Palette, SpacingScale, Typography } from '@/constants/theme';
import {
  BATCH_MAX_DAYS,
  DraftInspectionSlotConfig,
  InspectionDurationPreset,
  SLOT_DURATION_MAX,
  SLOT_DURATION_MIN,
  SlotConfigMode,
  WeekdayKey,
  computeCalendarDaySpan,
  computePresetDateRange,
  countActiveInspectionDays,
  createDefaultDraftSlotConfig,
  estimateSlotsPerDay,
  estimateTotalDraftSlots,
  findConflictingDraftSlot,
  formatLocalDateISO,
  parseStrictNonNegativeInt,
  splitBatchSlotConfigIntoChunks,
  validateDraftSlotConfig,
} from '@/utils/listingSlots';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export interface ConfigureSlotsModalProps {
  visible: boolean;
  isEditMode?: boolean;
  initialConfig?: DraftInspectionSlotConfig | null;
  existingDrafts?: readonly DraftInspectionSlotConfig[];
  isSubmitting?: boolean;
  onClose: () => void;
  onSave: (config: DraftInspectionSlotConfig) => Promise<boolean> | boolean;
}

const DURATION_OPTIONS = [15, 30, 45, 60, 90] as const;
const BREAK_OPTIONS = [
  { label: '0m', value: 0 },
  { label: '5m', value: 5 },
  { label: '10m', value: 10 },
  { label: '15m', value: 15 },
] as const;

const RANGE_PRESET_OPTIONS: readonly { key: InspectionDurationPreset; label: string }[] = [
  { key: '14d', label: '14 Days' },
  { key: '30d', label: '30 Days' },
  { key: '3m', label: '3 Months' },
  { key: '7d', label: '7 Days' },
];

const WEEKDAY_OPTIONS: readonly { key: WeekdayKey; label: string; isWeekend: boolean }[] = [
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
  { label: '08:00 AM', value: '08:00' },
  { label: '09:00 AM', value: '09:00' },
  { label: '10:00 AM', value: '10:00' },
  { label: '11:00 AM', value: '11:00' },
  { label: '12:00 PM', value: '12:00' },
  { label: '01:00 PM', value: '13:00' },
  { label: '02:00 PM', value: '14:00' },
  { label: '03:00 PM', value: '15:00' },
  { label: '04:00 PM', value: '16:00' },
  { label: '05:00 PM', value: '17:00' },
  { label: '06:00 PM', value: '18:00' },
  { label: '07:00 PM', value: '19:00' },
  { label: '08:00 PM', value: '20:00' },
] as const;

function getUpcomingDayChips(count = 30): { dateStr: string; label: string }[] {
  const result: { dateStr: string; label: string }[] = [];
  const today = new Date();
  for (let i = 0; i < count; i++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    const dateStr = formatLocalDateISO(d);
    const dayLabel =
      i === 0
        ? 'Today'
        : i === 1
        ? 'Tomorrow'
        : d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    result.push({ dateStr, label: dayLabel });
  }
  return result;
}

interface ConfigureSlotsSheetContentProps {
  isEditMode: boolean;
  initialConfig: DraftInspectionSlotConfig | null;
  existingDrafts: readonly DraftInspectionSlotConfig[];
  isSubmitting: boolean;
  onClose: () => void;
  onSave: (config: DraftInspectionSlotConfig) => Promise<boolean> | boolean;
}

const ConfigureSlotsSheetContent = ({
  isEditMode,
  initialConfig,
  existingDrafts,
  isSubmitting,
  onClose,
  onSave,
}: ConfigureSlotsSheetContentProps) => {
  const dayChips = useMemo(() => getUpcomingDayChips(30), []);
  const [initialBase] = useState<DraftInspectionSlotConfig>(() =>
    initialConfig
      ? { ...initialConfig }
      : createDefaultDraftSlotConfig('batch')
  );

  const [mode, setMode] = useState<SlotConfigMode>(initialBase.mode);
  const [tempId] = useState<string>(initialBase.tempId);
  const [singleDate, setSingleDate] = useState<string>(
    initialBase.date || initialBase.startDate || dayChips[1]?.dateStr || ''
  );
  const [startDate, setStartDate] = useState<string>(
    initialBase.startDate || initialBase.date || dayChips[1]?.dateStr || ''
  );
  const [endDate, setEndDate] = useState<string>(
    initialBase.endDate || initialBase.startDate || dayChips[14]?.dateStr || ''
  );
  const [rangePreset, setRangePreset] = useState<InspectionDurationPreset | null>(
    initialBase.rangePreset ?? (initialConfig ? null : '7d')
  );
  const [allowChunkedBatch, setAllowChunkedBatch] = useState<boolean>(
    Boolean(
      initialBase.allowChunkedBatch ||
        initialBase.rangePreset === '3m' ||
        (initialBase.startDate &&
          initialBase.endDate &&
          computeCalendarDaySpan(initialBase.startDate, initialBase.endDate) > BATCH_MAX_DAYS)
    )
  );
  const [startTime, setStartTime] = useState<string>(
    initialBase.startTime || (initialBase.mode === 'single' ? '10:00' : '09:00')
  );
  const [endTime, setEndTime] = useState<string>(
    initialBase.endTime || (initialBase.mode === 'single' ? '11:00' : '16:00')
  );
  const [excludeWeekends, setExcludeWeekends] = useState<boolean>(
    Boolean(initialBase.excludeWeekends)
  );
  const [daysOfWeek, setDaysOfWeek] = useState<WeekdayKey[]>(
    initialBase.daysOfWeek && initialBase.daysOfWeek.length > 0
      ? [...initialBase.daysOfWeek]
      : ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
  );
  const [durationText, setDurationText] = useState<string>(
    String(initialBase.slotDurationMinutes ?? 30)
  );
  const [breakText, setBreakText] = useState<string>(
    String(initialBase.breakDurationMinutes ?? 0)
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const submitLockRef = useRef(false);

  const parsedDuration = useMemo(() => parseStrictNonNegativeInt(durationText), [durationText]);
  const parsedBreak = useMemo(() => parseStrictNonNegativeInt(breakText), [breakText]);

  const currentCandidate: DraftInspectionSlotConfig = useMemo(() => {
    if (mode === 'single') {
      return {
        tempId,
        mode: 'single',
        date: singleDate.trim(),
        startTime: startTime.trim(),
        endTime: endTime.trim(),
      };
    }

    return {
      tempId,
      mode: 'batch',
      startDate: startDate.trim(),
      endDate: endDate.trim() || startDate.trim(),
      startTime: startTime.trim(),
      endTime: endTime.trim(),
      excludeWeekends,
      daysOfWeek: [...daysOfWeek],
      slotDurationMinutes: parsedDuration ?? -1,
      breakDurationMinutes: parsedBreak ?? -1,
      allowChunkedBatch,
      rangePreset,
    };
  }, [
    mode,
    tempId,
    singleDate,
    startDate,
    endDate,
    startTime,
    endTime,
    excludeWeekends,
    daysOfWeek,
    parsedDuration,
    parsedBreak,
    allowChunkedBatch,
    rangePreset,
  ]);

  const validationError = useMemo(
    () => validateDraftSlotConfig(currentCandidate),
    [currentCandidate]
  );

  const overlapError = useMemo(() => {
    if (isEditMode || validationError) return null;
    const conflict = findConflictingDraftSlot(currentCandidate, existingDrafts);
    if (!conflict) return null;
    return 'This viewing window overlaps with an existing schedule in your draft.';
  }, [isEditMode, validationError, currentCandidate, existingDrafts]);

  const previewPerDay = useMemo(() => {
    if (mode === 'single') return validationError ? 0 : 1;
    if (parsedDuration === null || parsedBreak === null) return 0;
    return estimateSlotsPerDay(startTime, endTime, parsedDuration, parsedBreak);
  }, [mode, validationError, startTime, endTime, parsedDuration, parsedBreak]);

  const previewTotal = useMemo(() => {
    if (validationError) return 0;
    return estimateTotalDraftSlots(currentCandidate);
  }, [validationError, currentCandidate]);

  const dayCounts = useMemo(
    () =>
      countActiveInspectionDays(
        startDate.trim(),
        endDate.trim() || startDate.trim(),
        excludeWeekends,
        daysOfWeek
      ),
    [startDate, endDate, excludeWeekends, daysOfWeek]
  );

  const batchChunks = useMemo(
    () => (mode === 'batch' && !validationError ? splitBatchSlotConfigIntoChunks(currentCandidate) : []),
    [mode, validationError, currentCandidate]
  );

  const handleApplyRangePreset = useCallback(
    (preset: InspectionDurationPreset) => {
      const effectiveStart = startDate.trim() || dayChips[1]?.dateStr || formatLocalDateISO();
      const range = computePresetDateRange(effectiveStart, preset);
      setStartDate(range.startDate);
      setEndDate(range.endDate);
      setRangePreset(preset);
      setAllowChunkedBatch(preset === '3m' || range.calendarDays > BATCH_MAX_DAYS);
      setErrorMessage(null);
    },
    [startDate, dayChips]
  );

  const handleStartDateChange = useCallback(
    (nextStart: string) => {
      setStartDate(nextStart);
      setErrorMessage(null);
      if (rangePreset) {
        const range = computePresetDateRange(nextStart.trim(), rangePreset);
        if (range.endDate) {
          setEndDate(range.endDate);
          setAllowChunkedBatch(rangePreset === '3m' || range.calendarDays > BATCH_MAX_DAYS);
        }
      }
    },
    [rangePreset]
  );

  const handleEndDateChange = useCallback(
    (nextEnd: string) => {
      setEndDate(nextEnd);
      setRangePreset(null);
      setAllowChunkedBatch(computeCalendarDaySpan(startDate.trim(), nextEnd.trim()) > BATCH_MAX_DAYS);
      setErrorMessage(null);
    },
    [startDate]
  );

  const handleToggleWeekendExclude = useCallback((nextValue: boolean) => {
    setExcludeWeekends(nextValue);
    setErrorMessage(null);
    if (nextValue) {
      setDaysOfWeek((prev) => prev.filter((d) => d !== 'saturday' && d !== 'sunday'));
    }
  }, []);

  const handleToggleWeekday = useCallback((dayKey: WeekdayKey, isWeekend: boolean) => {
    setErrorMessage(null);
    setDaysOfWeek((prev) => {
      const exists = prev.includes(dayKey);
      const next = exists ? prev.filter((d) => d !== dayKey) : [...prev, dayKey];
      if (!exists && isWeekend) {
        setExcludeWeekends(false);
      }
      return next;
    });
  }, []);

  const handleModeChange = useCallback((nextMode: SlotConfigMode) => {
    setMode(nextMode);
    setErrorMessage(null);
  }, []);

  const handleCancel = useCallback(() => {
    if (isSubmitting || submitLockRef.current) return;
    setErrorMessage(null);
    onClose();
  }, [isSubmitting, onClose]);

  const handleConfirm = useCallback(async () => {
    if (isSubmitting || submitLockRef.current) return;

    const err = validationError || overlapError;
    if (err) {
      setErrorMessage(err);
      return;
    }

    submitLockRef.current = true;
    try {
      const saved = await onSave(currentCandidate);
      if (saved) {
        setErrorMessage(null);
        onClose();
      }
    } finally {
      submitLockRef.current = false;
    }
  }, [isSubmitting, validationError, overlapError, onSave, currentCandidate, onClose]);

  return (
    <KeyboardAvoidingView
      style={styles.backdrop}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TouchableOpacity
        style={styles.backdropDismissArea}
        activeOpacity={1}
        onPress={handleCancel}
      />

      <View style={styles.sheetContainer}>
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>
                {isEditMode
                  ? 'Add Property Viewing Slots'
                  : initialConfig
                  ? 'Edit Slot Schedule'
                  : 'Configure Inspection Slots'}
              </Text>
              <Text style={styles.sheetSubtitle}>
                {isEditMode
                  ? 'New viewing slots will be added directly to this live property.'
                  : 'Changes stay in your draft until you save or cancel.'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleCancel}
              disabled={isSubmitting}
              style={styles.closeIconBtn}
              accessibilityLabel="Close configure slots modal"
            >
              <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollBody}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Mode Switcher */}
            <View style={styles.modeSwitcher}>
              <TouchableOpacity
                style={[styles.modeBtn, mode === 'batch' && styles.modeBtnActive]}
                onPress={() => handleModeChange('batch')}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="calendar-outline"
                  size={16}
                  color={mode === 'batch' ? Palette.neutrals.white : Palette.neutrals.charcoal}
                />
                <Text
                  style={[styles.modeBtnText, mode === 'batch' && styles.modeBtnTextActive]}
                >
                  Batch Schedule
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modeBtn, mode === 'single' && styles.modeBtnActive]}
                onPress={() => handleModeChange('single')}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="time-outline"
                  size={16}
                  color={mode === 'single' ? Palette.neutrals.white : Palette.neutrals.charcoal}
                />
                <Text
                  style={[styles.modeBtnText, mode === 'single' && styles.modeBtnTextActive]}
                >
                  Single Slot
                </Text>
              </TouchableOpacity>
            </View>

            {/* Date Section */}
            {mode === 'single' ? (
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Inspection Date (YYYY-MM-DD)</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipRow}
                >
                  {dayChips.map((chip) => {
                    const selected = singleDate === chip.dateStr;
                    return (
                      <TouchableOpacity
                        key={chip.dateStr}
                        style={[styles.chip, selected && styles.chipSelected]}
                        onPress={() => {
                          setSingleDate(chip.dateStr);
                          setErrorMessage(null);
                        }}
                      >
                        <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                          {chip.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
                <TextInput
                  style={styles.input}
                  value={singleDate}
                  onChangeText={(val) => {
                    setSingleDate(val);
                    setErrorMessage(null);
                  }}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#9CA3AF"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            ) : (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Duration Presets</Text>
                  <View style={styles.optionGrid}>
                    {RANGE_PRESET_OPTIONS.map((presetOpt) => {
                      const selected = rangePreset === presetOpt.key;
                      return (
                        <TouchableOpacity
                          key={`preset-${presetOpt.key}`}
                          style={[styles.chip, selected && styles.chipSelected]}
                          onPress={() => handleApplyRangePreset(presetOpt.key)}
                        >
                          <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                            {presetOpt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Start Date (YYYY-MM-DD)</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                  >
                    {dayChips.slice(0, 14).map((chip) => {
                      const selected = startDate === chip.dateStr;
                      return (
                        <TouchableOpacity
                          key={`start-${chip.dateStr}`}
                          style={[styles.chip, selected && styles.chipSelected]}
                          onPress={() => handleStartDateChange(chip.dateStr)}
                        >
                          <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                            {chip.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                  <TextInput
                    style={styles.input}
                    value={startDate}
                    onChangeText={handleStartDateChange}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#9CA3AF"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    End Date (YYYY-MM-DD, up to 3 calendar months)
                  </Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                  >
                    {dayChips.slice(1).map((chip) => {
                      const selected = endDate === chip.dateStr;
                      return (
                        <TouchableOpacity
                          key={`end-${chip.dateStr}`}
                          style={[styles.chip, selected && styles.chipSelected]}
                          onPress={() => handleEndDateChange(chip.dateStr)}
                        >
                          <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                            {chip.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                  <TextInput
                    style={styles.input}
                    value={endDate}
                    onChangeText={handleEndDateChange}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#9CA3AF"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </>
            )}

            {/* Time Window Section */}
            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Start Time (24h HH:MM)</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {TIME_OPTIONS.slice(0, -1).map((opt) => {
                  const selected = startTime === opt.value;
                  return (
                    <TouchableOpacity
                      key={`st-${opt.value}`}
                      style={[styles.chip, selected && styles.chipSelected]}
                      onPress={() => {
                        setStartTime(opt.value);
                        setErrorMessage(null);
                      }}
                    >
                      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
              <TextInput
                style={styles.input}
                value={startTime}
                onChangeText={(val) => {
                  setStartTime(val);
                  setErrorMessage(null);
                }}
                placeholder="09:00"
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>End Time (24h HH:MM)</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipRow}
              >
                {TIME_OPTIONS.slice(1).map((opt) => {
                  const selected = endTime === opt.value;
                  return (
                    <TouchableOpacity
                      key={`et-${opt.value}`}
                      style={[styles.chip, selected && styles.chipSelected]}
                      onPress={() => {
                        setEndTime(opt.value);
                        setErrorMessage(null);
                      }}
                    >
                      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                        {opt.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
              <TextInput
                style={styles.input}
                value={endTime}
                onChangeText={(val) => {
                  setEndTime(val);
                  setErrorMessage(null);
                }}
                placeholder="16:00"
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
              />
            </View>

            {/* Batch-specific options */}
            {mode === 'batch' ? (
              <>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>
                    Slot Duration ({SLOT_DURATION_MIN}–{SLOT_DURATION_MAX} mins)
                  </Text>
                  <View style={styles.optionGrid}>
                    {DURATION_OPTIONS.map((mins) => {
                      const selected = parsedDuration === mins;
                      return (
                        <TouchableOpacity
                          key={`dur-${mins}`}
                          style={[styles.chip, selected && styles.chipSelected]}
                          onPress={() => {
                            setDurationText(String(mins));
                            setErrorMessage(null);
                          }}
                        >
                          <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                            {mins}m
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <TextInput
                    style={styles.input}
                    value={durationText}
                    onChangeText={(val) => {
                      setDurationText(val);
                      setErrorMessage(null);
                    }}
                    keyboardType="number-pad"
                    placeholder="30"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Break Between Slots (mins)</Text>
                  <View style={styles.optionGrid}>
                    {BREAK_OPTIONS.map((opt) => {
                      const selected = parsedBreak === opt.value;
                      return (
                        <TouchableOpacity
                          key={`brk-${opt.value}`}
                          style={[styles.chip, selected && styles.chipSelected]}
                          onPress={() => {
                            setBreakText(String(opt.value));
                            setErrorMessage(null);
                          }}
                        >
                          <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                            {opt.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <TextInput
                    style={styles.input}
                    value={breakText}
                    onChangeText={(val) => {
                      setBreakText(val);
                      setErrorMessage(null);
                    }}
                    keyboardType="number-pad"
                    placeholder="0"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>

                <View style={styles.switchRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.fieldLabel}>Exclude Weekends (Sat & Sun)</Text>
                    <Text style={styles.switchHint}>
                      Automatically skips Saturdays and Sundays across the range.
                    </Text>
                  </View>
                  <Switch
                    value={excludeWeekends}
                    onValueChange={handleToggleWeekendExclude}
                    trackColor={{ false: '#D1D5DB', true: Palette.primary.lightGreen }}
                    thumbColor={excludeWeekends ? Palette.primary.darkGreen : '#F9FAFB'}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Days of Week</Text>
                  <View style={styles.optionGrid}>
                    {WEEKDAY_OPTIONS.map((day) => {
                      const selected = daysOfWeek.includes(day.key);
                      return (
                        <TouchableOpacity
                          key={day.key}
                          style={[styles.chip, selected && styles.chipSelected]}
                          onPress={() => handleToggleWeekday(day.key, day.isWeekend)}
                        >
                          <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                            {day.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </>
            ) : null}

            {/* Live Estimate Box */}
            <View style={styles.estimateCard}>
              <Ionicons
                name={previewTotal > 0 ? 'checkmark-circle-outline' : 'information-circle-outline'}
                size={20}
                color={previewTotal > 0 ? Palette.primary.darkGreen : '#B45309'}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.estimateTitle}>
                  {previewTotal > 0
                    ? `Will create ~${previewTotal} inspection slot${previewTotal === 1 ? '' : 's'}`
                    : 'Schedule needs attention'}
                </Text>
                <Text style={styles.estimateSub}>
                  {mode === 'batch' && previewTotal > 0
                    ? `${startDate} to ${endDate} • ${dayCounts.calendarDays} calendar day${
                        dayCounts.calendarDays === 1 ? '' : 's'
                      } • ${dayCounts.activeDays} active inspection day${
                        dayCounts.activeDays === 1 ? '' : 's'
                      } (${previewPerDay} slot${previewPerDay === 1 ? '' : 's'}/day)${
                        batchChunks.length > 1
                          ? ` • Saved in ${batchChunks.length} sequential batches (max 60 days per batch)`
                          : ''
                      }`
                    : validationError || overlapError || 'Ready to save viewing window'}
                </Text>
              </View>
            </View>

            {errorMessage ? (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color={Palette.semantic.error} />
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            ) : null}
          </ScrollView>

          <View style={styles.footerRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={handleCancel}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.saveBtn, isSubmitting && { opacity: 0.7 }]}
              onPress={handleConfirm}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color={Palette.neutrals.white} />
              ) : (
                <Text style={styles.saveBtnText}>
                  {isEditMode
                    ? 'Add Viewing Slots'
                    : initialConfig
                    ? 'Update Schedule'
                    : 'Save Schedule'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const ConfigureSlotsModalComponent = ({
  visible,
  isEditMode = false,
  initialConfig = null,
  existingDrafts = [],
  isSubmitting = false,
  onClose,
  onSave,
}: ConfigureSlotsModalProps) => {
  const sheetKey = `${visible ? 'open' : 'closed'}-${initialConfig?.tempId ?? 'new'}`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={isSubmitting ? undefined : onClose}
    >
      {visible ? (
        <ConfigureSlotsSheetContent
          key={sheetKey}
          isEditMode={isEditMode}
          initialConfig={initialConfig}
          existingDrafts={existingDrafts}
          isSubmitting={isSubmitting}
          onClose={onClose}
          onSave={onSave}
        />
      ) : null}
    </Modal>
  );
};

export const ConfigureSlotsModal = React.memo(ConfigureSlotsModalComponent);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  backdropDismissArea: {
    flex: 1,
  },
  sheetContainer: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: '88%',
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    paddingBottom: SpacingScale.sm + 4,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  sheetTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  sheetSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  closeIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollBody: {
    flexGrow: 0,
  },
  scrollContent: {
    padding: SpacingScale.md,
    gap: SpacingScale.md,
  },
  modeSwitcher: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 9,
  },
  modeBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  modeBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
  },
  modeBtnTextActive: {
    color: Palette.neutrals.white,
  },
  fieldGroup: {
    gap: 8,
  },
  fieldLabel: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipSelected: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  chipText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
  },
  chipTextSelected: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  input: {
    backgroundColor: Palette.neutrals.offWhite,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.neutrals.offWhite,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  switchHint: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  estimateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    borderRadius: 12,
    padding: 12,
  },
  estimateTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  estimateSub: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    marginTop: 2,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    padding: 10,
  },
  errorText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.semantic.error,
    flex: 1,
  },
  footerRow: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.sm + 2,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.neutrals.white,
  },
  cancelBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
  },
  saveBtn: {
    flex: 1.5,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});

