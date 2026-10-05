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

export function usePropertyBooking() {
  const router = useRouter();
  const { propertyId } = useLocalSearchParams<{ propertyId?: string }>();
  const { toast, modal } = useToast();

  const targetPropertyId = propertyId || '81ccbb42-3789-4617-bdb1-d0be28ab6cf1';
  const { data: availabilityRes } = useGetInspectionAvailabilityQuery({ property_id: targetPropertyId });
  const [bookInspection, { isLoading: isBooking }] = useBookInspectionMutation();

  const today = useMemo(() => new Date(), []);
  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedTime, setSelectedTime] = useState('11:00');

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const monthTitle = `${monthNames[viewDate.getMonth()]} ${viewDate.getFullYear()}`;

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

      // Sample inspection indicator on selected days
      const hasInspection = d % 5 === 0 && !isPast;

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
  }, [viewDate, today]);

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

  const availableSlots = availabilityRes?.data?.slots || [];

  const handleConfirmSchedule = async () => {
    const formattedDate = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
    const matchedSlot = availableSlots.find((s) => s.start_time.includes(selectedTime)) || availableSlots[0];
    
    if (!matchedSlot?.id) {
      toast.error('No inspection slots available for this time. Please pick another date or time.');
      return;
    }

    try {
      const res = await bookInspection({
        property_id: targetPropertyId,
        body: {
          slot_id: matchedSlot.id,
          notes: `Inspection requested for ${formattedDate} at ${selectedTime}`,
        },
      }).unwrap();

      if ((res as any)?.error || (res as any)?.success === false) {
        modal.error({
          title: 'Booking Failed',
          message: (res as any)?.message || (res as any)?.error || 'Failed to schedule inspection.',
        });
        return;
      }

      modal.success({
        title: 'Inspection Scheduled',
        message:
          res.message ||
          `Inspection booked for ${monthNames[selectedMonth]} ${selectedDay}, ${selectedYear} at ${selectedTime}.`,
      });
      router.back();
    } catch (err: any) {
      if (
        err?.status === 409 ||
        err?.data?.error?.includes('already been booked') ||
        err?.data?.error?.includes('conflict') ||
        err?.data?.error?.includes('no longer available')
      ) {
        modal.error({
          title: 'Slot Unavailable',
          message:
            'This inspection slot is no longer available or was just booked by another tenant. Please pick another time slot.',
        });
        return;
      }

      const errorMessage =
        err?.data?.message ||
        err?.data?.error ||
        err?.message ||
        'Failed to schedule inspection. Please try again.';
      modal.error({
        title: 'Booking Failed',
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
    selectedTime,
    setSelectedTime,
    handleConfirmSchedule,
    isBooking,
  };
}
