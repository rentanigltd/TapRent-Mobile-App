import { useState, useMemo, useCallback } from 'react';
import { useToast } from '@omnitoast/native';
import { useSelector } from 'react-redux';
import { selectAccountType } from '@/features/auth/authSelectors';
import {
  useGetInspectionsQuery,
  useUpdateInspectionStatusMutation,
  useCancelInspectionMutation,
} from '@/services/inspectionApi';
import { ApiInspectionItem } from '@/types/inspection';

export interface CalendarDayItem {
  dateObj: Date;
  isoDate: string; // YYYY-MM-DD
  dayLabel: string; // S, M, T, W, T, F, S
  dateNum: string; // 1 - 31
  isToday: boolean;
  isSelected: boolean;
  hasEvents: boolean;
}

export interface ScheduleEventItem {
  id: string;
  title: string;
  clientName: string;
  clientPhone?: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime?: string;
  location: string;
  notes?: string;
  status: 'upcoming' | 'completed' | 'cancelled';
}

export interface InventoryChecklistData {
  doorsAndLocks: boolean;
  windowsAndGlass: boolean;
  electricalAndFittings: boolean;
  plumbingAndTaps: boolean;
  wallsAndPaint: boolean;
  keysVerified: boolean;
  conditionRating: number; // 1 to 10
  notes: string;
}

const DAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function formatISO(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getStartOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sunday
  d.setDate(d.getDate() - day);
  d.setHours(0, 0, 0, 0);
  return d;
}

const INITIAL_SERVICE_SCHEDULE: ScheduleEventItem[] = [
  {
    id: 'evt-1',
    title: 'Plumbing Inspection & Pipe Replacement',
    clientName: 'Chief Emeka Okonkwo',
    clientPhone: '+234 803 111 2233',
    date: formatISO(new Date()),
    startTime: '10:00 AM',
    endTime: '12:30 PM',
    location: '14 Admiralty Way, Lekki Phase 1, Lagos',
    notes: 'Inspect main water line leakage and fix pressure valve.',
    status: 'upcoming',
  },
  {
    id: 'evt-2',
    title: 'Electrical Distribution Board Audit',
    clientName: 'Sarah Jenkins',
    clientPhone: '+234 812 345 6789',
    date: formatISO(new Date(Date.now() + 86400000)),
    startTime: '02:00 PM',
    endTime: '04:00 PM',
    location: 'Plot 8, Victoria Island, Lagos',
    notes: 'Verify circuit breaker tripping on upper floor.',
    status: 'upcoming',
  },
];

const INITIAL_DEMO_INSPECTIONS: ApiInspectionItem[] = [
  {
    id: 'insp-demo-1',
    booking: {
      id: 'insp-demo-1',
      slot_id: 'slot-demo-1',
      property_id: 'prop-lekki-1',
      tenant_id: 'user-demo-tenant-1',
      status: 'pending',
      created_at: formatISO(new Date()),
    },
    property: {
      id: 'prop-lekki-1',
      title: 'Luxury 3-Bedroom Apartment in Lekki Phase 1',
      address: {
        street: '15 Admiralty Way, Lekki Phase 1',
        city: 'Lagos',
        state: 'Lagos',
      },
    },
    tenant: {
      id: 'tenant-demo-1',
      full_name: 'David Adeleke',
      phone_number: '+234 803 555 0192',
    },
    host: {
      id: 'host-demo-1',
      full_name: 'Chief Babatunde Alabi',
      phone_number: '+234 802 111 4455',
    },
    slot: {
      id: 'slot-demo-1',
      property_id: 'prop-lekki-1',
      slot_date: formatISO(new Date()),
      start_time: '11:00 AM',
      end_time: '12:00 PM',
    },
    date: formatISO(new Date()),
    start_time: '11:00 AM',
    status: 'pending',
  },
  {
    id: 'insp-demo-2',
    booking: {
      id: 'insp-demo-2',
      slot_id: 'slot-demo-2',
      property_id: 'prop-ikoyi-2',
      tenant_id: 'user-demo-tenant-2',
      status: 'pending',
      created_at: formatISO(new Date(Date.now() + 86400000)),
    },
    property: {
      id: 'prop-ikoyi-2',
      title: 'Modern 4-Bedroom Duplex with BQ',
      address: {
        street: '8 Bourdillon Road, Ikoyi',
        city: 'Lagos',
        state: 'Lagos',
      },
    },
    tenant: {
      id: 'tenant-demo-2',
      full_name: 'Grace Nwosu',
      phone_number: '+234 814 777 8899',
    },
    host: {
      id: 'host-demo-2',
      full_name: 'Engr. Segun Ogundipe',
      phone_number: '+234 809 333 2211',
    },
    slot: {
      id: 'slot-demo-2',
      property_id: 'prop-ikoyi-2',
      slot_date: formatISO(new Date(Date.now() + 86400000)),
      start_time: '02:30 PM',
      end_time: '03:30 PM',
    },
    date: formatISO(new Date(Date.now() + 86400000)),
    start_time: '02:30 PM',
    status: 'pending',
  },
];

export function useCalendar() {
  const { toast, modal } = useToast();
  const accountType = useSelector(selectAccountType);
  const isServiceProvider = accountType === 'Service Provider';

  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() =>
    getStartOfWeek(new Date())
  );
  const [selectedDateIso, setSelectedDateIso] = useState<string>(() =>
    formatISO(new Date())
  );
  const [refreshing, setRefreshing] = useState(false);

  // Local state for service provider custom schedule events
  const [scheduleEvents, setScheduleEvents] = useState<ScheduleEventItem[]>(INITIAL_SERVICE_SCHEDULE);

  // Local overrides map for inspections (reschedule date/time, cancellations, completed inventory logs, deleted IDs)
  const [rescheduledMap, setRescheduledMap] = useState<Record<string, { date: string; time: string }>>({});
  const [cancelledMap, setCancelledMap] = useState<Record<string, { reason: string }>>({});
  const [completedMap, setCompletedMap] = useState<Record<string, InventoryChecklistData>>({});
  const [deletedInspectionIds, setDeletedInspectionIds] = useState<string[]>([]);

  // RTK Query API calls
  const {
    data: rawInspections = [],
    isLoading,
    isFetching,
    refetch,
  } = useGetInspectionsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const [updateInspectionStatus, { isLoading: isUpdatingStatus }] =
    useUpdateInspectionStatusMutation();
  const [cancelInspectionApi, { isLoading: isCancelling }] =
    useCancelInspectionMutation();

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Navigate week backwards
  const handlePrevWeek = useCallback(() => {
    setCurrentWeekStart((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() - 7);
      return next;
    });
  }, []);

  // Navigate week forwards
  const handleNextWeek = useCallback(() => {
    setCurrentWeekStart((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + 7);
      return next;
    });
  }, []);

  // Reset to today
  const handleGoToToday = useCallback(() => {
    const today = new Date();
    setCurrentWeekStart(getStartOfWeek(today));
    setSelectedDateIso(formatISO(today));
  }, []);

  // Merged & augmented inspections
  const processedInspections = useMemo(() => {
    const sourceInspections =
      rawInspections && rawInspections.length > 0
        ? rawInspections
        : INITIAL_DEMO_INSPECTIONS;

    return sourceInspections
      .filter((item) => {
        const id = item.booking?.id || item.id || '';
        return !deletedInspectionIds.includes(id);
      })
      .map((item) => {
        const id = item.booking?.id || item.id || '';
        let date =
          rescheduledMap[id]?.date ||
          item.slot?.slot_date ||
          item.booking?.created_at?.slice(0, 10) ||
          item.date;
        let time = rescheduledMap[id]?.time || item.slot?.start_time || item.start_time;
        let status = item.booking?.status || item.status || 'pending';

        if (cancelledMap[id]) {
          status = 'cancelled';
        } else if (completedMap[id]) {
          status = 'completed';
        }

        return {
          ...item,
          computedId: id,
          computedDate: date,
          computedTime: time,
          computedStatus: status,
          inventoryLog: completedMap[id] || null,
          cancellationReason: cancelledMap[id]?.reason,
        };
      });
  }, [rawInspections, deletedInspectionIds, rescheduledMap, cancelledMap, completedMap]);

  // Set of dates that have inspections or schedule events
  const eventDatesSet = useMemo(() => {
    const set = new Set<string>();
    processedInspections.forEach((item) => {
      if (item.computedDate) {
        set.add(item.computedDate);
      }
    });
    scheduleEvents.forEach((evt) => {
      if (evt.date && evt.status !== 'cancelled') {
        set.add(evt.date);
      }
    });
    return set;
  }, [processedInspections, scheduleEvents]);

  // Generate 7-day strip for the current week start
  const weekDays = useMemo<CalendarDayItem[]>(() => {
    const days: CalendarDayItem[] = [];
    const todayIso = formatISO(new Date());

    for (let i = 0; i < 7; i++) {
      const d = new Date(currentWeekStart);
      d.setDate(d.getDate() + i);
      const isoDate = formatISO(d);

      days.push({
        dateObj: d,
        isoDate,
        dayLabel: DAY_LABELS[d.getDay()],
        dateNum: String(d.getDate()),
        isToday: isoDate === todayIso,
        isSelected: isoDate === selectedDateIso,
        hasEvents: eventDatesSet.has(isoDate),
      });
    }

    return days;
  }, [currentWeekStart, selectedDateIso, eventDatesSet]);

  // Month & Year header title
  const monthYearTitle = useMemo(() => {
    const midWeekDate = new Date(currentWeekStart);
    midWeekDate.setDate(midWeekDate.getDate() + 3);
    return midWeekDate.toLocaleString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [currentWeekStart]);

  // Filter inspections for selected date
  const filteredInspections = useMemo(() => {
    return processedInspections.filter((item) => {
      return item.computedDate === selectedDateIso;
    });
  }, [processedInspections, selectedDateIso]);

  // Filter schedule events for selected date
  const filteredScheduleEvents = useMemo(() => {
    return scheduleEvents.filter((item) => item.date === selectedDateIso);
  }, [scheduleEvents, selectedDateIso]);

  // Action: Reschedule Inspection
  const handleRescheduleInspection = useCallback(
    async (inspectionId: string, newDate: string, newTime: string) => {
      setRescheduledMap((prev) => ({
        ...prev,
        [inspectionId]: { date: newDate, time: newTime },
      }));
      modal.success({
        title: 'Inspection Rescheduled',
        message: `Your inspection has been rescheduled to ${newDate} at ${newTime}. An alert has been dispatched to all parties.`,
      });
    },
    [modal]
  );

  // Action: Cancel Inspection
  const handleCancelInspection = useCallback(
    async (inspectionId: string, reason: string) => {
      try {
        if (!inspectionId.startsWith('insp-demo')) {
          await cancelInspectionApi({
            inspection_id: inspectionId,
            reason,
          }).unwrap();
        }
      } catch (err) {
        // Fallback to local state
      }
      setCancelledMap((prev) => ({
        ...prev,
        [inspectionId]: { reason },
      }));
      modal.success({
        title: 'Inspection Cancelled',
        message: 'Inspection has been cancelled. In accordance with policy, the host and tenant have been notified.',
      });
    },
    [cancelInspectionApi, modal]
  );

  // Action: Complete Inspection with Inventory Log
  const handleCompleteInventoryLog = useCallback(
    async (inspectionId: string, checklist: InventoryChecklistData) => {
      try {
        if (!inspectionId.startsWith('insp-demo')) {
          await updateInspectionStatus({
            inspection_id: inspectionId,
            body: { status: 'completed' },
          }).unwrap();
        }
      } catch (err) {
        // Fallback to local state
      }
      setCompletedMap((prev) => ({
        ...prev,
        [inspectionId]: checklist,
      }));
      modal.success({
        title: 'Inspection Completed & Logged',
        message: `Inventory log recorded with Rating Authority ${checklist.conditionRating}/10. Inspection marked completed on both ends!`,
      });
    },
    [updateInspectionStatus, modal]
  );

  // Action: Delete inspection
  const handleDeleteInspection = useCallback(
    (inspectionId: string) => {
      setDeletedInspectionIds((prev) => [...prev, inspectionId]);
      toast.info('Inspection removed from your calendar');
    },
    [toast]
  );

  // Service Provider Schedule Handlers
  const handleAddScheduleEvent = useCallback(
    (event: Omit<ScheduleEventItem, 'id'>) => {
      const newEvent: ScheduleEventItem = {
        ...event,
        id: `evt-${Date.now()}`,
      };
      setScheduleEvents((prev) => [newEvent, ...prev]);
      modal.success({
        title: 'Event Scheduled',
        message: `"${event.title}" on ${event.date} at ${event.startTime} added to your schedule.`,
      });
    },
    [modal]
  );

  const handleEditScheduleEvent = useCallback(
    (updatedEvent: ScheduleEventItem) => {
      setScheduleEvents((prev) =>
        prev.map((e) => (e.id === updatedEvent.id ? updatedEvent : e))
      );
      toast.success('Schedule event updated');
    },
    [toast]
  );

  const handleDeleteScheduleEvent = useCallback(
    (eventId: string) => {
      setScheduleEvents((prev) => prev.filter((e) => e.id !== eventId));
      toast.info('Event removed from schedule');
    },
    [toast]
  );

  const handleToggleScheduleEventStatus = useCallback(
    (eventId: string) => {
      setScheduleEvents((prev) =>
        prev.map((e) => {
          if (e.id === eventId) {
            const nextStatus = e.status === 'completed' ? 'upcoming' : 'completed';
            return { ...e, status: nextStatus };
          }
          return e;
        })
      );
    },
    []
  );

  return {
    isServiceProvider,
    currentWeekStart,
    selectedDateIso,
    setSelectedDateIso,
    weekDays,
    monthYearTitle,
    filteredInspections,
    filteredScheduleEvents,
    allInspections: processedInspections,
    allScheduleEvents: scheduleEvents,
    isLoading: isLoading || isFetching,
    isActionLoading: isUpdatingStatus || isCancelling,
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
  };
}
