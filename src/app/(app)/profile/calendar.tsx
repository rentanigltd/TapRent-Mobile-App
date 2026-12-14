import { PaystackCheckoutModal } from '@/components/billing';
import { InspectionPayoutNoticeCard } from '@/components/billing/InspectionPayoutNoticeCard';
import { ReviewForm } from '@/components/review/ReviewForm';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { selectAccountType } from '@/features/auth/authSelectors';
import {
  InventoryChecklistData,
  ScheduleEventItem,
  useCalendar,
} from '@/hooks/useCalendar';
import { useGetEntitlementsQuery } from '@/services/billingApi';
import {
  useGetInspectionAvailabilityQuery,
  useGetInspectionInventoryLogQuery,
} from '@/services/inspectionApi';
import { extractInspectionFeeRules } from '@/utils/billingHelpers';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

interface InspectionAccuracyActionProps {
  bookingId: string;
  isCompleted: boolean;
  isTenant: boolean;
  isLocallyReviewed: boolean;
  onOpenInventoryModal: (id: string) => void;
  onLogDetected: (id: string) => void;
}

const InspectionAccuracyAction: React.FC<InspectionAccuracyActionProps> = React.memo(({
  bookingId,
  isCompleted,
  isTenant,
  isLocallyReviewed,
  onOpenInventoryModal,
  onLogDetected,
}) => {
  if (!isTenant || !isCompleted) return null;

  if (isLocallyReviewed) {
    return (
      <View style={styles.completedBadge}>
        <Ionicons
          name="checkmark-done"
          size={14}
          color="#059669"
          style={{ marginRight: 4 }}
        />
        <Text style={styles.completedBadgeText}>Accuracy Logged</Text>
      </View>
    );
  }

  return (
    <InspectionAccuracyFetcher
      bookingId={bookingId}
      onOpenInventoryModal={onOpenInventoryModal}
      onLogDetected={onLogDetected}
    />
  );
});
InspectionAccuracyAction.displayName = 'InspectionAccuracyAction';

const InspectionAccuracyFetcher: React.FC<{
  bookingId: string;
  onOpenInventoryModal: (id: string) => void;
  onLogDetected: (id: string) => void;
}> = React.memo(({ bookingId, onOpenInventoryModal, onLogDetected }) => {
  const { data: logRes, isLoading, error, refetch } = useGetInspectionInventoryLogQuery(bookingId, {
    skip: !bookingId,
  });

  const hasLog = Boolean(
    logRes?.data?.id ||
    logRes?.data?.accuracy_score !== undefined ||
    (logRes as any)?.id ||
    (logRes as any)?.accuracy_score !== undefined
  );

  useEffect(() => {
    if (hasLog) {
      onLogDetected(bookingId);
    }
  }, [hasLog, bookingId, onLogDetected]);

  if (isLoading) {
    return (
      <View style={[styles.completedBadge, { backgroundColor: '#F3F4F6', borderColor: '#E5E7EB' }]}>
        <ActivityIndicator size="small" color="#9CA3AF" style={{ marginRight: 4 }} />
        <Text style={[styles.completedBadgeText, { color: '#6B7280' }]}>Checking Review...</Text>
      </View>
    );
  }

  if (hasLog) {
    return (
      <View style={styles.completedBadge}>
        <Ionicons
          name="checkmark-done"
          size={14}
          color="#059669"
          style={{ marginRight: 4 }}
        />
        <Text style={styles.completedBadgeText}>Accuracy Logged</Text>
      </View>
    );
  }

  // If query errored, only 404 confirms that no log exists on the server.
  // 500, 401, 403, timeouts, or network drops must NOT enable potentially duplicate submissions.
  if (error) {
    const errorStatus = (error as any)?.status || (error as any)?.originalStatus;
    const isNotFound = errorStatus === 404;

    if (!isNotFound) {
      return (
        <View style={[styles.completedBadge, { backgroundColor: '#F3F4F6', borderColor: '#E5E7EB' }]}>
          <Ionicons
            name="cloud-offline-outline"
            size={14}
            color="#6B7280"
            style={{ marginRight: 4 }}
          />
          <Text style={[styles.completedBadgeText, { color: '#6B7280' }]}>
            Review Status Unavailable
          </Text>
          <TouchableOpacity
            onPress={() => refetch()}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={{ marginLeft: 6 }}
          >
            <Ionicons name="refresh" size={13} color="#2563EB" />
          </TouchableOpacity>
        </View>
      );
    }
  }

  return (
    <TouchableOpacity
      style={styles.completeBtn}
      activeOpacity={0.85}
      onPress={() => onOpenInventoryModal(bookingId)}
    >
      <Ionicons
        name="clipboard-outline"
        size={14}
        color="#FFFFFF"
        style={{ marginRight: 4 }}
      />
      <Text style={styles.completeBtnText}>Log Property Accuracy</Text>
    </TouchableOpacity>
  );
});
InspectionAccuracyFetcher.displayName = 'InspectionAccuracyFetcher';

export default function CalendarScreen() {
  const router = useRouter();
  const { toast } = useToast();
  const accountType = useSelector(selectAccountType);

  const {
    isServiceProvider,
    selectedDateIso,
    setSelectedDateIso,
    weekDays,
    monthYearTitle,
    filteredInspections,
    filteredScheduleEvents,
    allInspections,
    isLoading,
    isInspectionsError,
    refreshing,
    handleRefresh,
    handlePrevWeek,
    handleNextWeek,
    handleGoToToday,
    handleRescheduleInspection,
    handleConfirmAttendance,
    handleCancelInspection,
    handleRequestInspectionRefund,
    handleCompleteInventoryLog,
    handleDismissInspection,
    reviewedInspectionIds,
    markInspectionReviewed,
    handleAddScheduleEvent,
    handleEditScheduleEvent,
    handleDeleteScheduleEvent,
    handleToggleScheduleEventStatus,
    calendarPaystackModalVisible,
    calendarPaystackUrl,
    calendarPaystackRef,
    calendarPayingPropertyTitle,
    calendarPayingAmountFormatted,
    handlePayInspectionFee,
    handleVerifyCalendarPayment,
    handleCalendarPaystackVerify,
    handleCalendarPaystackSuccess,
    handleCalendarPaystackClose,
  } = useCalendar();

  const { data: billingEntitlements = [] } = useGetEntitlementsQuery();
  const inspectionFeeRules = useMemo(
    () => extractInspectionFeeRules(billingEntitlements),
    [billingEntitlements]
  );

  const searchParams = useLocalSearchParams<{
    verifyInspectionId?: string;
    reference?: string;
    initialTab?: 'inspections' | 'schedule';
  }>();

  // Touchpoint 3: Automatic payment verification on deep link or push notification tap
  useEffect(() => {
    if (searchParams.verifyInspectionId) {
      handleVerifyCalendarPayment(searchParams.verifyInspectionId, searchParams.reference);
    }
  }, [searchParams.verifyInspectionId, searchParams.reference, handleVerifyCalendarPayment]);

  // Tab switch for users who want to toggle between Inspections and Job Schedule
  const [activeTab, setActiveTab] = useState<'inspections' | 'schedule'>(
    searchParams.initialTab === 'inspections'
      ? 'inspections'
      : searchParams.initialTab === 'schedule'
        ? 'schedule'
        : isServiceProvider
          ? 'schedule'
          : 'inspections'
  );

  useEffect(() => {
    if (searchParams.initialTab === 'inspections' || searchParams.verifyInspectionId) {
      setActiveTab('inspections');
    } else if (searchParams.initialTab === 'schedule') {
      setActiveTab('schedule');
    }
  }, [searchParams.initialTab, searchParams.verifyInspectionId]);

  // Sub-filter for inspections list (All vs Selected Date)
  const [inspectionFilterMode, setInspectionFilterMode] = useState<'all' | 'selected'>('all');

  // Modal States
  // 1. Reschedule Modal
  const [rescheduleModalVisible, setRescheduleModalVisible] = useState(false);
  const [targetInspectionId, setTargetInspectionId] = useState<string>('');
  const [targetPropertyId, setTargetPropertyId] = useState<string>('');
  const [rescheduleDate, setRescheduleDate] = useState<string>(selectedDateIso);
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [rescheduleReason, setRescheduleReason] = useState<string>('');

  // Fetch real available slots for property when reschedule date is chosen
  const { data: slotAvailabilityRes, isLoading: isLoadingSlots } =
    useGetInspectionAvailabilityQuery(
      { property_id: targetPropertyId, date: rescheduleDate },
      { skip: !targetPropertyId || !rescheduleDate }
    );

  const availableSlots = slotAvailabilityRes?.data?.slots || [];

  // 2. Cancel Modal
  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancelReason, setCancelReason] = useState<string>('Schedule conflict');

  // 2b. Refund Request Modal (Wallet-Only Refund after Admin Review)
  const [refundModalVisible, setRefundModalVisible] = useState(false);
  const [refundReason, setRefundReason] = useState<string>('');
  const [isSubmittingRefund, setIsSubmittingRefund] = useState(false);

  const openRefundModal = (inspectionId: string) => {
    setTargetInspectionId(inspectionId);
    setRefundReason('');
    setRefundModalVisible(true);
  };

  const submitRefundRequest = async () => {
    if (!targetInspectionId) return;
    setIsSubmittingRefund(true);
    const ok = await handleRequestInspectionRefund(targetInspectionId, refundReason);
    setIsSubmittingRefund(false);
    if (ok) {
      setRefundModalVisible(false);
      setRefundReason('');
    }
  };

  // 3. Inventory Log & Complete Modal
  const [inventoryModalVisible, setInventoryModalVisible] = useState(false);

  // 4. Rate Property Modal (POST /reviews for listing)
  const [ratePropertyModalVisible, setRatePropertyModalVisible] = useState(false);
  const [targetRatePropertyId, setTargetRatePropertyId] = useState<string>('');

  const openRatePropertyModal = (propId: string) => {
    if (!propId) {
      toast.error('Property details unavailable for rating.');
      return;
    }
    setTargetRatePropertyId(propId);
    setRatePropertyModalVisible(true);
  };
  const [inventoryLog, setInventoryLog] = useState<InventoryChecklistData>({
    accurate_as_advertised: true,
    motorable_access_road: true,
    connected_to_grid: true,
    located_in_swamp_area: false,
    recommend_to_users: true,
    accuracy_score: 8,
    review: '',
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

  // Keyboard height handling for modals
  const [modalKeyboardHeight, setModalKeyboardHeight] = useState(0);
  const { height: windowHeight } = useWindowDimensions();

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setModalKeyboardHeight(e.endCoordinates.height);
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setModalKeyboardHeight(0);
      }
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (
      !eventModalVisible &&
      !rescheduleModalVisible &&
      !cancelModalVisible &&
      !inventoryModalVisible
    ) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setModalKeyboardHeight(0);
    }
  }, [
    eventModalVisible,
    rescheduleModalVisible,
    cancelModalVisible,
    inventoryModalVisible,
  ]);

  const maxModalSheetHeight =
    modalKeyboardHeight > 0
      ? Math.max(
        windowHeight -
        modalKeyboardHeight -
        (Platform.OS === 'android' ? 24 : 44),
        260
      )
      : windowHeight * 0.85;

  const title = isServiceProvider ? 'My Schedule' : 'My Calendar';

  // Open Reschedule Modal
  const openRescheduleModal = (inspectionId: string, propertyId?: string) => {
    setTargetInspectionId(inspectionId);
    setTargetPropertyId(propertyId || '');
    setRescheduleDate(selectedDateIso);
    setSelectedSlotId('');
    setRescheduleReason('');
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
        source: 'local_task',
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
        source: 'local_task',
      });
    }

    setEventModalVisible(false);
  };

  // Render Inspection Card
  const renderInspectionCard = (item: any, index: number) => {
    const bookingId = item.computedId || item.booking?.id || item.id || `insp-${index}`;
    const rawStatus = String(item.computedStatus || item.booking?.status || item.status || 'pending');
    const statusFormatted =
      rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1).toLowerCase();

    const rawStartTime = item.computedTime || item.slot?.start_time || '';
    const rawEndTime = item.slot?.end_time || item.end_time || '';
    const timeDisplay = rawStartTime
      ? rawEndTime
        ? `${rawStartTime} – ${rawEndTime}`
        : rawStartTime
      : 'Time TBD';

    const formattedInspectionDate = (() => {
      const rawDate = item.computedDate || item.slot?.slot_date || item.date;
      if (!rawDate) return '';
      const parsed = new Date(`${rawDate}T00:00:00`);
      if (isNaN(parsed.getTime())) return rawDate;
      return parsed.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    })();

    const propertyName =
      item.property?.title ||
      item.property?.property_description ||
      item.property?.address?.street ||
      'Property Inspection';

    const propertyAddress = (() => {
      const addr = item.property?.address;
      if (addr && typeof addr === 'object') {
        const parts = [addr.street, addr.area, addr.city, addr.state].filter(Boolean);
        if (parts.length > 0) return parts.join(', ');
      }
      return item.property?.location || '';
    })();

    const resolvedRole: 'tenant' | 'host' =
      item.computedRole === 'host'
        ? 'host'
        : item.computedRole === 'tenant'
          ? 'tenant'
          : accountType === 'Tenant'
            ? 'tenant'
            : 'host';
    const isTenant = resolvedRole === 'tenant';
    const isHost = resolvedRole === 'host';

    const hostName =
      item.host?.full_name ||
      item.booking?.host?.full_name ||
      item.landlord?.full_name ||
      item.agent?.full_name ||
      item.property?.owner?.full_name ||
      item.property?.agent_contact?.name ||
      '';

    const tenantName =
      item.tenant?.full_name ||
      item.booking?.tenant?.full_name ||
      '';

    const counterpartName = isTenant ? hostName : tenantName;
    const counterpartLabel = isTenant ? 'Host' : 'Tenant';

    const propertyTitle = propertyName;

    const isCompleted = String(rawStatus).toLowerCase() === 'completed';
    const isCancelled = String(rawStatus).toLowerCase() === 'cancelled';

    const propertyId =
      item.property?.id || item.property_id || item.booking?.property_id || '';
    const hasTenantConfirmed = Boolean(
      item.tenantConfirmed || item.booking?.tenant_confirmed
    );
    const hasHostConfirmed = Boolean(
      item.hostConfirmed || item.booking?.host_confirmed
    );

    return (
      <View key={bookingId} style={styles.inspectionCard}>
        {/* Date & Time Row */}
        <View style={styles.timeHeaderRow}>
          <View style={styles.timeBadge}>
            <Ionicons name="calendar-outline" size={14} color={Palette.primary.darkGreen} />
            <Text style={styles.timeText} numberOfLines={1}>
              {formattedInspectionDate ? `${formattedInspectionDate} • ${timeDisplay}` : timeDisplay}
            </Text>
          </View>
        </View>

        {/* Status & Role Badges Row */}
        <View style={styles.badgesMetaRow}>
          <View
            style={[
              styles.statusBadge,
              isCompleted
                ? styles.statusCompleted
                : isCancelled
                  ? styles.statusCancelled
                  : item.isAwaitingPayment
                    ? { backgroundColor: '#FEF3C7' }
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
                    : item.isAwaitingPayment
                      ? { color: '#B45309' }
                      : styles.statusTextUpcoming,
              ]}
              numberOfLines={1}
            >
              {item.isAwaitingPayment ? 'Awaiting Payment' : statusFormatted}
            </Text>
          </View>

          <View
            style={{
              backgroundColor: isHost ? '#EEF2FF' : '#ECFDF5',
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: Radii.pill,
            }}
          >
            <Text
              style={{
                fontSize: 11,
                fontFamily: 'P600',
                color: isHost ? '#4338CA' : Palette.primary.forestGreen,
              }}
              numberOfLines={1}
            >
              {isHost ? 'As Host' : 'As Tenant'}
            </Text>
          </View>
        </View>

        <Text style={styles.inspectionTitle} numberOfLines={2}>
          {propertyName}
        </Text>

        {Boolean(counterpartName) && (
          <View style={styles.scheduleMetaRow}>
            <Ionicons name="person-outline" size={14} color="#4B5563" />
            <Text style={styles.scheduleMetaText}>
              {counterpartLabel}: {counterpartName}
            </Text>
          </View>
        )}

        {Boolean(propertyAddress) && (
          <View style={styles.scheduleMetaRow}>
            <Ionicons name="location-outline" size={14} color="#4B5563" />
            <Text style={styles.scheduleMetaText} numberOfLines={2}>
              {propertyAddress}
            </Text>
          </View>
        )}

        {/* Dual Attendance Verification Status */}
        {!isCancelled && (
          <View style={styles.attendanceStatusRow}>
            <View
              style={[
                styles.attendeePill,
                hasTenantConfirmed
                  ? styles.attendeePillDone
                  : styles.attendeePillPending,
              ]}
            >
              <Ionicons
                name={
                  hasTenantConfirmed ? 'checkmark-circle' : 'time-outline'
                }
                size={12}
                color={hasTenantConfirmed ? '#059669' : '#D97706'}
              />
              <Text
                style={[
                  styles.attendeePillText,
                  hasTenantConfirmed && styles.attendeePillTextDone,
                ]}
              >
                Tenant: {hasTenantConfirmed ? 'Confirmed' : 'Pending'}
              </Text>
            </View>

            <View
              style={[
                styles.attendeePill,
                hasHostConfirmed
                  ? styles.attendeePillDone
                  : styles.attendeePillPending,
              ]}
            >
              <Ionicons
                name={
                  hasHostConfirmed ? 'checkmark-circle' : 'time-outline'
                }
                size={12}
                color={hasHostConfirmed ? '#059669' : '#D97706'}
              />
              <Text
                style={[
                  styles.attendeePillText,
                  hasHostConfirmed && styles.attendeePillTextDone,
                ]}
              >
                Host: {hasHostConfirmed ? 'Confirmed' : 'Pending'}
              </Text>
            </View>
          </View>
        )}

        {isCancelled && item.cancellationReason && (
          <View style={styles.cancellationNoticeBox}>
            <Ionicons name="information-circle" size={14} color="#EF4444" />
            <Text style={styles.cancellationNoticeText}>
              Reason: {item.cancellationReason}
            </Text>
          </View>
        )}

        {/* Touchpoint 2: In-Card Action for Awaiting Payment */}
        {isTenant && item.isAwaitingPayment && (
          <View
            style={{
              backgroundColor: '#FEF3C7',
              borderColor: '#FDE68A',
              borderWidth: 1,
              borderRadius: 10,
              padding: 12,
              marginTop: 2,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <View style={{ flex: 1, marginRight: 8 }}>
              <Text style={{ fontSize: 13, fontFamily: 'P700', color: '#92400E' }}>
                Inspection Fee Required
              </Text>
              <Text style={{ fontSize: 12, fontFamily: 'P400', color: '#B45309' }}>
                {item.inspectionFee ? `₦${Number(item.inspectionFee).toLocaleString()}` : 'Payment required'} to confirm booking
              </Text>
            </View>
            <TouchableOpacity
              style={{
                backgroundColor: Palette.primary.darkGreen,
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 6,
              }}
              activeOpacity={0.85}
              onPress={() => handlePayInspectionFee(item)}
            >
              <Text style={{ color: Palette.neutrals.white, fontFamily: 'P700', fontSize: 12 }}>
                Pay & Verify
              </Text>
            </TouchableOpacity>
          </View>
        )
        }

        {/* Host Inspection Payout & Platform Fee Notice (M-15) */}
        {!isTenant && Number(item.inspectionFee) > 0 && !isCancelled && (
          <InspectionPayoutNoticeCard
            grossFee={Number(item.inspectionFee)}
            feeRules={inspectionFeeRules}
            compact
          />
        )}

        {
          !isCompleted && !isCancelled ? (
            <View style={styles.cardActionsContainer}>
              {/* Primary Full-Width Confirm Action */}
              {isTenant && !hasTenantConfirmed && (
                <TouchableOpacity
                  style={styles.confirmAttendanceBtn}
                  activeOpacity={0.85}
                  onPress={() => handleConfirmAttendance(bookingId, 'tenant')}
                >
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={16}
                    color="#FFFFFF"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.confirmAttendanceBtnText} numberOfLines={1}>
                    Confirm Inspection Complete
                  </Text>
                </TouchableOpacity>
              )}

              {isHost && !hasHostConfirmed && (
                <TouchableOpacity
                  style={styles.confirmAttendanceBtn}
                  activeOpacity={0.85}
                  onPress={() => handleConfirmAttendance(bookingId, 'host')}
                >
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={16}
                    color="#FFFFFF"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.confirmAttendanceBtnText} numberOfLines={1}>
                    Confirm Inspection Complete
                  </Text>
                </TouchableOpacity>
              )}

              {/* Balanced Secondary Action Buttons Row */}
              <View style={styles.cardActionsRow}>
                {isTenant && Boolean(propertyId) && (
                  <TouchableOpacity
                    style={styles.ratePropertyBtn}
                    activeOpacity={0.85}
                    onPress={() => openRatePropertyModal(propertyId)}
                  >
                    <Ionicons name="star-outline" size={14} color="#FFFFFF" />
                    <Text style={styles.ratePropertyBtnText} numberOfLines={1}>
                      Rate Property
                    </Text>
                  </TouchableOpacity>
                )}

                <TouchableOpacity
                  style={styles.rescheduleBtn}
                  activeOpacity={0.85}
                  onPress={() => openRescheduleModal(bookingId, propertyId)}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={14}
                    color={Palette.primary.darkGreen}
                    style={{ marginRight: 5 }}
                  />
                  <Text style={styles.rescheduleBtnText} numberOfLines={1}>
                    Reschedule
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.secondaryActionsRow}>
                <TouchableOpacity
                  style={styles.cancelLinkBtn}
                  onPress={() => openCancelModal(bookingId)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="close-circle-outline" size={14} color="#DC2626" />
                  <Text style={styles.cancelLinkText}>Cancel Inspection</Text>
                </TouchableOpacity>

                {isTenant && Number(item.inspectionFee) > 0 && !item.isAwaitingPayment && (
                  <TouchableOpacity
                    style={[styles.cancelLinkBtn, { marginLeft: 12 }]}
                    onPress={() => openRefundModal(bookingId)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="wallet-outline" size={14} color={Palette.primary.forestGreen} />
                    <Text style={[styles.cancelLinkText, { color: Palette.primary.forestGreen }]}>
                      Request Refund
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ) : (
            <View style={styles.finishedActionsRow}>
              {isTenant && isCompleted && Boolean(propertyId) && (
                <TouchableOpacity
                  style={styles.completeBtn}
                  activeOpacity={0.85}
                  onPress={() => openRatePropertyModal(propertyId)}
                >
                  <Ionicons
                    name="star-outline"
                    size={14}
                    color="#FFFFFF"
                    style={{ marginRight: 4 }}
                  />
                  <Text style={styles.completeBtnText}>Rate This Property</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.dismissLinkBtn}
                onPress={() => handleDismissInspection(bookingId)}
                activeOpacity={0.7}
              >
                <Ionicons name="eye-off-outline" size={14} color="#9CA3AF" />
                <Text style={styles.dismissLinkText}>Dismiss from View</Text>
              </TouchableOpacity>
            </View>
          )
        }
      </View >
    );
  };

  // Render Service Provider Schedule Event Card
  const renderScheduleCard = (item: ScheduleEventItem) => {
    const isCompleted = item.status === 'completed';
    const isVerifiedBooking = item.source === 'verified_booking';

    return (
      <View key={item.id} style={styles.scheduleCard}>
        <View style={styles.timeHeaderRow}>
          <View style={styles.scheduleTimeBadge}>
            <Ionicons name="time" size={14} color="#2563EB" />
            <Text style={styles.scheduleTimeText}>{item.startTime} {item.endTime ? `- ${item.endTime}` : ''}</Text>
          </View>

          <View style={styles.badgesRightRow}>
            {/* Visual badge distinguishing local task from backend-confirmed booking */}
            <View
              style={[
                styles.sourceBadge,
                isVerifiedBooking ? styles.sourceBadgeVerified : styles.sourceBadgeLocal,
              ]}
            >
              <Ionicons
                name={isVerifiedBooking ? 'shield-checkmark' : 'create-outline'}
                size={12}
                color={isVerifiedBooking ? Palette.primary.forestGreen : '#475569'}
              />
              <Text
                style={[
                  styles.sourceBadgeText,
                  isVerifiedBooking ? styles.sourceBadgeTextVerified : styles.sourceBadgeTextLocal,
                ]}
              >
                {isVerifiedBooking ? 'Verified Booking' : 'Local Schedule Entry'}
              </Text>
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
              color={isCompleted ? '#4B5563' : Palette.neutrals.white}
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
      <StatusBar style="dark" />

      {/* Architectural Calm Light Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
        <TouchableOpacity
          style={styles.addHeaderBtn}
          activeOpacity={0.8}
          onPress={openAddEventModal}
          accessibilityRole="button"
          accessibilityLabel="Add schedule event"
        >
          <Ionicons name="add-circle-outline" size={24} color={Palette.primary.darkGreen} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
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
              accessibilityRole="button"
              accessibilityLabel="Previous week"
            >
              <Ionicons name="chevron-back" size={20} color={Palette.neutrals.ink} />
            </TouchableOpacity>

            <View style={styles.monthTitleContainer}>
              <Text style={styles.monthTitle}>{monthYearTitle}</Text>
              <TouchableOpacity
                style={styles.todayPill}
                activeOpacity={0.8}
                onPress={handleGoToToday}
                accessibilityRole="button"
                accessibilityLabel="Jump to today"
              >
                <Text style={styles.todayPillText}>Today</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleNextWeek}
              style={styles.navArrowBtn}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Next week"
            >
              <Ionicons name="chevron-forward" size={20} color={Palette.neutrals.ink} />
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
                accessibilityRole="button"
                accessibilityLabel={`${item.dayLabel} ${item.dateNum}`}
                accessibilityState={{ selected: item.isSelected }}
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
        <View style={styles.tabToggleRow} accessibilityRole="tablist">
          <TouchableOpacity
            style={[
              styles.tabToggleBtn,
              activeTab === 'inspections' && styles.tabToggleBtnActive,
            ]}
            onPress={() => setActiveTab('inspections')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityLabel={`Inspections (${allInspections.length})`}
            accessibilityState={{ selected: activeTab === 'inspections' }}
          >
            <Ionicons
              name="home-outline"
              size={15}
              color={activeTab === 'inspections' ? Palette.neutrals.white : Palette.neutrals.ash}
            />
            <Text
              style={[
                styles.tabToggleText,
                activeTab === 'inspections' && styles.tabToggleTextActive,
              ]}
            >
              Inspections ({allInspections.length})
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabToggleBtn,
              activeTab === 'schedule' && styles.tabToggleBtnActive,
            ]}
            onPress={() => setActiveTab('schedule')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityLabel={`Job Schedule (${filteredScheduleEvents.length})`}
            accessibilityState={{ selected: activeTab === 'schedule' }}
          >
            <Ionicons
              name="briefcase-outline"
              size={15}
              color={activeTab === 'schedule' ? Palette.neutrals.white : Palette.neutrals.ash}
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

        {/* Sub-Filter for Inspections View Mode */}
        {activeTab === 'inspections' && (
          <View style={styles.subFilterRow}>
            <TouchableOpacity
              style={[
                styles.subFilterPill,
                inspectionFilterMode === 'all' && styles.subFilterPillActive,
              ]}
              onPress={() => setInspectionFilterMode('all')}
              activeOpacity={0.8}
              accessibilityRole="radio"
              accessibilityLabel={`All Scheduled (${allInspections.length})`}
              accessibilityState={{ selected: inspectionFilterMode === 'all' }}
            >
              <Text
                style={[
                  styles.subFilterPillText,
                  inspectionFilterMode === 'all' && styles.subFilterPillTextActive,
                ]}
              >
                All Scheduled ({allInspections.length})
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.subFilterPill,
                inspectionFilterMode === 'selected' && styles.subFilterPillActive,
              ]}
              onPress={() => setInspectionFilterMode('selected')}
              activeOpacity={0.8}
              accessibilityRole="radio"
              accessibilityLabel={`Selected Date (${filteredInspections.length})`}
              accessibilityState={{ selected: inspectionFilterMode === 'selected' }}
            >
              <Text
                style={[
                  styles.subFilterPillText,
                  inspectionFilterMode === 'selected' && styles.subFilterPillTextActive,
                ]}
              >
                Selected Date ({filteredInspections.length})
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* List Content */}
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Fetching calendar events...</Text>
          </View>
        ) : activeTab === 'inspections' ? (
          isInspectionsError && allInspections.length === 0 ? (
            <EmptyState
              variant="error"
              iconName="cloud-offline-outline"
              title="Unable to Load Inspections"
              subtitle="We couldn't load your inspection schedule right now. Check your connection and try again."
              actionLabel="Retry"
              onAction={handleRefresh}
            />
          ) : (inspectionFilterMode === 'all' ? allInspections : filteredInspections).length > 0 ? (
            <View style={styles.inspectionsList}>
              {isInspectionsError ? (
                <View style={styles.inlineErrorBanner}>
                  <Ionicons name="cloud-offline-outline" size={18} color={Palette.semantic.error} />
                  <Text style={styles.inlineErrorText}>
                    Unable to refresh inspections. Showing last loaded schedule.
                  </Text>
                  <TouchableOpacity
                    style={styles.inlineRetryBtn}
                    onPress={handleRefresh}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel="Retry loading inspections"
                  >
                    <Text style={styles.inlineRetryText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
              {(inspectionFilterMode === 'all' ? allInspections : filteredInspections).map(renderInspectionCard)}
            </View>
          ) : (
            <View style={styles.emptyStateContainer}>
              <View style={styles.emptyGraphic}>
                <Ionicons
                  name="calendar-outline"
                  size={40}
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
                  {'Tap "+ Add Event" to plan your tasks and job schedule for '}{selectedDateIso}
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
        )
        }
      </ScrollView >

      {/* REFUND REQUEST MODAL */}
      <Modal
        visible={refundModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRefundModalVisible(false)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'center',
            padding: 20,
          }}
        >
          <View
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 16,
              padding: 20,
              gap: 12,
            }}
          >
            <Text style={{ fontSize: 16, fontFamily: 'P700', color: Palette.neutrals.ink }}>
              Request Inspection Refund
            </Text>
            <Text style={{ fontSize: 12.5, fontFamily: 'P400', color: Palette.neutrals.slate, lineHeight: 18 }}>
              Inspection fees are refundable only if the inspection did not take place, subject to admin review. Approved refunds are credited to your TAPRENT wallet.
            </Text>
            <TextInput
              value={refundReason}
              onChangeText={setRefundReason}
              placeholder="Explain why the inspection did not take place..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={3}
              style={{
                borderWidth: 1,
                borderColor: '#D4D8D4',
                borderRadius: 10,
                padding: 12,
                minHeight: 88,
                textAlignVertical: 'top',
                fontFamily: 'P400',
                fontSize: 13,
                color: Palette.neutrals.ink,
              }}
            />
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
              <TouchableOpacity
                onPress={() => setRefundModalVisible(false)}
                disabled={isSubmittingRefund}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 10,
                  borderRadius: 10,
                  backgroundColor: '#F3F4F2',
                }}
              >
                <Text style={{ fontSize: 13, fontFamily: 'P600', color: Palette.neutrals.ink }}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => void submitRefundRequest()}
                disabled={isSubmittingRefund || !refundReason.trim()}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 10,
                  borderRadius: 10,
                  backgroundColor:
                    isSubmittingRefund || !refundReason.trim()
                      ? '#9CA3AF'
                      : Palette.primary.forestGreen,
                }}
              >
                <Text style={{ fontSize: 13, fontFamily: 'P600', color: '#FFFFFF' }}>
                  {isSubmittingRefund ? 'Submitting...' : 'Submit Request'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 1. RESCHEDULE MODAL */}
      < Modal
        visible={rescheduleModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          Keyboard.dismiss();
          setRescheduleModalVisible(false);
        }}
      >
        <TouchableOpacity
          style={[
            styles.modalBackdrop,
            Platform.OS === 'android' &&
            modalKeyboardHeight > 0 && { paddingBottom: modalKeyboardHeight },
          ]}
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
            setRescheduleModalVisible(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
            style={styles.modalCenterKeyboardContainer}
          >
            <View
              style={[styles.modalCard, { maxHeight: maxModalSheetHeight }]}
              onStartShouldSetResponder={() => true}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardDismissMode="on-drag"
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 40 }}
              >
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

                <Text style={styles.fieldLabel}>Select Available Inspection Slot</Text>
                {isLoadingSlots ? (
                  <View style={{ paddingVertical: 12, alignItems: 'center' }}>
                    <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                    <Text style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
                      Loading available inspection slots...
                    </Text>
                  </View>
                ) : availableSlots.filter((s) => s.status === 'available').length > 0 ? (
                  <View style={styles.timeSlotRow}>
                    {availableSlots
                      .filter((s) => s.status === 'available')
                      .map((slot) => (
                        <TouchableOpacity
                          key={slot.id}
                          style={[
                            styles.timeSlotPill,
                            selectedSlotId === slot.id && styles.timeSlotPillActive,
                          ]}
                          onPress={() => setSelectedSlotId(slot.id)}
                          activeOpacity={0.8}
                        >
                          <Text
                            style={[
                              styles.timeSlotText,
                              selectedSlotId === slot.id && styles.timeSlotTextActive,
                            ]}
                          >
                            {slot.start_time} - {slot.end_time}
                          </Text>
                        </TouchableOpacity>
                      ))}
                  </View>
                ) : (
                  <Text style={{ fontSize: 12, color: '#DC2626', marginVertical: 8 }}>
                    No available inspection slots found for this property on {rescheduleDate}. Please choose another date.
                  </Text>
                )}

                <Text style={styles.fieldLabel}>Reason for Rescheduling (Optional)</Text>
                <TextInput
                  style={styles.inputField}
                  value={rescheduleReason}
                  onChangeText={setRescheduleReason}
                  placeholder="e.g. Schedule conflict or delay"
                />

                <View style={styles.modalActionsRow}>
                  <TouchableOpacity
                    style={styles.modalCancelBtn}
                    onPress={() => {
                      Keyboard.dismiss();
                      setRescheduleModalVisible(false);
                    }}
                  >
                    <Text style={styles.modalCancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.modalConfirmBtn,
                      !selectedSlotId && { opacity: 0.5 },
                    ]}
                    disabled={!selectedSlotId}
                    onPress={() => {
                      handleRescheduleInspection(
                        targetInspectionId,
                        selectedSlotId,
                        rescheduleReason
                      );
                      setRescheduleModalVisible(false);
                    }}
                  >
                    <Text style={styles.modalConfirmBtnText}>Confirm Reschedule</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal >

      {/* 2. CANCEL MODAL */}
      < Modal
        visible={cancelModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          Keyboard.dismiss();
          setCancelModalVisible(false);
        }}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
            setCancelModalVisible(false);
          }}
        >
          <View
            style={[styles.modalCard, { maxHeight: maxModalSheetHeight }]}
            onStartShouldSetResponder={() => true}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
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
                  onPress={() => {
                    Keyboard.dismiss();
                    setCancelModalVisible(false);
                  }}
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
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal >

      {/* 3. INVENTORY LOG COMPLETION MODAL */}
      < Modal
        visible={inventoryModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          Keyboard.dismiss();
          setInventoryModalVisible(false);
        }}
      >
        <TouchableOpacity
          style={[
            styles.modalBackdrop,
            Platform.OS === 'android' &&
            modalKeyboardHeight > 0 && { paddingBottom: modalKeyboardHeight },
          ]}
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
            setInventoryModalVisible(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
            style={styles.modalCenterKeyboardContainer}
          >
            <View
              style={[styles.modalCard, { maxHeight: maxModalSheetHeight }]}
              onStartShouldSetResponder={() => true}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardDismissMode="on-drag"
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 40 }}
              >
                <View style={styles.modalHeaderRow}>
                  <View style={[styles.modalIconCircle, { backgroundColor: '#ECFDF5' }]}>
                    <Ionicons name="clipboard-outline" size={24} color="#059669" />
                  </View>
                  <Text style={styles.modalTitle}>Inspection Inventory Log</Text>
                  <Text style={styles.modalSub}>
                    Complete this checklist to confirm inspection execution and log property condition.
                  </Text>
                </View>

                {/* Universal 5-Point Post-Inspection Checklist Switches */}
                <View style={styles.checklistGroup}>
                  {[
                    { key: 'accurate_as_advertised', label: 'Is the property accurate as advertised?' },
                    { key: 'motorable_access_road', label: 'Is there a motorable access road to the property?' },
                    { key: 'connected_to_grid', label: 'Is the property connected to the grid?' },
                    { key: 'located_in_swamp_area', label: 'Is the property located in a swamp area?' },
                    { key: 'recommend_to_users', label: 'Would you recommend this property to other TAPRENT users?' },
                  ].map((item) => (
                    <View key={item.key} style={styles.checkRow}>
                      <Text style={styles.checkLabel}>{item.label}</Text>
                      <Switch
                        value={Boolean((inventoryLog as any)[item.key])}
                        onValueChange={(val) =>
                          setInventoryLog((prev) => ({ ...prev, [item.key]: val }))
                        }
                        trackColor={{ false: '#D1D5DB', true: Palette.primary.darkGreen }}
                        thumbColor="#FFFFFF"
                      />
                    </View>
                  ))}
                </View>

                {/* Accuracy Score 1-10 */}
                <Text style={styles.fieldLabel}>
                  Listing Accuracy Score: {inventoryLog.accuracy_score}/10
                </Text>
                <View style={styles.ratingRow}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <TouchableOpacity
                      key={num}
                      style={[
                        styles.ratingNumberBox,
                        inventoryLog.accuracy_score === num && styles.ratingNumberBoxActive,
                      ]}
                      onPress={() =>
                        setInventoryLog((prev) => ({ ...prev, accuracy_score: num }))
                      }
                    >
                      <Text
                        style={[
                          styles.ratingNumberText,
                          inventoryLog.accuracy_score === num && styles.ratingNumberTextActive,
                        ]}
                      >
                        {num}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.fieldLabel}>Review Observations & Remarks</Text>
                <TextInput
                  style={styles.inventoryTextArea}
                  value={inventoryLog.review}
                  onChangeText={(text) =>
                    setInventoryLog((prev) => ({ ...prev, review: text }))
                  }
                  placeholder="Log physical observations, condition of fittings, or discrepancy remarks..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                  numberOfLines={3}
                />

                <View style={styles.modalActionsRow}>
                  <TouchableOpacity
                    style={styles.modalCancelBtn}
                    onPress={() => {
                      Keyboard.dismiss();
                      setInventoryModalVisible(false);
                    }}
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
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal >

      {/* 4. SERVICE PROVIDER SCHEDULE MODAL (ADD / EDIT) */}
      < Modal
        visible={eventModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          Keyboard.dismiss();
          setEventModalVisible(false);
        }}
      >
        <TouchableOpacity
          style={[
            styles.modalBackdrop,
            Platform.OS === 'android' &&
            modalKeyboardHeight > 0 && { paddingBottom: modalKeyboardHeight },
          ]}
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
            setEventModalVisible(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
            style={styles.modalCenterKeyboardContainer}
          >
            <View
              style={[styles.modalCard, { maxHeight: maxModalSheetHeight }]}
              onStartShouldSetResponder={() => true}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardDismissMode="on-drag"
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 40 }}
              >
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
                    onPress={() => {
                      Keyboard.dismiss();
                      setEventModalVisible(false);
                    }}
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
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal >

      {/* Paystack Checkout Modal for Calendar Payment (Touchpoint 2 & 3) */}
      < PaystackCheckoutModal
        visible={calendarPaystackModalVisible}
        checkoutUrl={calendarPaystackUrl}
        initialReference={calendarPaystackRef}
        planName={calendarPayingPropertyTitle}
        amountFormatted={calendarPayingAmountFormatted}
        onClose={handleCalendarPaystackClose}
        onCancel={handleCalendarPaystackClose}
        onSuccess={handleCalendarPaystackSuccess}
        onVerifyEntitlement={handleCalendarPaystackVerify}
      />

      {/* Rate This Property Modal (POST /reviews) */}
      <ReviewForm
        visible={ratePropertyModalVisible}
        onClose={() => {
          setRatePropertyModalVisible(false);
          setTargetRatePropertyId('');
        }}
        targetType="listing"
        targetId={targetRatePropertyId}
      />
    </SafeAreaView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addHeaderBtn: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.base,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.base,
    flexGrow: 1,
  },
  calendarStrip: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.md,
  },
  monthTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  monthTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  todayPill: {
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    minHeight: 30,
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.sm,
    borderRadius: Radii.pill,
  },
  todayPillText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  navArrowBtn: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  dayCard: {
    flex: 1,
    minHeight: 62,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    position: 'relative',
  },
  dayCardToday: {
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Surface.tint,
  },
  dayCardSelected: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  dayLabel: {
    ...Typography.labelM,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  dateText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  dayTextSelected: {
    color: Palette.neutrals.white,
  },
  dotIndicator: {
    width: 5,
    height: 5,
    borderRadius: Radii.pill,
    marginTop: 2,
  },
  dotDefault: {
    backgroundColor: Palette.semantic.successGreen,
  },
  dotSelected: {
    backgroundColor: Palette.neutrals.white,
  },
  tabToggleRow: {
    flexDirection: 'row',
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.md,
    padding: 4,
    gap: 4,
  },
  tabToggleBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.sm,
    gap: 6,
    paddingHorizontal: SpacingScale.xs,
  },
  tabToggleBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  tabToggleText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
  tabToggleTextActive: {
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  subFilterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
  },
  subFilterPill: {
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.pill,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  subFilterPillActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  subFilterPillText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
  },
  subFilterPillTextActive: {
    color: Palette.neutrals.white,
  },
  inlineErrorBanner: {
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    borderRadius: Radii.md,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  inlineErrorText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    flex: 1,
  },
  inlineRetryBtn: {
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    paddingHorizontal: SpacingScale.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: Radii.sm,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
  },
  inlineRetryText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
  inspectionsList: {
    gap: SpacingScale.md,
  },
  inspectionCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.base,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
    overflow: 'hidden',
  },
  timeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
  },
  badgesMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Surface.tint,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 5,
    borderRadius: Radii.sm,
    maxWidth: '100%',
  },
  timeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    flexShrink: 1,
  },
  statusBadge: {
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 4,
    borderRadius: Radii.pill,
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
    ...Typography.labelM,
    fontFamily: 'P600',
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
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  cancellationNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    padding: SpacingScale.sm,
    borderRadius: Radii.sm,
    gap: 6,
  },
  cancellationNoticeText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    flex: 1,
  },
  inventoryLoggedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.semantic.successLight,
    padding: SpacingScale.sm,
    borderRadius: Radii.sm,
    gap: 6,
  },
  inventoryLoggedText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.semantic.successGreen,
  },
  cardActionsContainer: {
    gap: SpacingScale.sm,
    marginTop: 4,
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  ratePropertyBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.sm,
    gap: 5,
  },
  ratePropertyBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  completeBtn: {
    flex: 1.2,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.sm,
  },
  completeBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  completedBadge: {
    flex: 1.2,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Palette.semantic.successLight,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.sm,
  },
  completedBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  rescheduleBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.sm,
  },
  rescheduleBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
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
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: 5,
    paddingHorizontal: SpacingScale.xs,
  },
  cancelLinkText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
  dismissLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: 5,
    paddingHorizontal: SpacingScale.xs,
  },
  dismissLinkText: {
    ...Typography.labelM,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  deleteLinkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: 5,
    paddingHorizontal: SpacingScale.xs,
  },
  deleteLinkText: {
    ...Typography.labelM,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  scheduleCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.base,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  scheduleTimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Palette.semantic.infoLight,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 4,
    borderRadius: Radii.sm,
  },
  scheduleTimeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.semantic.brandBlue,
  },
  badgesRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sourceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
    gap: 4,
  },
  sourceBadgeLocal: {
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  sourceBadgeVerified: {
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  sourceBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
  },
  sourceBadgeTextLocal: {
    color: Palette.neutrals.slate,
  },
  sourceBadgeTextVerified: {
    color: Palette.primary.forestGreen,
  },
  scheduleTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  scheduleMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  scheduleMetaText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    flex: 1,
  },
  schedulePhoneText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  scheduleNotesBox: {
    backgroundColor: Surface.subtle,
    padding: SpacingScale.sm,
    borderRadius: Radii.sm,
    borderLeftWidth: 3,
    borderLeftColor: Palette.semantic.brandBlue,
  },
  scheduleNotesText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
    fontStyle: 'italic',
  },
  scheduleActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    marginTop: 6,
  },
  scheduleToggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Palette.semantic.successGreen,
  },
  scheduleToggleBtnDone: {
    backgroundColor: Surface.muted,
  },
  scheduleToggleBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  scheduleEditBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: SpacingScale.md,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
  },
  scheduleEditBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  scheduleDeleteBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Palette.semantic.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SpacingScale.sm,
  },
  sectionHeaderTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  addScheduleSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: 4,
    paddingHorizontal: SpacingScale.sm,
  },
  addScheduleSmallBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  primaryAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.lg,
    borderRadius: Radii.md,
    marginTop: SpacingScale.sm,
  },
  primaryAddBtnText: {
    ...Typography.labelL,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale['2xl'],
    gap: SpacingScale.sm,
  },
  loadingText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  emptyStateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale['2xl'],
    gap: SpacingScale.sm,
  },
  emptyGraphic: {
    width: 72,
    height: 72,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.xs,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  emptySubtitle: {
    ...Typography.bodyS,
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
    paddingHorizontal: SpacingScale.base,
  },
  modalCenterKeyboardContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inventoryScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: SpacingScale.xl,
  },
  modalCard: {
    width: '100%',
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  modalHeaderRow: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  modalIconCircle: {
    width: 48,
    height: 48,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    ...Typography.h4,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  modalSub: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  fieldLabel: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  inputField: {
    minHeight: 46,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    paddingHorizontal: SpacingScale.md,
    fontSize: 14,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  twoColumnRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  timeSlotRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
  },
  timeSlotPill: {
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.sm,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  timeSlotPillActive: {
    backgroundColor: Surface.tint,
    borderColor: Palette.primary.darkGreen,
  },
  timeSlotText: {
    ...Typography.labelM,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
  },
  timeSlotTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  reasonList: {
    gap: SpacingScale.sm,
    marginVertical: 6,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: SpacingScale.sm,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  reasonOptionActive: {
    borderColor: Palette.semantic.error,
    backgroundColor: Palette.semantic.errorLight,
  },
  reasonOptionText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
  },
  reasonOptionTextActive: {
    color: Palette.semantic.error,
    fontFamily: 'P700',
  },
  checklistGroup: {
    gap: SpacingScale.sm,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  checkLabel: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ratingNumberBox: {
    width: 30,
    height: 36,
    borderRadius: Radii.sm,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingNumberBoxActive: {
    backgroundColor: Palette.semantic.successGreen,
  },
  ratingNumberText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
  },
  ratingNumberTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  inventoryTextArea: {
    minHeight: 72,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    padding: SpacingScale.md,
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    textAlignVertical: 'top',
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.sm,
  },
  modalCancelBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCancelBtnText: {
    ...Typography.labelL,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
  },
  modalConfirmBtn: {
    flex: 1.4,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalConfirmBtnText: {
    ...Typography.labelL,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  attendanceStatusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
    marginVertical: SpacingScale.sm,
  },
  attendeePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  attendeePillDone: {
    backgroundColor: Palette.semantic.successLight,
    borderColor: Palette.primary.lightGreen,
  },
  attendeePillPending: {
    backgroundColor: Palette.semantic.warningLight,
    borderColor: Palette.semantic.warningBorder,
  },
  attendeePillText: {
    ...Typography.labelM,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  attendeePillTextDone: {
    color: Palette.semantic.successGreen,
    fontFamily: 'P600',
  },
  confirmAttendanceBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    backgroundColor: Palette.semantic.successGreen,
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.md,
  },
  confirmAttendanceBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
});
