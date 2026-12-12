import { useState, useMemo, useCallback, useEffect } from 'react';
import { useToast } from '@omnitoast/native';
import { useSelector } from 'react-redux';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  useGetInspectionsQuery,
  useUpdateInspectionStatusMutation,
  useDeleteInspectionSlotMutation,
  useCancelInspectionMutation,
  useRescheduleInspectionMutation,
  useConfirmTenantInspectionMutation,
  useConfirmHostInspectionMutation,
  useCreateInspectionInventoryLogMutation,
  useVerifyInspectionPaymentMutation,
  useRequestInspectionRefundMutation,
} from '@/services/inspectionApi';
import {
  InspectionInventoryLogPayload,
} from '@/types/inspection';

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
  source?: 'local_task' | 'verified_booking';
}

export interface InventoryChecklistData {
  accurate_as_advertised: boolean;
  motorable_access_road: boolean;
  connected_to_grid: boolean;
  located_in_swamp_area: boolean;
  recommend_to_users: boolean;
  accuracy_score: number; // 1 to 10
  review: string;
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
    source: 'local_task',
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
    source: 'local_task',
  },
];

export function useCalendar() {
  const { toast, modal } = useToast();
  const currentUser = useSelector(selectUser);
  const currentUserId = currentUser?.id;
  const accountType = useSelector(selectAccountType);
  const isServiceProvider = accountType === 'Service Provider';

  const getScheduleStorageKey = useCallback((userId?: string): string | null => {
    if (!userId || userId === 'guest') {
      return null;
    }
    return `@renta_sp_schedule_events_${userId}`;
  }, []);

  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(() =>
    getStartOfWeek(new Date())
  );
  const [selectedDateIso, setSelectedDateIso] = useState<string>(() =>
    formatISO(new Date())
  );
  const [refreshing, setRefreshing] = useState(false);

  // Local state for service provider custom schedule events
  const [scheduleEvents, setScheduleEvents] = useState<ScheduleEventItem[]>(INITIAL_SERVICE_SCHEDULE);
  const [hydratedUserId, setHydratedUserId] = useState<string | null>(null);
  const isScheduleHydrated = Boolean(!currentUserId || (hydratedUserId && hydratedUserId === currentUserId));

  useEffect(() => {
    let isCancelled = false;
    const targetUserId = currentUserId;
    const storageKey = getScheduleStorageKey(targetUserId);

    (async () => {
      if (!storageKey) {
        if (!isCancelled) {
          setScheduleEvents(INITIAL_SERVICE_SCHEDULE);
          setHydratedUserId(targetUserId || null);
        }
        return;
      }

      try {
        const raw = await AsyncStorage.getItem(storageKey);

        // Stale read guard: if account switched while reading, discard
        if (isCancelled) {
          return;
        }

        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            // Merge safeguard: preserve any newly added events executed during async load
            setScheduleEvents((currentInMemory) => {
              const loadedIds = new Set(parsed.map((e: ScheduleEventItem) => e.id));
              const newlyAdded = currentInMemory.filter((e) => !loadedIds.has(e.id));
              const merged = [...newlyAdded, ...parsed];
              if (newlyAdded.length > 0) {
                AsyncStorage.setItem(storageKey, JSON.stringify(merged)).catch(() => {});
              }
              return merged;
            });
            if (!isCancelled) {
              setHydratedUserId(targetUserId || null);
            }
            return;
          }
        }

        // First initialization for this user: persist initial schedule
        setScheduleEvents((currentInMemory) => {
          const initial = currentInMemory.length > 0 ? currentInMemory : INITIAL_SERVICE_SCHEDULE;
          AsyncStorage.setItem(storageKey, JSON.stringify(initial)).catch(() => {});
          return initial;
        });
        if (!isCancelled) {
          setHydratedUserId(targetUserId || null);
        }
      } catch (err) {
        console.warn('[useCalendar] Failed to load schedule events from storage:', err);
        if (!isCancelled) {
          setHydratedUserId(targetUserId || null);
        }
      }
    })();

    return () => {
      isCancelled = true;
    };
  }, [currentUserId, getScheduleStorageKey]);

  const persistSchedule = useCallback(
    async (events: ScheduleEventItem[]) => {
      const storageKey = getScheduleStorageKey(currentUserId);
      if (!storageKey) return;
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(events));
      } catch (err) {
        console.warn('[useCalendar] Failed to persist schedule events to storage:', err);
      }
    },
    [currentUserId, getScheduleStorageKey]
  );

  // Local overrides map for cancellations and dismissed IDs
  const [cancelledMap, setCancelledMap] = useState<Record<string, { reason: string }>>({});
  const [dismissedInspectionIds, setDismissedInspectionIds] = useState<string[]>([]);
  const [reviewedInspectionIds, setReviewedInspectionIds] = useState<string[]>([]);

  // RTK Query API calls
  const {
    data: rawInspections = [],
    isLoading,
    isFetching,
    isError: isInspectionsError,
    refetch,
  } = useGetInspectionsQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });

  const [updateInspectionStatusApi, { isLoading: isUpdatingStatus }] =
    useUpdateInspectionStatusMutation();
  const [deleteInspectionSlotApi, { isLoading: isDeletingSlot }] =
    useDeleteInspectionSlotMutation();
  const [cancelInspectionApi, { isLoading: isCancelling }] =
    useCancelInspectionMutation();
  const [rescheduleInspectionApi, { isLoading: isRescheduling }] =
    useRescheduleInspectionMutation();
  const [confirmTenantApi, { isLoading: isConfirmingTenant }] =
    useConfirmTenantInspectionMutation();
  const [requestRefundApi, { isLoading: isRequestingRefund }] =
    useRequestInspectionRefundMutation();
  const [confirmHostApi, { isLoading: isConfirmingHost }] =
    useConfirmHostInspectionMutation();
  const [createInventoryLogApi, { isLoading: isSubmittingInventory }] =
    useCreateInspectionInventoryLogMutation();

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

  // Merged inspections from real backend only (no fake demo injections)
  const processedInspections = useMemo(() => {
    const sourceInspections = Array.isArray(rawInspections) ? rawInspections : [];

    return sourceInspections
      .filter((item) => {
        const id = item.booking?.id || item.id || '';
        return !dismissedInspectionIds.includes(id);
      })
      .map((item) => {
        const id = item.booking?.id || item.id || '';
        const date = item.slot?.slot_date || item.booking?.created_at?.slice(0, 10) || item.date;
        const time = item.slot?.start_time || item.start_time;
        const status = cancelledMap[id] ? 'cancelled' : (item.booking?.status || item.status || 'pending');

        const paymentStatus = item.booking?.payment_status || (item as any)?.payment_status;
        const inspectionFee = item.booking?.inspection_fee ?? (item as any)?.inspection_fee ?? 0;
        const paymentReference = item.booking?.payment_reference || (item as any)?.payment_reference;
        const authorizationUrl = item.booking?.authorization_url || (item as any)?.authorization_url;
        const isAwaitingPayment =
          paymentStatus === 'pending_payment' ||
          (status === 'pending' && typeof inspectionFee === 'number' && inspectionFee > 0 && paymentStatus !== 'paid');

        const explicitRole = String(item.my_role || item.booking?.my_role || '')
          .toLowerCase()
          .trim();
        const bookingTenantId =
          item.booking?.tenant_id || item.tenant_id || item.tenant?.id || '';
        const bookingHostId =
          item.booking?.host_id ||
          item.host_id ||
          item.booking?.agent_id ||
          item.agent_id ||
          item.host?.id ||
          '';

        let computedRole: 'tenant' | 'host';
        if (explicitRole === 'host' || explicitRole === 'landlord' || explicitRole === 'agent') {
          computedRole = 'host';
        } else if (explicitRole === 'tenant') {
          computedRole = 'tenant';
        } else if (currentUserId && bookingHostId && currentUserId === bookingHostId) {
          computedRole = 'host';
        } else if (currentUserId && bookingTenantId && currentUserId === bookingTenantId) {
          computedRole = 'tenant';
        } else {
          computedRole = accountType === 'Tenant' ? 'tenant' : 'host';
        }

        const handleRequestInspectionRefund = useCallback(
    async (inspectionId: string, reason: string): Promise<boolean> => {
      const trimmedReason = reason.trim();
      if (!trimmedReason) {
        toast.error('Please enter a reason for your refund request.');
        return false;
      }
      try {
        const res = await requestRefundApi({
          inspection_id: inspectionId,
          body: { reason: trimmedReason },
        }).unwrap();
        if ((res as any)?.error || (res as any)?.success === false) {
          modal.error({
            title: 'Refund Request Failed',
            message:
              (res as any)?.error ||
              (res as any)?.message ||
              'Unable to submit your inspection refund request.',
          });
          return false;
        }
        modal.success({
          title: 'Refund Request Submitted',
          message:
            'Your refund request has been submitted for admin review. Once confirmed that the inspection did not take place, the fee will be refunded to your TAPRENT wallet.',
        });
        refetch();
        return true;
      } catch (err: any) {
        const errorMessage =
          err?.data?.error ||
          err?.data?.message ||
          err?.message ||
          'Failed to submit inspection refund request.';
        modal.error({
          title: 'Refund Request Failed',
          message: errorMessage,
        });
        return false;
      }
    },
    [requestRefundApi, toast, modal, refetch]
  );

  return {
          ...item,
          computedId: id,
          computedDate: date,
          computedTime: time,
          computedStatus: status,
          computedRole,
          paymentStatus,
          inspectionFee,
          paymentReference,
          authorizationUrl,
          isAwaitingPayment,
          tenantConfirmed: item.booking?.tenant_confirmed ?? item.tenant_confirmed,
          hostConfirmed: item.booking?.host_confirmed ?? item.host_confirmed,
          cancellationReason: cancelledMap[id]?.reason,
        };
      })
      .sort((a, b) => {
        const createdA = Date.parse(a.booking?.created_at || a.created_at || '') || 0;
        const createdB = Date.parse(b.booking?.created_at || b.created_at || '') || 0;
        if (createdB !== createdA) return createdB - createdA;

        const parseScheduledTimestamp = (item: typeof a): number => {
          const datePart = (item.computedDate || '').trim();
          const timePart = (item.computedTime || '00:00').trim();
          if (datePart) {
            const combined = Date.parse(`${datePart}T${timePart.length === 5 ? `${timePart}:00` : timePart}`);
            if (Number.isFinite(combined)) return combined;
            const dateOnly = Date.parse(datePart);
            if (Number.isFinite(dateOnly)) return dateOnly;
          }
          return 0;
        };

        return parseScheduledTimestamp(b) - parseScheduledTimestamp(a);
      });
  }, [rawInspections, dismissedInspectionIds, cancelledMap, currentUserId, accountType]);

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

  // Action: Reschedule Inspection (POST /inspections/:id/reschedule)
  const handleRescheduleInspection = useCallback(
    async (inspectionId: string, newSlotId: string, reason?: string) => {
      if (!newSlotId) {
        modal.error({
          title: 'Slot Required',
          message: 'Please choose an available inspection time slot.',
        });
        return;
      }

      try {
        const res = await rescheduleInspectionApi({
          inspection_id: inspectionId,
          body: {
            new_slot_id: newSlotId,
            reason: reason?.trim() || undefined,
          },
        }).unwrap();

        if ((res as any)?.error || (res as any)?.success === false) {
          modal.error({
            title: 'Reschedule Failed',
            message:
              (res as any)?.message ||
              (res as any)?.error ||
              'Unable to reschedule inspection.',
          });
          return;
        }

        modal.success({
          title: 'Inspection Rescheduled',
          message:
            res?.message ||
            'Inspection appointment has been successfully rescheduled to the new slot.',
        });
        refetch();
      } catch (err: any) {
        if (
          err?.status === 409 ||
          err?.data?.error?.includes('conflict') ||
          err?.data?.error?.includes('already been booked')
        ) {
          modal.error({
            title: 'Slot Unavailable',
            message:
              'This inspection slot is no longer available or was just booked by another tenant. Please select another slot.',
          });
          return;
        }

        const errorMessage =
          err?.data?.error ||
          err?.data?.message ||
          err?.message ||
          'Failed to reschedule inspection on the server.';
        modal.error({
          title: 'Reschedule Failed',
          message: errorMessage,
        });
      }
    },
    [rescheduleInspectionApi, modal, refetch]
  );

  // Action: Cancel Inspection (Backed by real POST /inspections/:id/cancel)
  const handleCancelInspection = useCallback(
    async (inspectionId: string, reason?: string) => {
      if (!inspectionId || typeof inspectionId !== 'string') {
        modal.error({
          title: 'Cancellation Failed',
          message: 'Invalid inspection appointment identifier.',
        });
        return;
      }

      const trimmedReason = reason?.trim() || 'Schedule conflict';

      try {
        const res = await cancelInspectionApi({
          inspection_id: inspectionId,
          reason: trimmedReason,
        }).unwrap();

        if ((res as any)?.error || (res as any)?.success === false) {
          modal.error({
            title: 'Cancellation Failed',
            message:
              (res as any)?.message ||
              (res as any)?.error ||
              'Unable to cancel inspection on the server.',
          });
          return;
        }

        setCancelledMap((prev) => ({
          ...prev,
          [inspectionId]: { reason: trimmedReason },
        }));
        modal.success({
          title: 'Inspection Cancelled',
          message:
            res?.message ||
            'Inspection appointment has been successfully cancelled on the server. The slot has been released.',
        });
        refetch();
      } catch (err: any) {
        const errorMessage =
          err?.data?.error ||
          err?.data?.message ||
          err?.message ||
          'Failed to cancel inspection on the server.';
        modal.error({
          title: 'Cancellation Failed',
          message: errorMessage,
        });
      }
    },
    [cancelInspectionApi, modal, refetch]
  );

  // Action: Update Inspection Status (PATCH /inspections/:id/status)
  const handleUpdateInspectionStatus = useCallback(
    async (
      inspectionId: string,
      status: 'confirmed' | 'completed' | 'cancelled' | 'no_show',
      reason?: string
    ) => {
      try {
        const res = await updateInspectionStatusApi({
          inspection_id: inspectionId,
          body: {
            status,
            reason: reason?.trim() || undefined,
            notes: reason?.trim() || undefined,
          },
        }).unwrap();

        if ((res as any)?.error || (res as any)?.success === false) {
          modal.error({
            title: 'Status Update Failed',
            message:
              (res as any)?.message ||
              (res as any)?.error ||
              'Unable to update inspection status.',
          });
          return;
        }

        modal.success({
          title: 'Status Updated',
          message:
            res?.message ||
            `Inspection has been marked as ${status.replace('_', ' ')}.`,
        });
        refetch();
      } catch (err: any) {
        const errorMessage =
          err?.data?.error ||
          err?.data?.message ||
          err?.message ||
          'Failed to update inspection status on the server.';
        modal.error({
          title: 'Status Update Failed',
          message: errorMessage,
        });
      }
    },
    [updateInspectionStatusApi, modal, refetch]
  );

  // Action: Delete Inspection Slot (DELETE /inspection-slots/:id)
  const handleDeleteInspectionSlot = useCallback(
    async (slotId: string) => {
      try {
        const res = await deleteInspectionSlotApi(slotId).unwrap();
        if ((res as any)?.error || (res as any)?.success === false) {
          modal.error({
            title: 'Delete Failed',
            message:
              (res as any)?.message ||
              (res as any)?.error ||
              'Unable to delete inspection slot.',
          });
          return;
        }
        modal.success({
          title: 'Slot Deleted',
          message: res?.message || 'Inspection slot has been deleted.',
        });
        refetch();
      } catch (err: any) {
        modal.error({
          title: 'Delete Failed',
          message:
            err?.data?.error ||
            err?.message ||
            'Failed to delete inspection slot.',
        });
      }
    },
    [deleteInspectionSlotApi, modal, refetch]
  );

  // Action: Dual Attendance Confirmation (POST /confirm-tenant or POST /confirm-host)
  const handleConfirmAttendance = useCallback(
    async (inspectionId: string, role?: 'tenant' | 'host') => {
      const effectiveRole: 'tenant' | 'host' =
        role ?? (accountType === 'Tenant' ? 'tenant' : 'host');

      modal.info({
        title: 'Confirm Inspection Complete',
        message:
          'By confirming inspection completion, you verify that the property inspection was carried out. For tenants, this action triggers the final settlement and release of the inspection fee to the host/agent in charge.',
        confirmLabel: 'Confirm Complete',
        cancelLabel: 'Cancel',
        onConfirm: async () => {
          try {
            let res: any;
            if (effectiveRole === 'tenant') {
              res = await confirmTenantApi(inspectionId).unwrap();
            } else {
              res = await confirmHostApi(inspectionId).unwrap();
            }

            if (res?.error || res?.success === false) {
              modal.error({
                title: 'Confirmation Failed',
                message:
                  res?.message || res?.error || 'Unable to confirm inspection completion.',
              });
              return;
            }

            modal.success({
              title: 'Inspection Complete',
              message:
                res?.message ||
                (effectiveRole === 'tenant'
                  ? 'Inspection marked as complete. Thank you for verifying!'
                  : 'Host verification complete. Inspection marks completed once both parties confirm.'),
            });
            refetch();
          } catch (err: any) {
            const errorMessage =
              err?.data?.error ||
              err?.data?.message ||
              err?.message ||
              'Failed to confirm inspection completion on the server.';
            modal.error({
              title: 'Confirmation Failed',
              message: errorMessage,
            });
          }
        },
      });
    },
    [accountType, confirmTenantApi, confirmHostApi, modal, refetch]
  );

  // Touchpoint 2: Calendar Inspection Payment & Verification
  const [verifyInspectionPaymentApi] = useVerifyInspectionPaymentMutation();

  const [calendarPaystackModalVisible, setCalendarPaystackModalVisible] = useState(false);
  const [calendarPaystackUrl, setCalendarPaystackUrl] = useState<string | null>(null);
  const [calendarPaystackRef, setCalendarPaystackRef] = useState<string | null>(null);
  const [calendarPayingBookingId, setCalendarPayingBookingId] = useState<string | null>(null);
  const [calendarPayingPropertyTitle, setCalendarPayingPropertyTitle] = useState<string>('Property Inspection');
  const [calendarPayingAmountFormatted, setCalendarPayingAmountFormatted] = useState<string>('₦0');

  const handleVerifyCalendarPayment = useCallback(
    async (inspectionId: string, reference?: string) => {
      try {
        const res = await verifyInspectionPaymentApi({
          inspection_id: inspectionId,
          body: reference ? { reference } : {},
        }).unwrap();

        if (res?.success !== false) {
          modal.success({
            title: 'Payment Verified 🎉',
            message:
              res?.message ||
              'Inspection fee payment verified successfully. Your booking is confirmed!',
          });
          refetch();
          return true;
        } else {
          modal.error({
            title: 'Verification Notice',
            message: (res as any)?.error || 'Payment verification could not be completed.',
          });
          return false;
        }
      } catch (err: any) {
        const errorMsg =
          err?.data?.error ||
          err?.data?.message ||
          err?.message ||
          'Failed to verify payment with gateway.';
        modal.error({
          title: 'Verification Failed',
          message: errorMsg,
        });
        return false;
      }
    },
    [verifyInspectionPaymentApi, modal, refetch]
  );

  const handlePayInspectionFee = useCallback(
    async (inspectionItem: any) => {
      const bookingId = inspectionItem.computedId || inspectionItem.booking?.id || inspectionItem.id;
      const authUrl = inspectionItem.authorizationUrl || inspectionItem.booking?.authorization_url;
      const ref = inspectionItem.paymentReference || inspectionItem.booking?.payment_reference;
      const fee = inspectionItem.inspectionFee || inspectionItem.booking?.inspection_fee || 0;
      const title = inspectionItem.property?.title || 'Property Inspection';

      if (authUrl) {
        setCalendarPayingBookingId(bookingId);
        setCalendarPaystackUrl(authUrl);
        setCalendarPaystackRef(ref || null);
        setCalendarPayingPropertyTitle(title);
        setCalendarPayingAmountFormatted(`₦${Number(fee).toLocaleString()}`);
        setCalendarPaystackModalVisible(true);
      } else {
        await handleVerifyCalendarPayment(bookingId, ref);
      }
    },
    [handleVerifyCalendarPayment]
  );

  const handleCalendarPaystackVerify = useCallback(
    async (reference?: string): Promise<boolean> => {
      if (!calendarPayingBookingId) return false;
      try {
        const res = await verifyInspectionPaymentApi({
          inspection_id: calendarPayingBookingId,
          body: reference ? { reference } : {},
        }).unwrap();
        return res?.success !== false;
      } catch {
        return false;
      }
    },
    [calendarPayingBookingId, verifyInspectionPaymentApi]
  );

  const handleCalendarPaystackSuccess = useCallback(
    () => {
      setCalendarPaystackModalVisible(false);
      setCalendarPaystackUrl(null);
      setCalendarPayingBookingId(null);
      modal.success({
        title: 'Inspection Confirmed 🎉',
        message: 'Your inspection fee has been verified and your booking is confirmed.',
      });
      refetch();
    },
    [modal, refetch]
  );

  const handleCalendarPaystackClose = useCallback(() => {
    setCalendarPaystackModalVisible(false);
    setCalendarPaystackUrl(null);
    setCalendarPayingBookingId(null);
  }, []);

  // Action: Complete & Submit Inventory Log (POST /inspections/:id/inventory-log)
  const handleCompleteInventoryLog = useCallback(
    async (inspectionId: string, checklistData: InventoryChecklistData) => {
      if (reviewedInspectionIds.includes(inspectionId)) {
        modal.info({
          title: 'Already Recorded',
          message: 'Property accuracy inventory has already been logged for this inspection.',
        });
        return;
      }

      // Ensure score is strictly clamped between 1 and 10
      const clampedScore = Math.max(
        1,
        Math.min(10, Math.round(checklistData.accuracy_score || 8))
      );

      const payload: InspectionInventoryLogPayload = {
        accuracy_score: clampedScore,
        checklist: {
          accurate_as_advertised: Boolean(checklistData.accurate_as_advertised),
          motorable_access_road: Boolean(checklistData.motorable_access_road),
          connected_to_grid: Boolean(checklistData.connected_to_grid),
          located_in_swamp_area: Boolean(checklistData.located_in_swamp_area),
          recommend_to_users: Boolean(checklistData.recommend_to_users),
        },
        review: checklistData.review?.trim() || undefined,
      };

      try {
        const res = await createInventoryLogApi({
          inspection_id: inspectionId,
          body: payload,
        }).unwrap();

        if ((res as any)?.error || (res as any)?.success === false) {
          modal.error({
            title: 'Submission Failed',
            message:
              (res as any)?.message ||
              (res as any)?.error ||
              'Unable to record inspection inventory log.',
          });
          return;
        }

        setReviewedInspectionIds((prev) => (prev.includes(inspectionId) ? prev : [...prev, inspectionId]));
        modal.success({
          title: 'Inventory Log Recorded',
          message:
            res?.message ||
            'Property accuracy score and amenity checklist have been recorded.',
        });
        refetch();
      } catch (err: any) {
        if (
          err?.status === 409 ||
          err?.data?.error?.toLowerCase().includes('already') ||
          err?.data?.message?.toLowerCase().includes('already')
        ) {
          setReviewedInspectionIds((prev) => (prev.includes(inspectionId) ? prev : [...prev, inspectionId]));
          modal.info({
            title: 'Already Logged',
            message: 'Property accuracy inventory has already been recorded for this inspection.',
          });
          refetch();
          return;
        }

        const errorMessage =
          err?.data?.error ||
          err?.data?.message ||
          err?.message ||
          'Failed to record inspection inventory log on the server.';
        modal.error({
          title: 'Submission Failed',
          message: errorMessage,
        });
      }
    },
    [reviewedInspectionIds, createInventoryLogApi, modal, refetch]
  );

  const markInspectionReviewed = useCallback((inspectionId: string) => {
    setReviewedInspectionIds((prev) => (prev.includes(inspectionId) ? prev : [...prev, inspectionId]));
  }, []);

  // Action: Dismiss finished record from current view (server history is preserved)
  const handleDismissInspection = useCallback(
    (inspectionId: string) => {
      if (!inspectionId) return;
      setDismissedInspectionIds((prev) =>
        prev.includes(inspectionId) ? prev : [...prev, inspectionId]
      );
      toast.info('Record dismissed from current view. Server history is preserved.');
    },
    [toast]
  );

  // Service Provider Schedule Handlers
  const handleAddScheduleEvent = useCallback(
    (event: Omit<ScheduleEventItem, 'id'>) => {
      const newEvent: ScheduleEventItem = {
        ...event,
        id: `evt-${Date.now()}`,
        source: event.source || 'local_task',
      };
      setScheduleEvents((prev) => {
        const updated = [newEvent, ...prev];
        persistSchedule(updated);
        return updated;
      });
      modal.success({
        title: 'Event Scheduled',
        message: `"${event.title}" on ${event.date} at ${event.startTime} added to your schedule.`,
      });
    },
    [modal, persistSchedule]
  );

  const handleEditScheduleEvent = useCallback(
    (updatedEvent: ScheduleEventItem) => {
      setScheduleEvents((prev) => {
        const updated = prev.map((e) =>
          e.id === updatedEvent.id
            ? { ...e, ...updatedEvent, source: updatedEvent.source || e.source || 'local_task' }
            : e
        );
        persistSchedule(updated);
        return updated;
      });
      toast.success('Schedule event updated');
    },
    [toast, persistSchedule]
  );

  const handleDeleteScheduleEvent = useCallback(
    (eventId: string) => {
      setScheduleEvents((prev) => {
        const updated = prev.filter((e) => e.id !== eventId);
        persistSchedule(updated);
        return updated;
      });
      toast.info('Event removed from schedule');
    },
    [toast, persistSchedule]
  );

  const handleToggleScheduleEventStatus = useCallback(
    (eventId: string) => {
      setScheduleEvents((prev) => {
        const updated = prev.map((e) => {
          if (e.id === eventId) {
            const nextStatus: ScheduleEventItem['status'] =
              e.status === 'completed' ? 'upcoming' : 'completed';
            const handleRequestInspectionRefund = useCallback(
    async (inspectionId: string, reason: string): Promise<boolean> => {
      const trimmedReason = reason.trim();
      if (!trimmedReason) {
        toast.error('Please enter a reason for your refund request.');
        return false;
      }
      try {
        const res = await requestRefundApi({
          inspection_id: inspectionId,
          body: { reason: trimmedReason },
        }).unwrap();
        if ((res as any)?.error || (res as any)?.success === false) {
          modal.error({
            title: 'Refund Request Failed',
            message:
              (res as any)?.error ||
              (res as any)?.message ||
              'Unable to submit your inspection refund request.',
          });
          return false;
        }
        modal.success({
          title: 'Refund Request Submitted',
          message:
            'Your refund request has been submitted for admin review. Once confirmed that the inspection did not take place, the fee will be refunded to your TAPRENT wallet.',
        });
        refetch();
        return true;
      } catch (err: any) {
        const errorMessage =
          err?.data?.error ||
          err?.data?.message ||
          err?.message ||
          'Failed to submit inspection refund request.';
        modal.error({
          title: 'Refund Request Failed',
          message: errorMessage,
        });
        return false;
      }
    },
    [requestRefundApi, toast, modal, refetch]
  );

  return { ...e, status: nextStatus };
          }
          return e;
        });
        persistSchedule(updated);
        return updated;
      });
    },
    [persistSchedule]
  );

  const handleRequestInspectionRefund = useCallback(
    async (inspectionId: string, reason: string): Promise<boolean> => {
      const trimmedReason = reason.trim();
      if (!trimmedReason) {
        toast.error('Please enter a reason for your refund request.');
        return false;
      }
      try {
        const res = await requestRefundApi({
          inspection_id: inspectionId,
          body: { reason: trimmedReason },
        }).unwrap();
        if ((res as any)?.error || (res as any)?.success === false) {
          modal.error({
            title: 'Refund Request Failed',
            message:
              (res as any)?.error ||
              (res as any)?.message ||
              'Unable to submit your inspection refund request.',
          });
          return false;
        }
        modal.success({
          title: 'Refund Request Submitted',
          message:
            'Your refund request has been submitted for admin review. Once confirmed that the inspection did not take place, the fee will be refunded to your TAPRENT wallet.',
        });
        refetch();
        return true;
      } catch (err: any) {
        const errorMessage =
          err?.data?.error ||
          err?.data?.message ||
          err?.message ||
          'Failed to submit inspection refund request.';
        modal.error({
          title: 'Refund Request Failed',
          message: errorMessage,
        });
        return false;
      }
    },
    [requestRefundApi, toast, modal, refetch]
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
    allScheduleEvents: useMemo(() => {
      return [...scheduleEvents].sort((a, b) => {
        const isAUpcoming = a.status === 'upcoming';
        const isBUpcoming = b.status === 'upcoming';
        if (isAUpcoming && !isBUpcoming) return -1;
        if (!isAUpcoming && isBUpcoming) return 1;
        if (isAUpcoming) {
          return (a.date || '').localeCompare(b.date || '');
        }
        return (b.date || '').localeCompare(a.date || '');
      });
    }, [scheduleEvents]),
    isScheduleHydrated,
    isLoading: isLoading || isFetching,
    isInspectionsError,
    isActionLoading:
      isUpdatingStatus ||
      isCancelling ||
      isRescheduling ||
      isConfirmingTenant ||
      isConfirmingHost ||
      isSubmittingInventory ||
      isRequestingRefund,
    refreshing,
    handleRefresh,
    handlePrevWeek,
    handleNextWeek,
    handleGoToToday,
    handleRescheduleInspection,
    handleConfirmAttendance,
    handleCancelInspection,
    handleRequestInspectionRefund,
    handleUpdateInspectionStatus,
    handleDeleteInspectionSlot,
    handleCompleteInventoryLog,
    handleDismissInspection,
    handleDeleteInspection: handleDismissInspection,
    reviewedInspectionIds,
    markInspectionReviewed,
    handleAddScheduleEvent,
    handleEditScheduleEvent,
    handleDeleteScheduleEvent,
    handleToggleScheduleEventStatus,
    // Calendar Inspection Payment (Touchpoint 2 & 3)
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
  };
}
