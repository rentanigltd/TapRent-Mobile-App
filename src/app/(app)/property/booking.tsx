import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { DAYS_HEADER, TIME_SLOTS, usePropertyBooking } from '@/hooks/usePropertyBooking';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function InspectionBookingScreen() {
  const {
    router,
    monthTitle,
    calendarDays,
    isPrevDisabled,
    handlePrevMonth,
    handleNextMonth,
    selectedDay,
    selectedMonth,
    selectedYear,
    handleSelectDay,
    selectedTime,
    setSelectedTime,
    isBooking,
    handleConfirmSchedule,
  } = usePropertyBooking();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inspection Booking</Text>
        <TouchableOpacity style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="warning" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Escrow Protection Banner */}
        <View style={styles.escrowBanner}>
          <Ionicons name="lock-closed" size={20} color={Palette.primary.darkGreen} />
          <View style={styles.escrowTextContent}>
            <Text style={styles.escrowTitle}>Inspection Fee in Escrow</Text>
            <Text style={styles.escrowSubtext}>
              Your inspection fee is held in escrow until the inspection is completed.
            </Text>
          </View>
        </View>

        {/* Month Calendar Box */}
        <View style={styles.calendarCard}>
          <View style={styles.monthHeader}>
            <Text style={styles.monthTitle}>{monthTitle}</Text>
            <View style={styles.arrowRow}>
              <TouchableOpacity
                style={[styles.navBtn, isPrevDisabled && { opacity: 0.3 }]}
                onPress={handlePrevMonth}
                disabled={isPrevDisabled}
                activeOpacity={0.7}
              >
                <Ionicons name="chevron-back" size={18} color={Palette.neutrals.ink} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={handleNextMonth}
                activeOpacity={0.7}
              >
                <Ionicons name="chevron-forward" size={18} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Days Header */}
          <View style={styles.weekDaysRow}>
            {DAYS_HEADER.map((d, i) => (
              <Text key={i} style={styles.weekDayText}>{d}</Text>
            ))}
          </View>

          {/* Month Days Grid */}
          <View style={styles.daysGrid}>
            {calendarDays.map((item, idx) => {
              const isSelected =
                !item.isOtherMonth &&
                !item.isPast &&
                selectedDay === item.date &&
                selectedMonth === item.month &&
                selectedYear === item.year;

              return (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={item.isPast ? 1 : 0.8}
                  disabled={item.isOtherMonth || item.isPast}
                  onPress={() => handleSelectDay(item)}
                  style={[
                    styles.dateCell,
                    item.isOtherMonth && styles.dateCellMuted,
                    item.isPast && styles.dateCellPast,
                    item.hasInspection && styles.dateCellHasInspection,
                    isSelected && styles.dateCellSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.dateCellText,
                      item.isOtherMonth && styles.dateCellTextMuted,
                      item.isPast && styles.dateCellTextPast,
                      item.hasInspection && styles.dateCellTextHasInspection,
                      isSelected && styles.dateCellTextSelected,
                    ]}
                  >
                    {item.date}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Legend */}
          <View style={styles.legendRow}>
            <View style={styles.legendSquare} />
            <Text style={styles.legendText}>
              The shaded date indicates that there is at least one inspection for the day
            </Text>
          </View>
        </View>

        {/* Time Slot Section */}
        <Text style={styles.sectionTitle}>Time Slot</Text>
        <View style={styles.timeSlotsGrid}>
          {TIME_SLOTS.map((time, idx) => {
            const isSelected = selectedTime === time;
            return (
              <TouchableOpacity
                key={idx}
                activeOpacity={0.85}
                onPress={() => setSelectedTime(time)}
                style={[styles.timeBtn, isSelected && styles.timeBtnSelected]}
              >
                <Text style={[styles.timeBtnText, isSelected && styles.timeBtnTextSelected]}>
                  {time}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected Summary Card */}
        <Text style={styles.summaryText}>
          Tuesday {selectedDay}nd of September, 2026 at {selectedTime} is your preferred time for inspection
        </Text>

        {/* Action Button */}
        <TouchableOpacity
          style={styles.confirmBtn}
          activeOpacity={0.85}
          disabled={isBooking}
          onPress={handleConfirmSchedule}
        >
          {isBooking ? (
            <ActivityIndicator color={Palette.neutrals.white} size="small" />
          ) : (
            <Text style={styles.confirmBtnText}>Book & Deposit in Escrow</Text>
          )}
        </TouchableOpacity>

        <Text style={styles.footnoteText}>
          No Cash Refund Policy: If an inspection falls through, funds are not refunded to cash. Instead, you receive 1–10 Rating Authority based on your inventory inspection log.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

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
    flexGrow: 1,
    backgroundColor: Palette.neutrals.white,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  calendarCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: SpacingScale.md,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.md,
  },
  monthTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 16,
  },
  arrowRow: {
    flexDirection: 'row',
    gap: 12,
  },
  navBtn: {
    padding: 4,
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 8,
    marginBottom: 8,
  },
  weekDayText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    width: 36,
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  dateCell: {
    width: 38,
    height: 38,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 3,
  },
  dateCellMuted: {
    opacity: 0.3,
  },
  dateCellPast: {
    backgroundColor: '#F3F4F6',
    opacity: 0.3,
  },
  dateCellHasInspection: {
    backgroundColor: Palette.primary.darkGreen,
  },
  dateCellSelected: {
    borderWidth: 2,
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.neutrals.white,
  },
  dateCellText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  dateCellTextPast: {
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  dateCellTextMuted: {
    color: Palette.neutrals.ash,
  },
  dateCellTextHasInspection: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  dateCellTextSelected: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: SpacingScale.md,
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  legendSquare: {
    width: 16,
    height: 16,
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 3,
  },
  legendText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    flex: 1,
    fontSize: 11,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'space-between',
  },
  timeBtn: {
    width: '23%',
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeBtnSelected: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  timeBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  timeBtnTextSelected: {
    color: Palette.neutrals.white,
  },
  summaryText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    marginVertical: 4,
  },
  confirmBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  confirmBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  footnoteText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 16,
    marginBottom: SpacingScale.lg,
  },
  escrowBanner: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 14,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  escrowTextContent: {
    flex: 1,
  },
  escrowTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  escrowSubtext: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    lineHeight: 15,
  },
});
