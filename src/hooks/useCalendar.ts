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
  const [cancelInspection, { isLoading: isCancelling }] =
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

  // Set of dates that have inspections/events
  const eventDatesSet = useMemo(() => {
    const set = new Set<string>();
    rawInspections.forEach((item) => {
      const itemDate =
        item.slot?.slot_date ||
        item.booking?.created_at?.slice(0, 10) ||
        item.date;
      if (itemDate) {
        set.add(itemDate);
      }
    });
    return set;
  }, [rawInspections]);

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

  // Month & Year header title (e.g. "September 2026")
  const monthYearTitle = useMemo(() => {
    const midWeekDate = new Date(currentWeekStart);
    midWeekDate.setDate(midWeekDate.getDate() + 3); // Month of mid-week
    return midWeekDate.toLocaleString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [currentWeekStart]);

  // Filter inspections for selected date
  const filteredInspections = useMemo(() => {
    return rawInspections.filter((item) => {
      const itemDate =
        item.slot?.slot_date ||
        item.booking?.created_at?.slice(0, 10) ||
        item.date;
      return itemDate === selectedDateIso;
    });
  }, [rawInspections, selectedDateIso]);

  // Action: Mark completed
  const handleMarkComplete = useCallback(
    async (inspectionId: string) => {
      try {
        await updateInspectionStatus({
          inspection_id: inspectionId,
          body: { status: 'completed' },
        }).unwrap();
        modal.success({
          title: "Success",
          message: 'Inspection marked as completed',
        });
      } catch (err: any) {
        modal.error({
          title: "Error",
          message:
            err?.data?.message || err?.data?.error || 'Failed to update inspection status',
        });
      }
    },
    [updateInspectionStatus, modal]
  );

  // Action: Mark incomplete / cancel
  const handleMarkIncomplete = useCallback(
    async (inspectionId: string) => {
      try {
        await cancelInspection({
          inspection_id: inspectionId,
          reason: 'Marked as incomplete by user',
        }).unwrap();
        toast.info('Inspection marked as incomplete');
      } catch (err: any) {
        modal.error({
          title: "Error",
          message:
            err?.data?.message || err?.data?.error || 'Failed to update inspection status',
        });
      }
    },
    [cancelInspection, toast, modal]
  );

  return {
    isServiceProvider,
    currentWeekStart,
    selectedDateIso,
    setSelectedDateIso,
    weekDays,
    monthYearTitle,
    filteredInspections,
    allInspections: rawInspections,
    isLoading: isLoading || isFetching,
    isActionLoading: isUpdatingStatus || isCancelling,
    refreshing,
    handleRefresh,
    handlePrevWeek,
    handleNextWeek,
    handleGoToToday,
    handleMarkComplete,
    handleMarkIncomplete,
  };
}
