import { useBookInspectionMutation, useGetInspectionAvailabilityQuery } from '@/services/inspectionApi';
import { useToast } from '@omnitoast/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';

export const DAYS_HEADER = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const CALENDAR_DAYS = [
  { date: 30, isOtherMonth: true },
  { date: 31, isOtherMonth: true },
  { date: 1, isOtherMonth: false },
  { date: 2, isOtherMonth: false },
  { date: 3, isOtherMonth: false },
  { date: 4, isOtherMonth: false },
  { date: 5, isOtherMonth: false },
  { date: 6, isOtherMonth: false, hasInspection: true },
  { date: 7, isOtherMonth: false, hasInspection: true },
  { date: 8, isOtherMonth: false },
  { date: 9, isOtherMonth: false },
  { date: 10, isOtherMonth: false, hasInspection: true },
  { date: 11, isOtherMonth: false },
  { date: 12, isOtherMonth: false },
  { date: 13, isOtherMonth: false },
  { date: 14, isOtherMonth: false },
  { date: 15, isOtherMonth: false, hasInspection: true },
  { date: 16, isOtherMonth: false },
  { date: 17, isOtherMonth: false },
  { date: 18, isOtherMonth: false },
  { date: 19, isOtherMonth: false, hasInspection: true },
  { date: 20, isOtherMonth: false },
  { date: 21, isOtherMonth: false },
  { date: 22, isOtherMonth: false, isSelected: true },
  { date: 23, isOtherMonth: false },
  { date: 24, isOtherMonth: false, hasInspection: true },
  { date: 25, isOtherMonth: false },
  { date: 26, isOtherMonth: false },
  { date: 27, isOtherMonth: false, hasInspection: true },
  { date: 28, isOtherMonth: false },
  { date: 29, isOtherMonth: false },
  { date: 30, isOtherMonth: false },
  { date: 1, isOtherMonth: true },
  { date: 2, isOtherMonth: true },
  { date: 3, isOtherMonth: true },
];

export const TIME_SLOTS = [
  '01:00', '02:00', '03:00', '04:00',
  '05:00', '06:00', '07:00', '08:00',
  '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00',
  '17:00', '18:00', '19:00', '20:00',
  '21:00', '22:00', '23:00', '00:00',
];

export function usePropertyBooking() {
  const router = useRouter();
  const { propertyId } = useLocalSearchParams<{ propertyId?: string }>();
  const { toast, modal } = useToast();

  const targetPropertyId = propertyId || '81ccbb42-3789-4617-bdb1-d0be28ab6cf1';
  const { data: availabilityRes } = useGetInspectionAvailabilityQuery({ property_id: targetPropertyId });
  const [bookInspection, { isLoading: isBooking }] = useBookInspectionMutation();

  const [selectedDay, setSelectedDay] = useState(22);
  const [selectedTime, setSelectedTime] = useState('15:00');

  const availableSlots = availabilityRes?.data?.slots || [];

  const handleConfirmSchedule = async () => {
    const matchedSlot = availableSlots.find((s) => s.start_time.includes(selectedTime)) || availableSlots[0];
    const slotId = matchedSlot?.id || 'slot_default_01';

    try {
      const res = await bookInspection({
        property_id: targetPropertyId,
        body: { slot_id: slotId, notes: `Inspection requested for Sept ${selectedDay} at ${selectedTime}` },
      }).unwrap();
      modal.success({
        title: "Success",
        message: res.message || 'Inspection schedule request submitted!',
      });
      router.back();
    } catch (err: any) {
      const errorMessage =
        err?.data?.message ||
        err?.data?.error ||
        err?.message ||
        'Failed to schedule inspection. Please try again.';
      modal.error({
        title: "Error",
        message: errorMessage,
      });
    }
  };

  return {
    router,
    selectedDay,
    setSelectedDay,
    selectedTime,
    setSelectedTime,
    isBooking,
    handleConfirmSchedule,
  };
}
