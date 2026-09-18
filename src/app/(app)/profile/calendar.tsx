import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useCalendar } from '@/hooks/useCalendar';
import { ApiInspectionItem } from '@/types/inspection';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CalendarScreen() {
  const router = useRouter();
  const { toast } = useToast();
  const {
    isServiceProvider,
    selectedDateIso,
    setSelectedDateIso,
    weekDays,
    monthYearTitle,
    filteredInspections,
    isLoading,
    isActionLoading,
    refreshing,
    handleRefresh,
    handlePrevWeek,
    handleNextWeek,
    handleGoToToday,
    handleMarkComplete,
    handleMarkIncomplete,
  } = useCalendar();

  const title = isServiceProvider ? 'My Schedule' : 'My Calendar';

  // Helper to format item display details
  const renderInspectionCard = (item: ApiInspectionItem, index: number) => {
    const bookingId = item.booking?.id || item.id || `insp-${index}`;
    const rawStatus = item.booking?.status || item.status || 'pending';
    const statusFormatted =
      rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase();

    // Time calculation
    const startTime = item.slot?.start_time || item.start_time || '09:00 AM';
    const endTime = item.slot?.end_time || item.end_time;
    const timeDisplay = endTime ? `${startTime} - ${endTime}` : startTime;

    // Title / Attendee info
    const propertyTitle =
      item.property?.address?.street ||
      item.property?.property_description ||
      item.property?.title ||
      'Listed Property Inspection';

    const attendeeName =
      item.tenant?.full_name ||
      item.host?.full_name ||
      'Client';

    const cardTitle =
      item.title ||
      `Inspection with ${attendeeName} for the property at ${propertyTitle}`;

    const isCompleted = String(rawStatus).toLowerCase() === 'completed';
    const isCancelled = String(rawStatus).toLowerCase() === 'cancelled';

    return (
      <View key={bookingId} style={styles.inspectionCard}>
        <View style={styles.timeHeaderRow}>
          <View style={styles.timeBadge}>
            <Ionicons name="time-outline" size={14} color={Palette.primary.darkGreen} />
            <Text style={styles.timeText}>{timeDisplay}</Text>
          </View>

          <View
            style={[
              styles.statusBadge,
              isCompleted
                ? styles.statusCompleted
                : isCancelled
                ? styles.statusCancelled
                : styles.statusUpcoming,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                isCompleted
                  ? styles.statusTextCompleted
                  : isCancelled
                  ? styles.statusTextCancelled
                  : styles.statusTextUpcoming,
              ]}
            >
              {statusFormatted}
            </Text>
          </View>
        </View>

        <Text style={styles.inspectionTitle}>{cardTitle}</Text>

        {!isCompleted && !isCancelled && (
          <View style={styles.cardActionsRow}>
            <TouchableOpacity
              style={[styles.completeBtn, isActionLoading && styles.disabledBtn]}
              activeOpacity={0.85}
              disabled={isActionLoading}
              onPress={() => handleMarkComplete(bookingId)}
            >
              <Text style={styles.completeBtnText}>Complete inspection</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.incompleteBtn, isActionLoading && styles.disabledBtn]}
              activeOpacity={0.85}
              disabled={isActionLoading}
              onPress={() => handleMarkIncomplete(bookingId)}
            >
              <Text style={styles.incompleteBtnText}>Incomplete inspection</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title}</Text>
        <TouchableOpacity
          style={styles.iconBtn}
          activeOpacity={0.7}
          onPress={() => toast.info('Support team is available 24/7')}
        >
          <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.primary.darkGreen}
            colors={[Palette.primary.darkGreen]}
          />
        }
      >
        {/* Dynamic Calendar Strip */}
        <View style={styles.calendarStrip}>
          <View style={styles.monthHeader}>
            <TouchableOpacity
              onPress={handlePrevWeek}
              style={styles.navArrowBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={18} color="rgba(255,255,255,0.9)" />
            </TouchableOpacity>

            <View style={styles.monthTitleContainer}>
              <Text style={styles.monthTitle}>{monthYearTitle}</Text>
              <TouchableOpacity
                style={styles.todayPill}
                activeOpacity={0.8}
                onPress={handleGoToToday}
              >
                <Text style={styles.todayPillText}>Today</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleNextWeek}
              style={styles.navArrowBtn}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.9)" />
            </TouchableOpacity>
          </View>

          <View style={styles.daysRow}>
            {weekDays.map((item) => (
              <TouchableOpacity
                key={item.isoDate}
                activeOpacity={0.8}
                style={[
                  styles.dayCard,
                  item.isSelected && styles.dayCardSelected,
                  item.isToday && !item.isSelected && styles.dayCardToday,
                ]}
                onPress={() => setSelectedDateIso(item.isoDate)}
              >
                <Text
                  style={[
                    styles.dayLabel,
                    item.isSelected && styles.dayTextSelected,
                  ]}
                >
                  {item.dayLabel}
                </Text>
                <Text
                  style={[
                    styles.dateText,
                    item.isSelected && styles.dayTextSelected,
                  ]}
                >
                  {item.dateNum}
                </Text>

                {/* Event Dot Indicator */}
                {item.hasEvents && (
                  <View
                    style={[
                      styles.dotIndicator,
                      item.isSelected ? styles.dotSelected : styles.dotDefault,
                    ]}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Content View */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Fetching schedule...</Text>
          </View>
        ) : isServiceProvider ? (
          <View style={styles.emptyStateContainer}>
            <View style={styles.emptyGraphic}>
              <Ionicons
                name="calendar-outline"
                size={48}
                color={Palette.primary.darkGreen}
              />
            </View>
            <Text style={styles.emptyTitle}>No plan for today yet</Text>
            <Text style={styles.emptySubtitle}>
              Accept all pending bookings to view plans
            </Text>
          </View>
        ) : filteredInspections.length > 0 ? (
          <View style={styles.inspectionsList}>
            {filteredInspections.map(renderInspectionCard)}
          </View>
        ) : (
          <View style={styles.emptyStateContainer}>
            <View style={styles.emptyGraphic}>
              <Ionicons
                name="calendar-outline"
                size={48}
                color={Palette.primary.darkGreen}
              />
            </View>
            <Text style={styles.emptyTitle}>No inspections scheduled</Text>
            <Text style={styles.emptySubtitle}>
              There are no inspections or plans for {selectedDateIso}
            </Text>
          </View>
        )}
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
    backgroundColor: Palette.neutrals.offWhite,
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
    paddingHorizontal: SpacingScale.xs,
  },
  monthTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  monthTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  todayPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  todayPillText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 10,
  },
  navArrowBtn: {
    padding: 6,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dayCard: {
    width: 42,
    height: 60,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    position: 'relative',
  },
  dayCardToday: {
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  dayCardSelected: {
    backgroundColor: Palette.neutrals.white,
  },
  dayLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.primary.lightGreen,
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
  dotIndicator: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 2,
  },
  dotDefault: {
    backgroundColor: Palette.semantic.successGreen,
  },
  dotSelected: {
    backgroundColor: Palette.primary.darkGreen,
  },
  inspectionsList: {
    gap: SpacingScale.md,
  },
  inspectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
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
    backgroundColor: Palette.semantic.warningBg,
  },
  statusCompleted: {
    backgroundColor: Palette.semantic.successBg,
  },
  statusCancelled: {
    backgroundColor: Palette.semantic.errorBg,
  },
  statusText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
  },
  statusTextUpcoming: {
    color: Palette.semantic.warning,
  },
  statusTextCompleted: {
    color: Palette.semantic.successGreen,
  },
  statusTextCancelled: {
    color: Palette.semantic.error,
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
  disabledBtn: {
    opacity: 0.6,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale['2xl'],
    gap: SpacingScale.sm,
  },
  loadingText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale['2xl'],
    gap: 8,
  },
  emptyGraphic: {
    width: 76,
    height: 76,
    borderRadius: 38,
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
    textAlign: 'center',
    paddingHorizontal: SpacingScale.md,
  },
});
