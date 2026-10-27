import { useBookInspectionMutation, useGetInspectionAvailabilityQuery } from '@/services/inspectionApi';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';

export const DAYS_HEADER = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const TIME_SLOTS = [
  '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00',
];

export interface CalendarDayItem {
  date: number;
  month: number; // 0-11
  year: number;
  isOtherMonth: boolean;
  isPast: boolean;
  isToday: boolean;
  hasInspection?: boolean;
}

export function isSlotInPast(slotDateStr: string, startTimeStr: string): boolean {
  if (!slotDateStr || !startTimeStr) return false;
  const now = new Date();
  const dateParts = slotDateStr.split('-');
  if (dateParts.length < 3) return false;

  const year = parseInt(dateParts[0], 10);
  const month = parseInt(dateParts[1], 10) - 1;
  const day = parseInt(dateParts[2], 10);

  const slotDate = new Date(year, month, day);
  const todayOnly = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (slotDate < todayOnly) return true;
  if (slotDate > todayOnly) return false;

  const timeParts = startTimeStr.split(':');
  if (timeParts.length >= 2) {
    const slotHour = parseInt(timeParts[0], 10);
    const slotMin = parseInt(timeParts[1], 10);
    const curHour = now.getHours();
    const curMin = now.getMinutes();

    if (slotHour < curHour) return true;
    if (slotHour === curHour && slotMin <= curMin) return true;
  }
  return false;
}

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function usePropertyBooking() {
  const router = useRouter();
  const { propertyId } = useLocalSearchParams<{ propertyId?: string }>();
  const { toast, modal } = useToast();

  const targetPropertyId = propertyId || '81ccbb42-3789-4617-bdb1-d0be28ab6cf1';

  const today = useMemo(() => new Date(), []);
  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState('');

  const formattedDate = `${selectedYear}-${String(selectedMonth + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`;
  const {
    data: availabilityRes,
    isLoading: isLoadingAvailability,
    isFetching: isFetchingAvailability,
  } = useGetInspectionAvailabilityQuery({
    property_id: targetPropertyId,
    date: formattedDate,
  });

  // Query property-wide upcoming inspection availability to highlight authentic available dates
  const { data: upcomingAvailabilityRes } = useGetInspectionAvailabilityQuery(
    {
      property_id: targetPropertyId,
      status: 'available',
      limit: 200,
    },
    { skip: !targetPropertyId }
  );

  const availableDatesSet = useMemo(() => {
    const dates = new Set<string>();
    const resData = upcomingAvailabilityRes?.data;
    if (resData?.available_dates && Array.isArray(resData.available_dates)) {
      resData.available_dates.forEach((d) => dates.add(d));
    }
    if (resData?.slots && Array.isArray(resData.slots)) {
      resData.slots.forEach((s) => {
        const slotDate = s.slot_date || s.date;
        if (slotDate && s.status !== 'booked') {
          dates.add(slotDate);
        }
      });
    }
    return dates;
  }, [upcomingAvailabilityRes]);

  const [bookInspection, { isLoading: isBooking }] = useBookInspectionMutation();

  const monthTitle = `${MONTH_NAMES[viewDate.getMonth()]} ${viewDate.getFullYear()}`;

  const isPrevDisabled =
    viewDate.getFullYear() === today.getFullYear() &&
    viewDate.getMonth() <= today.getMonth();

  const handlePrevMonth = () => {
    if (isPrevDisabled) {
      toast.info('Cannot view past months for inspection scheduling');
      return;
    }
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  // Generate calendar days for viewDate
  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const firstDayIndex = new Date(year, month, 1).getDay();
    const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
    const lastDayOfPrevMonth = new Date(year, month, 0).getDate();

    const days: CalendarDayItem[] = [];

    // Previous month padding
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = lastDayOfPrevMonth - i;
      days.push({
        date: d,
        month: month === 0 ? 11 : month - 1,
        year: month === 0 ? year - 1 : year,
        isOtherMonth: true,
        isPast: true,
        isToday: false,
      });
    }

    // Current month days
    for (let d = 1; d <= lastDayOfMonth; d++) {
      const isPast =
        year < today.getFullYear() ||
        (year === today.getFullYear() && month < today.getMonth()) ||
        (year === today.getFullYear() && month === today.getMonth() && d < today.getDate());

      const isToday =
        year === today.getFullYear() &&
        month === today.getMonth() &&
        d === today.getDate();

      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const hasInspection = !isPast && availableDatesSet.has(dateStr);

      days.push({
        date: d,
        month,
        year,
        isOtherMonth: false,
        isPast,
        isToday,
        hasInspection,
      });
    }

    // Next month padding to fill out 35 or 42 grid cells
    const remaining = 35 - days.length > 0 ? 35 - days.length : 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: i,
        month: month === 11 ? 0 : month + 1,
        year: month === 11 ? year + 1 : year,
        isOtherMonth: true,
        isPast: false,
        isToday: false,
      });
    }

    return days;
  }, [viewDate, today, availableDatesSet]);

  const handleSelectDay = (item: CalendarDayItem) => {
    if (item.isPast) {
      toast.error('Only current and future dates can be scheduled');
      return;
    }
    if (item.isOtherMonth) {
      return;
    }
    setSelectedDay(item.date);
    setSelectedMonth(item.month);
    setSelectedYear(item.year);
  };

  // Filter only genuinely available and non-past slots
  const availableSlots = useMemo(() => {
    const rawSlots = availabilityRes?.data?.slots || [];
    return rawSlots.filter((slot) => {
      const isBooked =
        slot.status?.toLowerCase() === 'booked' ||
        slot.is_available === false;
      if (isBooked) return false;

      const isPast = isSlotInPast(formattedDate, slot.start_time);
      if (isPast) return false;

      return true;
    });
  }, [availabilityRes, formattedDate]);

  // Keep selected slot valid
  const selectedSlot = useMemo(() => {
    return availableSlots.find((s) => s.id === selectedSlotId) || null;
  }, [availableSlots, selectedSlotId]);

  const handleSelectSlot = (slot: any) => {
    setSelectedSlotId(slot.id);
    setSelectedTime(slot.start_time);
  };

  const formattedSummary = useMemo(() => {
    const dateObj = new Date(selectedYear, selectedMonth, selectedDay);
    const dayOfWeek = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
    const timeDisplay = selectedSlot
      ? `${selectedSlot.start_time} - ${selectedSlot.end_time}`
      : selectedTime;
    return `${dayOfWeek}, ${selectedDay} ${MONTH_NAMES[selectedMonth]} ${selectedYear} at ${timeDisplay}`;
  }, [selectedYear, selectedMonth, selectedDay, selectedSlot, selectedTime]);

  const [escrowModalVisible, setEscrowModalVisible] = useState(false);
  const [createdBookingDetails, setCreatedBookingDetails] = useState<{
    id: string;
    formattedDateStr: string;
  } | null>(null);

  const handleConfirmSchedule = async () => {
    const slotIdToUse = selectedSlotId || availableSlots[0]?.id || '';

    if (!slotIdToUse) {
      modal.error({
        title: "No Available Slot",
        message: "Please select an available inspection slot for this date.",
      });
      return;
    }

    const slotObj = availableSlots.find((s) => s.id === slotIdToUse) || availableSlots[0];
    const timeNote = slotObj ? `${slotObj.start_time} - ${slotObj.end_time}` : selectedTime;

    try {
      const res = await bookInspection({
        property_id: targetPropertyId,
        body: {
          slot_id: slotIdToUse,
          notes: `Inspection requested for ${formattedDate} at ${timeNote}`,
        },
      }).unwrap();

      const createdBookingId =
        res?.data?.id || (res as any)?.booking?.id || (res as any)?.data?.slot_id || '';

      setCreatedBookingDetails({
        id: createdBookingId,
        formattedDateStr: `${MONTH_NAMES[selectedMonth]} ${selectedDay}, ${selectedYear} at ${timeNote}`,
      });
      setEscrowModalVisible(true);
    } catch (err: any) {
      const errorMessage =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        "An unexpected error occurred.";

      modal.error({
        title: "Inspection Booking Error",
        message: errorMessage,
      });
    }
  };

  return {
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
    availableSlots,
    selectedSlotId,
    selectedSlot,
    selectedTime,
    setSelectedTime,
    handleSelectSlot,
    formattedSummary,
    isLoadingAvailability: isLoadingAvailability || isFetchingAvailability,
    handleConfirmSchedule,
    isBooking,
    escrowModalVisible,
    setEscrowModalVisible,
    createdBookingDetails,
  };
}
