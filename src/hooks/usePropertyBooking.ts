import {
  useBookInspectionMutation,
  useGetInspectionAvailabilityQuery,
  useVerifyInspectionPaymentMutation,
} from '@/services/inspectionApi';
import { useGetPropertyByIdQuery } from '@/services/propertiesApi';
import { useGetWalletQuery } from '@/services/walletApi';
import {
  MAX_AVAILABILITY_LIMIT,
  addDaysISO,
  deduplicateAndSortSlots,
  formatLocalDateISO,
  getMonthDateWindowISO,
  isValidIsoDate,
  mergeAvailabilityResponses,
} from '@/utils/listingSlots';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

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

  const targetPropertyId = typeof propertyId === 'string' ? propertyId.trim() : '';
  const isMissingPropertyId = !targetPropertyId;

  const {
    data: propertyDetails,
    isLoading: isLoadingProperty,
    isError: isPropertyError,
    refetch: refetchProperty,
  } = useGetPropertyByIdQuery(targetPropertyId, {
    skip: isMissingPropertyId,
  });

  const handleRetryProperty = useCallback(() => {
    if (!isMissingPropertyId) {
      void refetchProperty();
    }
  }, [isMissingPropertyId, refetchProperty]);

  const isPropertyReady = Boolean(!isMissingPropertyId && !isLoadingProperty && !isPropertyError && propertyDetails);

  const { isListingUnavailable, unavailableReason } = useMemo(() => {
    if (!propertyDetails) {
      return { isListingUnavailable: false, unavailableReason: null as 'sold' | 'rented' | 'unavailable' | null };
    }
    const rawStatus = (propertyDetails.status || '').toLowerCase().trim();
    const isSold = rawStatus === 'sold';
    const isRented = rawStatus === 'rented';
    const isUnpublishedOrDeleted =
      rawStatus === 'deleted' || rawStatus === 'unpublished' || rawStatus === 'draft';
    const isInactive = propertyDetails.is_active === false;
    const unavailable = isSold || isRented || isUnpublishedOrDeleted || isInactive;
    return {
      isListingUnavailable: unavailable,
      unavailableReason: (isSold ? 'sold' : isRented ? 'rented' : unavailable ? 'unavailable' : null) as
        | 'sold'
        | 'rented'
        | 'unavailable'
        | null,
    };
  }, [propertyDetails]);

  const inspectionFeeNum = useMemo(() => {
    if (!propertyDetails) return 0;
    return typeof propertyDetails.inspection_fee === 'number'
      ? propertyDetails.inspection_fee
      : 0;
  }, [propertyDetails]);

  const inspectionFeeDisplay = useMemo(() => {
    if (inspectionFeeNum > 0) {
      return `₦${inspectionFeeNum.toLocaleString()}`;
    }
    return 'Free';
  }, [inspectionFeeNum]);

  const {
    data: walletResponse,
    isLoading: isLoadingWallet,
    refetch: refetchWallet,
  } = useGetWalletQuery(undefined, {
    skip: inspectionFeeNum <= 0,
    refetchOnMountOrArgChange: true,
  });

  const walletBalance = walletResponse?.data?.wallet?.available_balance ?? 0;
  const isWalletFrozen = Boolean(walletResponse?.data?.wallet?.is_frozen);
  const canPayWithWallet =
    inspectionFeeNum > 0 && !isWalletFrozen && walletBalance >= inspectionFeeNum;

  const [paymentMethod, setPaymentMethod] = useState<'paystack' | 'wallet'>('paystack');

  // If wallet becomes ineligible (insufficient balance or frozen), revert to paystack
  useEffect(() => {
    if (paymentMethod === 'wallet' && !isLoadingWallet && !canPayWithWallet) {
      setPaymentMethod('paystack');
    }
  }, [paymentMethod, isLoadingWallet, canPayWithWallet]);

  const today = useMemo(() => new Date(), []);
  const todayIso = useMemo(() => formatLocalDateISO(today), [today]);
  const [viewDate, setViewDate] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [selectedMonth, setSelectedMonth] = useState(today.getMonth());
  const [selectedYear, setSelectedYear] = useState(today.getFullYear());
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState('');
  const lastPropertyIdRef = useRef<string>(targetPropertyId);

  // Reset calendar & slot selection when switching properties so stale slots never leak
  useEffect(() => {
    if (lastPropertyIdRef.current !== targetPropertyId) {
      lastPropertyIdRef.current = targetPropertyId;
      setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
      setSelectedDay(today.getDate());
      setSelectedMonth(today.getMonth());
      setSelectedYear(today.getFullYear());
      setSelectedSlotId(null);
      setSelectedTime('');
    }
  }, [targetPropertyId, today]);

  // Paystack checkout state for paid inspections
  const [paystackModalVisible, setPaystackModalVisible] = useState(false);
  const [paystackCheckoutUrl, setPaystackCheckoutUrl] = useState<string | null>(null);
  const [paystackReference, setPaystackReference] = useState<string | null>(null);
  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);
  const [pendingFormattedDateStr, setPendingFormattedDateStr] = useState<string>('');

  const [verifyInspectionPaymentApi] = useVerifyInspectionPaymentMutation();

  const formattedDate = `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;

  // Active calendar month window (using documented start_date, end_date, status, limit=500)
  const monthWindow = useMemo(
    () => getMonthDateWindowISO(viewDate.getFullYear(), viewDate.getMonth(), todayIso),
    [viewDate, todayIso]
  );

  const {
    data: availabilityRes,
    currentData: currentDayAvailabilityRes,
    isLoading: isLoadingAvailability,
    isFetching: isFetchingAvailability,
    isError: isDayAvailabilityError,
    error: dayAvailabilityError,
    refetch: refetchDayAvailability,
  } = useGetInspectionAvailabilityQuery(
    {
      property_id: targetPropertyId,
      date: formattedDate,
      status: 'available',
      limit: MAX_AVAILABILITY_LIMIT,
    },
    { skip: !isPropertyReady || isListingUnavailable }
  );

  // Query viewed calendar month window with explicit start_date & end_date and max documented limit (500)
  const {
    data: upcomingAvailabilityRes,
    currentData: currentMonthAvailabilityRes,
    isLoading: isLoadingMonthAvailability,
    isFetching: isFetchingMonthAvailability,
    isError: isMonthAvailabilityError,
    error: monthAvailabilityError,
    refetch: refetchMonthAvailability,
  } = useGetInspectionAvailabilityQuery(
    {
      property_id: targetPropertyId,
      start_date: monthWindow.queryStartIso,
      end_date: monthWindow.queryEndIso,
      status: 'available',
      limit: MAX_AVAILABILITY_LIMIT,
    },
    { skip: !isPropertyReady || isListingUnavailable }
  );

  const effectiveMonthRes = currentMonthAvailabilityRes ?? upcomingAvailabilityRes;

  // If the first month window hit the 500-slot cap before reaching monthEndIso, fetch the continuation sub-window
  const continuationStartDateIso = useMemo(() => {
    const rawSlots = effectiveMonthRes?.data?.slots;
    if (!Array.isArray(rawSlots) || rawSlots.length < MAX_AVAILABILITY_LIMIT) {
      return null;
    }
    let maxDate = '';
    for (const s of rawSlots) {
      const dStr = (s?.slot_date || s?.date || '').trim();
      if (isValidIsoDate(dStr) && (!maxDate || dStr > maxDate)) {
        maxDate = dStr;
      }
    }
    if (!maxDate) return null;
    const nextStart =
      maxDate > monthWindow.queryStartIso ? maxDate : addDaysISO(maxDate, 1);
    if (nextStart <= monthWindow.queryStartIso || nextStart > monthWindow.queryEndIso) {
      return null;
    }
    return nextStart;
  }, [effectiveMonthRes, monthWindow]);

  const {
    data: continuationAvailabilityRes,
    currentData: currentContinuationRes,
    isFetching: isFetchingContinuation,
    refetch: refetchContinuationAvailability,
  } = useGetInspectionAvailabilityQuery(
    {
      property_id: targetPropertyId,
      start_date: continuationStartDateIso || monthWindow.queryStartIso,
      end_date: monthWindow.queryEndIso,
      status: 'available',
      limit: MAX_AVAILABILITY_LIMIT,
    },
    { skip: !isPropertyReady || isListingUnavailable || !continuationStartDateIso }
  );

  const effectiveContinuationRes = currentContinuationRes ?? continuationAvailabilityRes;

  const mergedMonthAvailability = useMemo(
    () =>
      mergeAvailabilityResponses(
        continuationStartDateIso
          ? [effectiveMonthRes, effectiveContinuationRes]
          : [effectiveMonthRes],
        {
          onlyBookable: true,
          expectedPropertyId: targetPropertyId,
          startDateIso: monthWindow.queryStartIso,
          endDateIso: monthWindow.queryEndIso,
        }
      ),
    [
      continuationStartDateIso,
      effectiveMonthRes,
      effectiveContinuationRes,
      targetPropertyId,
      monthWindow,
    ]
  );

  const availableDatesSet = useMemo(
    () => new Set<string>(mergedMonthAvailability.availableDates),
    [mergedMonthAvailability]
  );

  const isAvailabilityError = Boolean(isDayAvailabilityError || isMonthAvailabilityError);

  const availabilityErrorMessage = useMemo(() => {
    if (!isAvailabilityError) return null;
    const errObj: any = dayAvailabilityError || monthAvailabilityError;
    return (
      errObj?.data?.error ||
      errObj?.data?.message ||
      errObj?.error ||
      errObj?.message ||
      'Unable to load inspection availability. Please check your connection and try again.'
    );
  }, [isAvailabilityError, dayAvailabilityError, monthAvailabilityError]);

  const handleRetryAvailability = useCallback(() => {
    void refetchDayAvailability();
    void refetchMonthAvailability();
    if (continuationStartDateIso) {
      void refetchContinuationAvailability();
    }
  }, [
    refetchDayAvailability,
    refetchMonthAvailability,
    continuationStartDateIso,
    refetchContinuationAvailability,
  ]);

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
    const prevMonthDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
    setViewDate(prevMonthDate);
    setSelectedSlotId(null);
    setSelectedTime('');
    const isReturningToCurrentMonth =
      prevMonthDate.getFullYear() === today.getFullYear() &&
      prevMonthDate.getMonth() === today.getMonth();
    setSelectedYear(prevMonthDate.getFullYear());
    setSelectedMonth(prevMonthDate.getMonth());
    setSelectedDay(isReturningToCurrentMonth ? today.getDate() : 1);
  };

  const handleNextMonth = () => {
    const nextMonthDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
    setViewDate(nextMonthDate);
    setSelectedSlotId(null);
    setSelectedTime('');
    setSelectedYear(nextMonthDate.getFullYear());
    setSelectedMonth(nextMonthDate.getMonth());
    setSelectedDay(1);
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
    setSelectedSlotId(null);
    setSelectedTime('');
  };

  // Filter, deduplicate, and sort only genuinely bookable and non-past slots for the selected date
  const availableSlots = useMemo(() => {
    const effectiveDayRes = currentDayAvailabilityRes ?? availabilityRes;
    const rawSlots = effectiveDayRes?.data?.slots || [];
    const dedupedBookable = deduplicateAndSortSlots(rawSlots, {
      onlyBookable: true,
      expectedPropertyId: targetPropertyId,
      startDateIso: formattedDate,
      endDateIso: formattedDate,
    });
    return dedupedBookable.filter(
      (slot) => !isSlotInPast(formattedDate, slot.start_time)
    );
  }, [currentDayAvailabilityRes, availabilityRes, targetPropertyId, formattedDate]);

  // Keep selected slot valid; if selectedSlotId was deleted or booked, selectedSlot resolves to null
  const selectedSlot = useMemo(() => {
    return availableSlots.find((s) => s.id === selectedSlotId) || null;
  }, [availableSlots, selectedSlotId]);

  const effectiveSelectedSlotId = selectedSlot ? selectedSlot.id : null;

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
    status?: string;
  } | null>(null);
  const isSubmittingBookingRef = useRef(false);
  const confirmedPaymentBookingIdRef = useRef<string | null>(null);
  const verifiedBookingStatusRef = useRef<string | undefined>(undefined);

  const handleConfirmSchedule = async () => {
    if (isSubmittingBookingRef.current) return;

    if (isMissingPropertyId || !isPropertyReady) {
      modal.error({
        title: 'Property Unavailable',
        message: 'Property details could not be verified. Please return to the listing and try again.',
      });
      return;
    }

    if (isListingUnavailable) {
      modal.error({
        title: 'Listing Unavailable',
        message: 'This property is no longer accepting inspection bookings.',
      });
      return;
    }

    const slotIdToUse = effectiveSelectedSlotId || '';

    if (!slotIdToUse) {
      modal.error({
        title: "No Available Slot",
        message: "Please select an available inspection slot for this date.",
      });
      return;
    }

    const slotObj = availableSlots.find((s) => s.id === slotIdToUse);
    if (!slotObj) {
      modal.error({
        title: "Slot No Longer Available",
        message: "The selected inspection slot is no longer available. Please choose another slot.",
      });
      return;
    }
    const timeNote = `${slotObj.start_time} - ${slotObj.end_time}`;

    if (inspectionFeeNum > 0 && paymentMethod === 'wallet' && !canPayWithWallet) {
      modal.error({
        title: isWalletFrozen ? 'Wallet Frozen' : 'Insufficient Wallet Balance',
        message: isWalletFrozen
          ? 'Your wallet is currently frozen. Please pay with Paystack or contact support.'
          : `Your available wallet balance (₦${walletBalance.toLocaleString()}) is less than the inspection fee (${inspectionFeeDisplay}).`,
      });
      return;
    }

    isSubmittingBookingRef.current = true;
    try {
      const res = await bookInspection({
        property_id: targetPropertyId,
        body: {
          slot_id: slotIdToUse,
          notes: `Inspection requested for ${formattedDate} at ${timeNote}`,
          ...(inspectionFeeNum > 0 ? { payment_method: paymentMethod } : {}),
        },
      }).unwrap();

      if ((res as any)?.success === false || (res as any)?.error) {
        modal.error({
          title: 'Inspection Booking Error',
          message:
            (res as any)?.error ||
            (res as any)?.message ||
            'Unable to create inspection booking. Please try again.',
        });
        return;
      }

      const resData = (res as any)?.data || res;
      const createdBookingId =
        resData?.booking?.id || resData?.id || (res as any)?.booking?.id || '';
      const formattedDateStr = `${MONTH_NAMES[selectedMonth]} ${selectedDay}, ${selectedYear} at ${timeNote}`;

      const authUrl = resData?.authorization_url || (res as any)?.authorization_url;
      const paymentStatus = String(
        resData?.payment_status || resData?.booking?.payment_status || ''
      )
        .toLowerCase()
        .trim();
      const paymentRef = resData?.payment_reference || resData?.booking?.payment_reference;
      const bookingStatus = String(resData?.booking?.status || resData?.status || '')
        .toLowerCase()
        .trim();

      const requiresPayment =
        paymentStatus !== 'paid' &&
        (paymentStatus === 'pending_payment' ||
          paymentStatus === 'pending' ||
          (inspectionFeeNum > 0 && Boolean(authUrl)));

      if (requiresPayment) {
        if (!authUrl) {
          modal.error({
            title: 'Payment Checkout Unavailable',
            message:
              'This inspection requires payment, but the checkout session could not be initialized. Please try again.',
          });
          return;
        }
        // Paid inspection: launch Paystack checkout; confirmation happens ONLY after verification succeeds
        confirmedPaymentBookingIdRef.current = null;
        verifiedBookingStatusRef.current = undefined;
        setPendingBookingId(createdBookingId);
        setPendingFormattedDateStr(formattedDateStr);
        setPaystackReference(paymentRef || null);
        setPaystackCheckoutUrl(authUrl);
        setPaystackModalVisible(true);
      } else {
        if (!createdBookingId) {
          modal.error({
            title: 'Inspection Booking Error',
            message: 'Booking confirmation was incomplete. Please check your calendar or try again.',
          });
          return;
        }
        if (paymentStatus === 'paid' && paymentMethod === 'wallet') {
          void refetchWallet();
        }
        // Free inspection or instant wallet payment: confirmed by backend creation response
        setCreatedBookingDetails({
          id: createdBookingId,
          formattedDateStr,
          status: bookingStatus || 'confirmed',
        });
        setEscrowModalVisible(true);
      }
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
    } finally {
      isSubmittingBookingRef.current = false;
    }
  };

  const handleVerifyInspectionPayment = useCallback(
    async (reference?: string): Promise<boolean> => {
      const bookingIdToVerify = pendingBookingId;
      if (!bookingIdToVerify) return false;

      const refToUse = reference || paystackReference || undefined;

      try {
        const verifyRes = await verifyInspectionPaymentApi({
          inspection_id: bookingIdToVerify,
          body: refToUse ? { reference: refToUse } : {},
        }).unwrap();

        if (!verifyRes || verifyRes.success === false || (verifyRes as any)?.error) {
          return false;
        }

        const verifyData: any = verifyRes.data ?? verifyRes;
        if (verifyData?.verified === false) {
          return false;
        }

        // Verify returned booking ID matches the active checkout when present
        const returnedBookingId = String(verifyData?.booking?.id || verifyData?.id || '').trim();
        if (returnedBookingId && returnedBookingId !== String(bookingIdToVerify).trim()) {
          return false;
        }

        const payStatus = String(
          verifyData?.payment_status || verifyData?.booking?.payment_status || ''
        )
          .toLowerCase()
          .trim();

        const affirmativePaidStatuses = new Set(['paid', 'completed', 'verified', 'success']);
        const hasAffirmativePayment =
          verifyData?.verified === true || affirmativePaidStatuses.has(payStatus);

        if (!hasAffirmativePayment) {
          return false;
        }

        verifiedBookingStatusRef.current = String(
          verifyData?.booking?.status || verifyData?.status || 'pending'
        )
          .toLowerCase()
          .trim();

        return true;
      } catch {
        return false;
      }
    },
    [pendingBookingId, paystackReference, verifyInspectionPaymentApi]
  );

  const handlePaystackSuccess = useCallback(
    () => {
      const bookingId = pendingBookingId;
      // Guard against duplicate callbacks for the same booking
      if (!bookingId || confirmedPaymentBookingIdRef.current === bookingId) {
        return;
      }
      confirmedPaymentBookingIdRef.current = bookingId;

      setPaystackModalVisible(false);
      setPaystackCheckoutUrl(null);

      const dateStr = pendingFormattedDateStr;
      setCreatedBookingDetails({
        id: bookingId,
        formattedDateStr: dateStr,
        status: verifiedBookingStatusRef.current || 'pending',
      });
      setEscrowModalVisible(true);

      setPendingBookingId(null);
      setPaystackReference(null);
    },
    [pendingBookingId, pendingFormattedDateStr]
  );

  const handlePaystackClose = useCallback(() => {
    setPaystackModalVisible(false);
    setPaystackCheckoutUrl(null);
    setPendingBookingId(null);
    setPaystackReference(null);
  }, []);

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
    selectedSlotId: effectiveSelectedSlotId,
    selectedSlot,
    selectedTime,
    setSelectedTime,
    handleSelectSlot,
    formattedSummary,
    isLoadingAvailability:
      isLoadingAvailability ||
      isFetchingAvailability ||
      isLoadingMonthAvailability ||
      isFetchingMonthAvailability ||
      isFetchingContinuation,
    isAvailabilityError,
    availabilityErrorMessage,
    handleRetryAvailability,
    handleConfirmSchedule,
    isBooking,
    escrowModalVisible,
    setEscrowModalVisible,
    createdBookingDetails,
    // Paid Inspection Paystack Flow
    propertyDetails,
    isMissingPropertyId,
    isLoadingProperty,
    isPropertyError,
    handleRetryProperty,
    isListingUnavailable,
    unavailableReason,
    inspectionFeeNum,
    inspectionFeeDisplay,
    paymentMethod,
    setPaymentMethod,
    walletBalance,
    isWalletFrozen,
    canPayWithWallet,
    isLoadingWallet,
    paystackModalVisible,
    setPaystackModalVisible,
    paystackCheckoutUrl,
    paystackReference,
    handlePaystackSuccess,
    handlePaystackClose,
    handleVerifyInspectionPayment,
  };
}
