import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface CalendarModalProps {
  visible: boolean;
  onClose: () => void;
}

const DAYS = [
  { day: 'S', date: '7' },
  { day: 'M', date: '8' },
  { day: 'T', date: '9' },
  { day: 'W', date: '10' },
  { day: 'T', date: '11' },
  { day: 'F', date: '12', active: true },
  { day: 'S', date: '13' },
];

const INSPECTIONS = [
  {
    id: '1',
    time: '1:00pm',
    title: 'Inspection with Adeola Olalekan for the listed property at Orogun, Ibadan',
    status: 'Upcoming',
  },
  {
    id: '2',
    time: '3:30pm',
    title: 'Inspection with Babatunde Raji for the listed property at Bodija, Ibadan',
    status: 'Upcoming',
  },
  {
    id: '3',
    time: '5:00pm',
    title: 'Inspection with Dr. Folake Alabi for the listed property at Ring Road, Ibadan',
    status: 'Completed',
  },
];

export const CalendarModal: React.FC<CalendarModalProps> = ({ visible, onClose }) => {
  const [selectedDate, setSelectedDate] = useState('12');

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header Bar */}
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Calendar</Text>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Calendar Strip */}
          <View style={styles.calendarStrip}>
            <Text style={styles.monthTitle}>September 2026</Text>
            <View style={styles.daysRow}>
              {DAYS.map((item, idx) => {
                const isSelected = selectedDate === item.date;
                return (
                  <TouchableOpacity
                    key={idx}
                    activeOpacity={0.8}
                    style={[styles.dayCard, isSelected && styles.dayCardSelected]}
                    onPress={() => setSelectedDate(item.date)}
                  >
                    <Text style={[styles.dayLabel, isSelected && styles.dayTextSelected]}>
                      {item.day}
                    </Text>
                    <Text style={[styles.dateText, isSelected && styles.dayTextSelected]}>
                      {item.date}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Inspections List */}
          <Text style={styles.sectionHeader}>Inspections Schedule</Text>

          <View style={styles.inspectionsList}>
            {INSPECTIONS.map((item) => (
              <View key={item.id} style={styles.inspectionCard}>
                <View style={styles.inspectionHeader}>
                  <View style={styles.timeBadge}>
                    <Ionicons name="time-outline" size={14} color={Palette.primary.darkGreen} />
                    <Text style={styles.timeText}>{item.time}</Text>
                  </View>

                  <View
                    style={[
                      styles.statusBadge,
                      item.status === 'Completed' ? styles.statusCompleted : styles.statusUpcoming,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusText,
                        item.status === 'Completed' ? styles.statusTextCompleted : styles.statusTextUpcoming,
                      ]}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>

                <Text style={styles.inspectionTitle}>{item.title}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.lg,
  },
  calendarStrip: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 20,
    padding: SpacingScale.md,
  },
  monthTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    textAlign: 'center',
    marginBottom: SpacingScale.md,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCard: {
    width: 40,
    height: 56,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dayCardSelected: {
    backgroundColor: Palette.neutrals.white,
  },
  dayLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: '#A7F3D0',
    fontSize: 11,
  },
  dateText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  dayTextSelected: {
    color: Palette.primary.darkGreen,
  },
  sectionHeader: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  inspectionsList: {
    gap: SpacingScale.md,
  },
  inspectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.xs,
  },
  inspectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  timeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusUpcoming: {
    backgroundColor: '#FEF3C7',
  },
  statusCompleted: {
    backgroundColor: '#D1FAE5',
  },
  statusText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
  },
  statusTextUpcoming: {
    color: '#D97706',
  },
  statusTextCompleted: {
    color: '#059669',
  },
  inspectionTitle: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    lineHeight: 20,
  },
});
