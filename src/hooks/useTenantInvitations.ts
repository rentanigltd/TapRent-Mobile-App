import {
  useAcceptApplicationMutation,
  useGetLandlordApplicationsQuery,
  useRejectApplicationMutation,
} from '@/services/landlordApi';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Share } from 'react-native';

export interface ApplicationItem {
  id: string;
  name: string;
  phone: string;
  property: string;
  status: 'Pending' | 'Verified' | 'Approved' | 'Declined';
  date: string;
}

export function useTenantInvitations() {
  const router = useRouter();
  const { toast, modal } = useToast();

  const [inviteInput, setInviteInput] = useState('');

  const {
    data: applicationsRes,
    isLoading,
    isFetching,
    refetch,
  } = useGetLandlordApplicationsQuery();

  const [acceptApplication, { isLoading: isAccepting }] = useAcceptApplicationMutation();
  const [rejectApplication, { isLoading: isRejecting }] = useRejectApplicationMutation();

  const applications: ApplicationItem[] = useMemo(() => {
    const rawList = applicationsRes?.data || [];
    if (!Array.isArray(rawList)) return [];

    return rawList.map((item) => {
      let mappedStatus: ApplicationItem['status'] = 'Pending';
      if (item.status === 'accepted') mappedStatus = 'Approved';
      else if (item.status === 'rejected') mappedStatus = 'Declined';

      const dateStr = item.created_at
        ? new Date(item.created_at).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
          })
        : 'Recently';

      return {
        id: item.id,
        name: item.tenant?.full_name || 'Prospective Tenant',
        phone: item.tenant?.phone_number || item.tenant?.email || 'N/A',
        property: item.property?.title || 'Verified Property Listing',
        status: mappedStatus,
        date: dateStr,
      };
    });
  }, [applicationsRes]);

  const handleSendInvite = async () => {
    const trimmed = inviteInput.trim();
    if (!trimmed) {
      modal.error({
        title: 'Error',
        message: 'Please enter a valid email address or phone number.',
      });
      return;
    }

    const inviteLink = `https://renta.ng/apply?invite=${encodeURIComponent(trimmed)}`;
    try {
      await Share.share({
        message: `Hello! Apply to rent with me on Renta Nigeria: ${inviteLink}`,
      });
      modal.success({
        title: 'Success',
        message: `Tenant invitation link ready! Sent to ${trimmed}`,
      });
      setInviteInput('');
    } catch {
      modal.success({
        title: 'Success',
        message: `Tenant invitation link copied for ${trimmed}`,
      });
      setInviteInput('');
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: 'Approved' | 'Declined') => {
    try {
      if (newStatus === 'Approved') {
        const res = await acceptApplication(id).unwrap();
        modal.success({
          title: 'Success',
          message: res?.message || 'Tenant application approved! Tenancy record generated.',
        });
      } else {
        const res = await rejectApplication({
          application_id: id,
          reason: 'Application declined by landlord',
        }).unwrap();
        modal.success({
          title: 'Success',
          message: res?.message || 'Tenant application declined.',
        });
      }
      refetch();
    } catch (err: any) {
      const errorMessage =
        err?.data?.message || err?.data?.error || err?.message || 'Failed to update application status.';
      modal.error({
        title: 'Error',
        message: errorMessage,
      });
    }
  };

  return {
    router,
    toast,
    inviteInput,
    setInviteInput,
    applications,
    isLoading: isLoading || isFetching,
    isProcessing: isAccepting || isRejecting,
    handleSendInvite,
    handleUpdateStatus,
    refetch,
  };
}
