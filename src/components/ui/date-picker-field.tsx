import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import React, { useState } from 'react';
import {
  Keyboard,
  Modal,
  Platform,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';

export interface DatePickerFieldProps {
  label?: string;
  value: string;
  onChange: (isoDate: string) => void;
  placeholder?: string;
  error?: string;
  hint?: string;
  minimumDate?: Date;
  maximumDate?: Date;
  allowClear?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
}

/**
 * Formats a `Date` into `YYYY-MM-DD` using local calendar components
 * so timezone offsets never shift the selected day.
 */
export function formatLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Parses a `YYYY-MM-DD` string into a local `Date`, returning `undefined` when invalid/empty.
 */
export function parseIsoDateToLocal(value?: string): Date | undefined {
  const trimmed = (value || '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return undefined;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return undefined;
  }
  return parsed;
}

export const DatePickerField: React.FC<DatePickerFieldProps> = ({
  label,
  value,
  onChange,
  placeholder = 'YYYY-MM-DD',
  error,
  hint,
  minimumDate,
  maximumDate,
  allowClear = false,
  containerStyle,
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [iosDraftDate, setIosDraftDate] = useState<Date>(() => {
    return parseIsoDateToLocal(value) || new Date();
  });

  const resolvedDate = parseIsoDateToLocal(value) || new Date();

  const handleOpenPicker = () => {
    Keyboard.dismiss();
    setIosDraftDate(parseIsoDateToLocal(value) || new Date());
    setShowPicker(true);
  };

  const handleAndroidChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowPicker(false);
    if (event.type === 'set' && selectedDate) {
      onChange(formatLocalIsoDate(selectedDate));
    }
  };

  const handleIosConfirm = () => {
    onChange(formatLocalIsoDate(iosDraftDate));
    setShowPicker(false);
  };

  const handleIosCancel = () => {
    setShowPicker(false);
  };

  if (Platform.OS === 'web') {
    return (
      <View style={[styles.wrapper, containerStyle]}>
        {Boolean(label) && <Text style={styles.label}>{label}</Text>}
        <View
          style={[
            styles.fieldBox,
            Boolean(error) && styles.fieldBoxError,
          ]}
        >
          <Ionicons
            name="calendar-outline"
            size={18}
            color={Palette.primary.forestGreen}
            style={styles.calendarIcon}
          />
          <TextInput
            style={styles.webInput}
            value={value}
            onChangeText={onChange}
            placeholder={placeholder}
            placeholderTextColor={Palette.neutrals.ash}
          />
        </View>
        {Boolean(error) ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : Boolean(hint) ? (
          <Text style={styles.hintText}>{hint}</Text>
        ) : null}
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {Boolean(label) && <Text style={styles.label}>{label}</Text>}

      <View style={[styles.fieldBox, Boolean(error) && styles.fieldBoxError]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleOpenPicker}
          accessibilityRole="button"
          accessibilityLabel={label || 'Select date'}
          style={styles.fieldTrigger}
        >
          <Ionicons
            name="calendar-outline"
            size={18}
            color={Palette.primary.forestGreen}
            style={styles.calendarIcon}
          />
          <Text
            style={[styles.valueText, !value && styles.placeholderText]}
            numberOfLines={1}
          >
            {value || placeholder}
          </Text>
        </TouchableOpacity>

        {allowClear && Boolean(value) ? (
          <TouchableOpacity
            onPress={() => onChange('')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label || 'date'}`}
          >
            <Ionicons name="close-circle" size={18} color={Palette.neutrals.ash} />
          </TouchableOpacity>
        ) : null}
      </View>

      {Boolean(error) ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : Boolean(hint) ? (
        <Text style={styles.hintText}>{hint}</Text>
      ) : null}

      {/* Android native dialog picker */}
      {showPicker && Platform.OS === 'android' && (
        <DateTimePicker
          value={resolvedDate}
          mode="date"
          display="default"
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          onChange={handleAndroidChange}
        />
      )}

      {/* iOS compact sheet wrapper so side-by-side rows do not clip inline spinners */}
      {Platform.OS === 'ios' && (
        <Modal
          visible={showPicker}
          transparent
          animationType="slide"
          onRequestClose={handleIosCancel}
        >
          <TouchableOpacity
            style={styles.iosOverlay}
            activeOpacity={1}
            onPress={handleIosCancel}
          >
            <View
              style={styles.iosSheet}
              onStartShouldSetResponder={() => true}
            >
              <View style={styles.iosHeader}>
                <TouchableOpacity onPress={handleIosCancel} style={styles.iosActionBtn}>
                  <Text style={styles.iosCancelText}>Cancel</Text>
                </TouchableOpacity>
                <Text style={styles.iosTitle}>{label || 'Select Date'}</Text>
                <TouchableOpacity onPress={handleIosConfirm} style={styles.iosActionBtn}>
                  <Text style={styles.iosDoneText}>Done</Text>
                </TouchableOpacity>
              </View>

              <DateTimePicker
                value={iosDraftDate}
                mode="date"
                display="spinner"
                themeVariant="light"
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                onChange={(_event, selectedDate) => {
                  if (selectedDate) {
                    setIosDraftDate(selectedDate);
                  }
                }}
                style={styles.iosPicker}
              />
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </View>
  );
};

export default DatePickerField;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: SpacingScale.base,
    width: '100%',
  },
  label: {
    ...Typography.labelL,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    marginBottom: SpacingScale.xs,
  },
  fieldBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1.5,
    borderColor: '#48A174',
    borderRadius: BorderRadius.md,
    paddingHorizontal: SpacingScale.sm,
    gap: 8,
  },
  fieldBoxError: {
    borderColor: Palette.semantic.error,
  },
  fieldTrigger: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  calendarIcon: {
    marginRight: 2,
  },
  valueText: {
    flex: 1,
    ...Typography.bodyM,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  placeholderText: {
    color: Palette.neutrals.ash,
  },
  webInput: {
    flex: 1,
    height: '100%',
    ...Typography.bodyM,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  errorText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.semantic.error,
    marginTop: SpacingScale['2xs'],
    marginLeft: SpacingScale.xs,
  },
  hintText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: SpacingScale['2xs'],
    marginLeft: SpacingScale.xs,
  },
  iosOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  iosSheet: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 24,
  },
  iosHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  iosActionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  iosCancelText: {
    ...Typography.bodyM,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  iosTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  iosDoneText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  iosPicker: {
    width: '100%',
  },
});
