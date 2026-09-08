import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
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
  title?: string;
  isServiceProvider?: boolean;
}

const DAYS = [
  { day: 'S', date: '6' },
  { day: 'M', date: '7' },
  { day: 'T', date: '8' },
  { day: 'W', date: '9' },
  { day: 'T', date: '10' },
  { day: 'F', date: '11', active: true },
  { day: 'S', date: '12' },
];

const INITIAL_INSPECTIONS = [
  {
    id: '1',
    time: '1:00pm',
    title: 'Inspection with Adewale Olushola for the listed property at 101 Ore, Ikate, Lagos',
    status: 'Upcoming',
    isExpanded: true,
  },
  {
    id: '2',
    time: '10:30am',
    title: 'Inspection with Adeola Olalekan for the listed property at Orogun, Ibadan',
    status: 'Upcoming',
    isExpanded: false,
  },
  {
    id: '3',
    time: '9:00am',
    title: 'Inspection with Dr. Folake Alabi for the listed property at Ring Road, Ibadan',
    status: 'Completed',
    isExpanded: false,
  },
];

export const CalendarModal: React.FC<CalendarModalProps> = ({
  visible,
  onClose,
  title = 'My Calendar',
  isServiceProvider = false,
}) => {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState('11');
  const [inspections, setInspections] = useState(INITIAL_INSPECTIONS);

  const handleMarkComplete = (id: string) => {
    setInspections((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'Completed' } : item
      )
    );
    toast.success('Inspection marked as completed');
  };

  const handleMarkIncomplete = (id: string) => {
    setInspections((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'Incomplete' } : item
      )
    );
    toast.info('Inspection status updated');
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header Bar */}
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Calendar Strip */}
          <View style={styles.calendarStrip}>
            <View style={styles.monthHeader}>
              <Ionicons name="chevron-back" size={16} color="rgba(255,255,255,0.7)" />
              <Text style={styles.monthTitle}>September 2026</Text>
              <Ionicons name="chevron-forward" size={16} color="rgba(255,255,255,0.7)" />
            </View>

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

          {/* Conditional View: Service Provider Empty State vs Inspections List */}
          {isServiceProvider ? (
            <View style={styles.emptyStateContainer}>
              <View style={styles.emptyGraphic}>
                <Ionicons name="calendar-outline" size={54} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.emptyTitle}>No plan for today yet</Text>
              <Text style={styles.emptySubtitle}>Accept all pending bookings to view plans</Text>
            </View>
          ) : (
            <View style={styles.inspectionsList}>
              {inspections.map((item) => (
                <View key={item.id} style={styles.inspectionCard}>
                  <View style={styles.timeHeaderRow}>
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

                  {/* Expanded Inspection Action Buttons matching Wireframe */}
                  {item.isExpanded && item.status !== 'Completed' && (
                    <View style={styles.cardActionsRow}>
                      <TouchableOpacity
                        style={styles.completeBtn}
                        activeOpacity={0.85}
                        onPress={() => handleMarkComplete(item.id)}
                      >
                        <Text style={styles.completeBtnText}>Complete inspection</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.incompleteBtn}
                        activeOpacity={0.85}
                        onPress={() => handleMarkIncomplete(item.id)}
                      >
                        <Text style={styles.incompleteBtnText}>Incomplete inspection</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}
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
    flexGrow: 1,
  },
  calendarStrip: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 20,
    padding: SpacingScale.md,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.md,
    paddingHorizontal: SpacingScale.sm,
  },
  monthTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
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
  inspectionsList: {
    gap: SpacingScale.md,
  },
  inspectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.sm,
  },
  timeHeaderRow: {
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
  cardActionsRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
    marginTop: 4,
  },
  completeBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 11,
  },
  incompleteBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  incompleteBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 11,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale['2xl'],
    gap: 8,
  },
  emptyGraphic: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 18,
  },
  emptySubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
});
