import { Palette, SpacingScale, Typography } from '@/constants/theme';
import {
  useCalendar,
  ScheduleEventItem,
  InventoryChecklistData,
} from '@/hooks/useCalendar';
import { ApiInspectionItem } from '@/types/inspection';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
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
    filteredScheduleEvents,
    isLoading,
    refreshing,
    handleRefresh,
    handlePrevWeek,
    handleNextWeek,
    handleGoToToday,
    handleRescheduleInspection,
    handleCancelInspection,
    handleCompleteInventoryLog,
    handleDeleteInspection,
    handleAddScheduleEvent,
    handleEditScheduleEvent,
    handleDeleteScheduleEvent,
    handleToggleScheduleEventStatus,
  } = useCalendar();

  // Tab switch for users who want to toggle between Inspections and Job Schedule
  const [activeTab, setActiveTab] = useState<'inspections' | 'schedule'>(
    isServiceProvider ? 'schedule' : 'inspections'
  );

  // Modal States
  // 1. Reschedule Modal
  const [rescheduleModalVisible, setRescheduleModalVisible] = useState(false);
  const [targetInspectionId, setTargetInspectionId] = useState<string>('');
  const [rescheduleDate, setRescheduleDate] = useState<string>('');
  const [rescheduleTime, setRescheduleTime] = useState<string>('10:00 AM');

  // 2. Cancel Modal
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancelReason, setCancelReason] = useState<string>('Schedule conflict');

  // 3. Inventory Log & Complete Modal
  const [inventoryModalVisible, setInventoryModalVisible] = useState(false);
  const [inventoryLog, setInventoryLog] = useState<InventoryChecklistData>({
    doorsAndLocks: true,
    windowsAndGlass: true,
    electricalAndFittings: true,
    plumbingAndTaps: true,
    wallsAndPaint: true,
    keysVerified: true,
    conditionRating: 9,
    notes: '',
  });

  // 4. Service Provider Add/Edit Schedule Modal
  const [eventModalVisible, setEventModalVisible] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventTitle, setEventTitle] = useState('');
  const [eventClient, setEventClient] = useState('');
  const [eventPhone, setEventPhone] = useState('');
  const [eventDate, setEventDate] = useState(selectedDateIso);
  const [eventTime, setEventTime] = useState('09:00 AM');
  const [eventLocation, setEventLocation] = useState('');
  const [eventNotes, setEventNotes] = useState('');

  const title = isServiceProvider ? 'My Schedule' : 'My Calendar';

  // Open Reschedule Modal
  const openRescheduleModal = (inspectionId: string) => {
    setTargetInspectionId(inspectionId);
    setRescheduleDate(selectedDateIso);
    setRescheduleModalVisible(true);
  };

  // Open Cancel Modal
  const openCancelModal = (inspectionId: string) => {
    setTargetInspectionId(inspectionId);
    setCancelModalVisible(true);
  };

  // Open Inventory Modal
  const openInventoryModal = (inspectionId: string) => {
    setTargetInspectionId(inspectionId);
    setInventoryModalVisible(true);
  };

  // Open Add Event Modal
  const openAddEventModal = () => {
    setEditingEventId(null);
    setEventTitle('');
    setEventClient('');
    setEventPhone('');
    setEventDate(selectedDateIso);
    setEventTime('10:00 AM');
    setEventLocation('');
    setEventNotes('');
    setEventModalVisible(true);
  };

  // Open Edit Event Modal
  const openEditEventModal = (item: ScheduleEventItem) => {
    setEditingEventId(item.id);
    setEventTitle(item.title);
    setEventClient(item.clientName);
    setEventPhone(item.clientPhone || '');
    setEventDate(item.date);
    setEventTime(item.startTime);
    setEventLocation(item.location);
    setEventNotes(item.notes || '');
    setEventModalVisible(true);
  };

  // Save Event Handler
  const handleSaveEvent = () => {
    if (!eventTitle.trim() || !eventClient.trim()) {
      toast.error('Please enter a job title and client name');
      return;
    }

    if (editingEventId) {
      handleEditScheduleEvent({
        id: editingEventId,
        title: eventTitle.trim(),
        clientName: eventClient.trim(),
        clientPhone: eventPhone.trim(),
        date: eventDate,
        startTime: eventTime,
        location: eventLocation.trim() || 'Client Address',
        notes: eventNotes.trim(),
        status: 'upcoming',
      });
    } else {
      handleAddScheduleEvent({
        title: eventTitle.trim(),
        clientName: eventClient.trim(),
        clientPhone: eventPhone.trim(),
        date: eventDate,
        startTime: eventTime,
        location: eventLocation.trim() || 'Client Address',
        notes: eventNotes.trim(),
        status: 'upcoming',
      });
    }

    setEventModalVisible(false);
  };

  // Render Inspection Card
  const renderInspectionCard = (item: any, index: number) => {
    const bookingId = item.computedId || item.booking?.id || item.id || `insp-${index}`;
    const rawStatus = item.computedStatus || item.booking?.status || item.status || 'pending';
    const statusFormatted =
      rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase();

    const timeDisplay = item.computedTime || item.slot?.start_time || '10:00 AM';

    const propertyTitle =
      item.property?.address?.street ||
      item.property?.property_description ||
      item.property?.title ||
      'Listed Property Inspection';

    const attendeeName =
      item.tenant?.full_name || item.host?.full_name || 'Client';

    const cardTitle =
      item.title ||
      `Inspection with ${attendeeName} for property at ${propertyTitle}`;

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

        {isCancelled && item.cancellationReason && (
          <View style={styles.cancellationNoticeBox}>
            <Ionicons name="information-circle" size={14} color="#EF4444" />
            <Text style={styles.cancellationNoticeText}>
              Reason: {item.cancellationReason}
            </Text>
          </View>
        )}

        {isCompleted && item.inventoryLog && (
          <View style={styles.inventoryLoggedBadge}>
            <Ionicons name="checkmark-done-circle" size={15} color="#059669" />
            <Text style={styles.inventoryLoggedText}>
              Inventory Log Verified ({item.inventoryLog.conditionRating}/10 Rating)
            </Text>
          </View>
        )}

        {!isCompleted && !isCancelled ? (
          <View style={styles.cardActionsContainer}>
            <View style={styles.cardActionsRow}>
              <TouchableOpacity
                style={styles.completeBtn}
                activeOpacity={0.85}
                onPress={() => openInventoryModal(bookingId)}
              >
                <Ionicons name="clipboard-outline" size={14} color="#FFFFFF" style={{ marginRight: 4 }} />
                <Text style={styles.completeBtnText}>Complete & Log</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.rescheduleBtn}
                activeOpacity={0.85}
                onPress={() => openRescheduleModal(bookingId)}
              >
                <Ionicons name="calendar-outline" size={14} color={Palette.primary.darkGreen} style={{ marginRight: 4 }} />
                <Text style={styles.rescheduleBtnText}>Reschedule</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.secondaryActionsRow}>
              <TouchableOpacity
                style={styles.cancelLinkBtn}
                onPress={() => openCancelModal(bookingId)}
                activeOpacity={0.7}
              >
                <Text style={styles.cancelLinkText}>Cancel Inspection</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteLinkBtn}
                onPress={() => handleDeleteInspection(bookingId)}
                activeOpacity={0.7}
              >
                <Ionicons name="trash-outline" size={14} color="#9CA3AF" />
                <Text style={styles.deleteLinkText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.finishedActionsRow}>
            <TouchableOpacity
              style={styles.deleteLinkBtn}
              onPress={() => handleDeleteInspection(bookingId)}
              activeOpacity={0.7}
            >
              <Ionicons name="trash-outline" size={14} color="#9CA3AF" />
              <Text style={styles.deleteLinkText}>Remove Record</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  // Render Service Provider Schedule Event Card
  const renderScheduleCard = (item: ScheduleEventItem) => {
    const isCompleted = item.status === 'completed';

    return (
      <View key={item.id} style={styles.scheduleCard}>
        <View style={styles.timeHeaderRow}>
          <View style={styles.scheduleTimeBadge}>
            <Ionicons name="time" size={14} color="#2563EB" />
            <Text style={styles.scheduleTimeText}>{item.startTime} {item.endTime ? `- ${item.endTime}` : ''}</Text>
          </View>

          <TouchableOpacity
            style={[
              styles.statusBadge,
              isCompleted ? styles.statusCompleted : styles.statusUpcoming,
            ]}
            onPress={() => handleToggleScheduleEventStatus(item.id)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.statusText,
                isCompleted ? styles.statusTextCompleted : styles.statusTextUpcoming,
              ]}
            >
              {isCompleted ? '✓ Completed' : '• Scheduled'}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.scheduleTitle}>{item.title}</Text>

        <View style={styles.scheduleMetaRow}>
          <Ionicons name="person-outline" size={14} color="#4B5563" />
          <Text style={styles.scheduleMetaText}>{item.clientName}</Text>
          {item.clientPhone && (
            <Text style={styles.schedulePhoneText}>({item.clientPhone})</Text>
          )}
        </View>

        <View style={styles.scheduleMetaRow}>
          <Ionicons name="location-outline" size={14} color="#4B5563" />
          <Text style={styles.scheduleMetaText} numberOfLines={1}>{item.location}</Text>
        </View>

        {item.notes && (
          <View style={styles.scheduleNotesBox}>
            <Text style={styles.scheduleNotesText}>{item.notes}</Text>
          </View>
        )}

        <View style={styles.scheduleActionsRow}>
          <TouchableOpacity
            style={[styles.scheduleToggleBtn, isCompleted && styles.scheduleToggleBtnDone]}
            onPress={() => handleToggleScheduleEventStatus(item.id)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={isCompleted ? 'reload-outline' : 'checkmark-circle-outline'}
              size={15}
              color={isCompleted ? '#4B5563' : '#FFFFFF'}
            />
            <Text style={[styles.scheduleToggleBtnText, isCompleted && { color: '#4B5563' }]}>
              {isCompleted ? 'Mark Upcoming' : 'Mark Done'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.scheduleEditBtn}
            onPress={() => openEditEventModal(item)}
            activeOpacity={0.8}
          >
            <Ionicons name="create-outline" size={15} color={Palette.primary.darkGreen} />
            <Text style={styles.scheduleEditBtnText}>Edit</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.scheduleDeleteBtn}
            onPress={() => handleDeleteScheduleEvent(item.id)}
            activeOpacity={0.8}
          >
            <Ionicons name="trash-outline" size={15} color="#EF4444" />
          </TouchableOpacity>
        </View>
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
          style={styles.addHeaderBtn}
          activeOpacity={0.8}
          onPress={openAddEventModal}
        >
          <Ionicons name="add-circle" size={26} color={Palette.neutrals.white} />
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

        {/* View Switcher Tabs (Inspections vs Schedule) */}
        <View style={styles.tabToggleRow}>
          <TouchableOpacity
            style={[
              styles.tabToggleBtn,
              activeTab === 'inspections' && styles.tabToggleBtnActive,
            ]}
            onPress={() => setActiveTab('inspections')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="home-outline"
              size={15}
              color={activeTab === 'inspections' ? Palette.primary.darkGreen : '#6B7280'}
            />
            <Text
              style={[
                styles.tabToggleText,
                activeTab === 'inspections' && styles.tabToggleTextActive,
              ]}
            >
              Inspections ({filteredInspections.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabToggleBtn,
              activeTab === 'schedule' && styles.tabToggleBtnActive,
            ]}
            onPress={() => setActiveTab('schedule')}
            activeOpacity={0.8}
          >
            <Ionicons
              name="briefcase-outline"
              size={15}
              color={activeTab === 'schedule' ? Palette.primary.darkGreen : '#6B7280'}
            />
            <Text
              style={[
                styles.tabToggleText,
                activeTab === 'schedule' && styles.tabToggleTextActive,
              ]}
            >
              Job Schedule ({filteredScheduleEvents.length})
            </Text>
          </TouchableOpacity>
        </View>

        {/* List Content */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Fetching calendar events...</Text>
          </View>
        ) : activeTab === 'inspections' ? (
          filteredInspections.length > 0 ? (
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
                There are no property inspections booked for {selectedDateIso}
              </Text>
            </View>
          )
        ) : (
          /* Service Provider / Job Schedule Tab */
          <View>
            <View style={styles.scheduleHeaderRow}>
              <Text style={styles.sectionHeaderTitle}>Job & Task Agenda</Text>
              <TouchableOpacity
                style={styles.addScheduleSmallBtn}
                onPress={openAddEventModal}
                activeOpacity={0.8}
              >
                <Ionicons name="add" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.addScheduleSmallBtnText}>Add Event</Text>
              </TouchableOpacity>
            </View>

            {filteredScheduleEvents.length > 0 ? (
              <View style={styles.inspectionsList}>
                {filteredScheduleEvents.map(renderScheduleCard)}
              </View>
            ) : (
              <View style={styles.emptyStateContainer}>
                <View style={[styles.emptyGraphic, { backgroundColor: '#EFF6FF' }]}>
                  <Ionicons name="construct-outline" size={48} color="#2563EB" />
                </View>
                <Text style={styles.emptyTitle}>No job schedules for today</Text>
                <Text style={styles.emptySubtitle}>
                  Tap "+ Add Event" to plan your tasks and job schedule for {selectedDateIso}
                </Text>
                <TouchableOpacity
                  style={styles.primaryAddBtn}
                  onPress={openAddEventModal}
                  activeOpacity={0.85}
                >
                  <Ionicons name="add" size={18} color="#FFFFFF" />
                  <Text style={styles.primaryAddBtnText}>Add Schedule Event</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* 1. RESCHEDULE MODAL */}
      <Modal
        visible={rescheduleModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRescheduleModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <View style={styles.modalIconCircle}>
                <Ionicons name="calendar" size={24} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.modalTitle}>Reschedule Inspection</Text>
              <Text style={styles.modalSub}>
                Select a new date and time for your property inspection.
              </Text>
            </View>

            <Text style={styles.fieldLabel}>New Inspection Date (YYYY-MM-DD)</Text>
            <TextInput
              style={styles.inputField}
              value={rescheduleDate}
              onChangeText={setRescheduleDate}
              placeholder="e.g. 2026-10-05"
            />

            <Text style={styles.fieldLabel}>Select Preferred Time</Text>
            <View style={styles.timeSlotRow}>
              {['09:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'].map((slot) => (
                <TouchableOpacity
                  key={slot}
                  style={[
                    styles.timeSlotPill,
                    rescheduleTime === slot && styles.timeSlotPillActive,
                  ]}
                  onPress={() => setRescheduleTime(slot)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.timeSlotText,
                      rescheduleTime === slot && styles.timeSlotTextActive,
                    ]}
                  >
                    {slot}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setRescheduleModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirmBtn}
                onPress={() => {
                  handleRescheduleInspection(
                    targetInspectionId,
                    rescheduleDate,
                    rescheduleTime
                  );
                  setRescheduleModalVisible(false);
                }}
              >
                <Text style={styles.modalConfirmBtnText}>Confirm Reschedule</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 2. CANCEL MODAL */}
      <Modal
        visible={cancelModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCancelModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeaderRow}>
              <View style={[styles.modalIconCircle, { backgroundColor: '#FEE2E2' }]}>
                <Ionicons name="close-circle" size={24} color="#EF4444" />
              </View>
              <Text style={styles.modalTitle}>Cancel Inspection</Text>
              <Text style={styles.modalSub}>
                Please state the reason for canceling this inspection.
              </Text>
            </View>

            <View style={styles.reasonList}>
              {[
                'Schedule conflict',
                'Found another property',
                'Host / Agent unavailable',
                'Transportation / Distance issue',
                'Emergency / Other',
              ].map((reason) => (
                <TouchableOpacity
                  key={reason}
                  style={[
                    styles.reasonOption,
                    cancelReason === reason && styles.reasonOptionActive,
                  ]}
                  onPress={() => setCancelReason(reason)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name={
                      cancelReason === reason
                        ? 'radio-button-on'
                        : 'radio-button-off'
                    }
                    size={18}
                    color={
                      cancelReason === reason
                        ? '#EF4444'
                        : '#9CA3AF'
                    }
                  />
                  <Text
                    style={[
                      styles.reasonOptionText,
                      cancelReason === reason && styles.reasonOptionTextActive,
                    ]}
                  >
                    {reason}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalActionsRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setCancelModalVisible(false)}
              >
                <Text style={styles.modalCancelBtnText}>Dismiss</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirmBtn, { backgroundColor: '#EF4444' }]}
                onPress={() => {
                  handleCancelInspection(targetInspectionId, cancelReason);
                  setCancelModalVisible(false);
                }}
              >
                <Text style={styles.modalConfirmBtnText}>Cancel Booking</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 3. INVENTORY LOG COMPLETION MODAL */}
      <Modal
        visible={inventoryModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setInventoryModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView
            contentContainerStyle={styles.inventoryScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.modalCard}>
              <View style={styles.modalHeaderRow}>
                <View style={[styles.modalIconCircle, { backgroundColor: '#ECFDF5' }]}>
                  <Ionicons name="clipboard-outline" size={24} color="#059669" />
                </View>
                <Text style={styles.modalTitle}>Inspection Inventory Log</Text>
                <Text style={styles.modalSub}>
                  Complete this checklist to confirm inspection execution and log property condition.
                </Text>
              </View>

              {/* Checklist Switches */}
              <View style={styles.checklistGroup}>
                {[
                  { key: 'doorsAndLocks', label: 'Doors, Deadbolts & Keys verified' },
                  { key: 'windowsAndGlass', label: 'Windows & Glass Panels Intact' },
                  { key: 'electricalAndFittings', label: 'Electrical Sockets & Lighting Functional' },
                  { key: 'plumbingAndTaps', label: 'Plumbing, Taps & Water Pressure Active' },
                  { key: 'wallsAndPaint', label: 'Walls, Ceiling & Floor Condition Acceptable' },
                  { key: 'keysVerified', label: 'Key Set Handover or Verification Completed' },
                ].map((item) => (
                  <View key={item.key} style={styles.checkRow}>
                    <Text style={styles.checkLabel}>{item.label}</Text>
                    <Switch
                      value={(inventoryLog as any)[item.key]}
                      onValueChange={(val) =>
                        setInventoryLog((prev) => ({ ...prev, [item.key]: val }))
                      }
                      trackColor={{ false: '#D1D5DB', true: Palette.primary.darkGreen }}
                      thumbColor="#FFFFFF"
                    />
                  </View>
                ))}
              </View>

              {/* Rating Authority 1-10 */}
              <Text style={styles.fieldLabel}>
                Rating Authority Score: {inventoryLog.conditionRating}/10
              </Text>
              <View style={styles.ratingRow}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <TouchableOpacity
                    key={num}
                    style={[
                      styles.ratingNumberBox,
                      inventoryLog.conditionRating === num && styles.ratingNumberBoxActive,
                    ]}
                    onPress={() =>
                      setInventoryLog((prev) => ({ ...prev, conditionRating: num }))
                    }
                  >
                    <Text
                      style={[
                        styles.ratingNumberText,
                        inventoryLog.conditionRating === num && styles.ratingNumberTextActive,
                      ]}
                    >
                      {num}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.fieldLabel}>Inventory Notes & Remarks</Text>
              <TextInput
                style={styles.inventoryTextArea}
                value={inventoryLog.notes}
                onChangeText={(text) =>
                  setInventoryLog((prev) => ({ ...prev, notes: text }))
                }
                placeholder="Log any noticeable defects, damages or key meter readings..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
              />

              <View style={styles.modalActionsRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setInventoryModalVisible(false)}
                >
                  <Text style={styles.modalCancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalConfirmBtn}
                  onPress={() => {
                    handleCompleteInventoryLog(targetInspectionId, inventoryLog);
                    setInventoryModalVisible(false);
                  }}
                >
                  <Text style={styles.modalConfirmBtnText}>Log & Complete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* 4. SERVICE PROVIDER SCHEDULE MODAL (ADD / EDIT) */}
      <Modal
        visible={eventModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEventModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView
            contentContainerStyle={styles.inventoryScrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.modalCard}>
              <View style={styles.modalHeaderRow}>
                <View style={[styles.modalIconCircle, { backgroundColor: '#EFF6FF' }]}>
                  <Ionicons name="construct" size={24} color="#2563EB" />
                </View>
                <Text style={styles.modalTitle}>
                  {editingEventId ? 'Edit Job Schedule' : 'Add Job Schedule'}
                </Text>
                <Text style={styles.modalSub}>
                  Record an appointment or repair task in your calendar.
                </Text>
              </View>

              <Text style={styles.fieldLabel}>Job Title / Service</Text>
              <TextInput
                style={styles.inputField}
                value={eventTitle}
                onChangeText={setEventTitle}
                placeholder="e.g. Electrical Fault Repair"
              />

              <Text style={styles.fieldLabel}>Client Name</Text>
              <TextInput
                style={styles.inputField}
                value={eventClient}
                onChangeText={setEventClient}
                placeholder="e.g. Chief Adeleke"
              />

              <Text style={styles.fieldLabel}>Client Phone Number (Optional)</Text>
              <TextInput
                style={styles.inputField}
                value={eventPhone}
                onChangeText={setEventPhone}
                placeholder="e.g. +234 801 234 5678"
                keyboardType="phone-pad"
              />

              <View style={styles.twoColumnRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Date (YYYY-MM-DD)</Text>
                  <TextInput
                    style={styles.inputField}
                    value={eventDate}
                    onChangeText={setEventDate}
                    placeholder="2026-10-02"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Time</Text>
                  <TextInput
                    style={styles.inputField}
                    value={eventTime}
                    onChangeText={setEventTime}
                    placeholder="10:00 AM"
                  />
                </View>
              </View>

              <Text style={styles.fieldLabel}>Job Location / Address</Text>
              <TextInput
                style={styles.inputField}
                value={eventLocation}
                onChangeText={setEventLocation}
                placeholder="e.g. Plot 15, Admiralty Way, Lekki"
              />

              <Text style={styles.fieldLabel}>Task Notes (Optional)</Text>
              <TextInput
                style={styles.inventoryTextArea}
                value={eventNotes}
                onChangeText={setEventNotes}
                placeholder="Add instructions, tools required, or material estimates..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
              />

              <View style={styles.modalActionsRow}>
                <TouchableOpacity
                  style={styles.modalCancelBtn}
                  onPress={() => setEventModalVisible(false)}
                >
                  <Text style={styles.modalCancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.modalConfirmBtn}
                  onPress={handleSaveEvent}
                >
                  <Text style={styles.modalConfirmBtnText}>Save Schedule</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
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
  addHeaderBtn: {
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
    gap: SpacingScale.md,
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
  tabToggleRow: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    padding: 4,
    gap: 6,
  },
  tabToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  tabToggleBtnActive: {
    backgroundColor: Palette.neutrals.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabToggleText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#6B7280',
  },
  tabToggleTextActive: {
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
  cancellationNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEE2E2',
    padding: 8,
    borderRadius: 8,
    gap: 6,
  },
  cancellationNoticeText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#B91C1C',
  },
  inventoryLoggedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    padding: 8,
    borderRadius: 8,
    gap: 6,
  },
  inventoryLoggedText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: '#059669',
  },
  cardActionsContainer: {
    gap: 8,
    marginTop: 4,
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  completeBtn: {
    flex: 1.2,
    height: 38,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 12,
  },
  rescheduleBtn: {
    flex: 1,
    height: 38,
    borderRadius: 10,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rescheduleBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
    marginTop: 2,
  },
  finishedActionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 2,
  },
  cancelLinkBtn: {
    paddingVertical: 4,
  },
  cancelLinkText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: '#EF4444',
  },
  deleteLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  deleteLinkText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#9CA3AF',
  },
  scheduleCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  scheduleTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  scheduleTimeText: {
    fontSize: 11,
    fontFamily: 'P700',
    color: '#2563EB',
  },
  scheduleTitle: {
    fontSize: 15,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  scheduleMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scheduleMetaText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#4B5563',
    flex: 1,
  },
  schedulePhoneText: {
    fontSize: 12,
    fontFamily: 'P400',
    color: '#6B7280',
  },
  scheduleNotesBox: {
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  scheduleNotesText: {
    fontSize: 11,
    fontFamily: 'P400',
    color: '#64748B',
    fontStyle: 'italic',
  },
  scheduleActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  scheduleToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#059669',
  },
  scheduleToggleBtnDone: {
    backgroundColor: '#E5E7EB',
  },
  scheduleToggleBtnText: {
    fontSize: 12,
    fontFamily: 'P700',
    color: '#FFFFFF',
  },
  scheduleEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
  },
  scheduleEditBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  scheduleDeleteBtn: {
    paddingHorizontal: 10,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionHeaderTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  addScheduleSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  addScheduleSmallBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  primaryAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 8,
  },
  primaryAddBtnText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: '#FFFFFF',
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
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  inventoryScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalHeaderRow: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  modalIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  modalSub: {
    fontSize: 12,
    fontFamily: 'P400',
    color: '#6B7280',
    textAlign: 'center',
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  inputField: {
    height: 42,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: 10,
  },
  timeSlotRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeSlotPill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  timeSlotPillActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  timeSlotText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#4B5563',
  },
  timeSlotTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  reasonList: {
    gap: 8,
    marginVertical: 6,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  reasonOptionActive: {
    borderColor: '#EF4444',
    backgroundColor: '#FEF2F2',
  },
  reasonOptionText: {
    fontSize: 13,
    fontFamily: 'P500',
    color: '#4B5563',
  },
  reasonOptionTextActive: {
    color: '#B91C1C',
    fontFamily: 'P700',
  },
  checklistGroup: {
    gap: 8,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  checkLabel: {
    fontSize: 12,
    fontFamily: 'P500',
    color: '#374151',
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ratingNumberBox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingNumberBoxActive: {
    backgroundColor: '#059669',
  },
  ratingNumberText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: '#4B5563',
  },
  ratingNumberTextActive: {
    color: '#FFFFFF',
    fontFamily: 'P700',
  },
  inventoryTextArea: {
    height: 64,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 10,
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    textAlignVertical: 'top',
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  modalCancelBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: '#4B5563',
  },
  modalConfirmBtn: {
    flex: 1.4,
    height: 42,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmBtnText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: '#FFFFFF',
  },
});
