import {
  useAcceptApplicationMutation,
  useGetLandlordApplicationsQuery,
  useRejectApplicationMutation,
} from '@/services/landlordApi';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';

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
  const { modal } = useToast();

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

  const handleNavigateToAssignTenant = () => {
    router.push('/(app)/profile/add-tenant');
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
    applications,
    isLoading: isLoading || isFetching,
    isProcessing: isAccepting || isRejecting,
    handleNavigateToAssignTenant,
    handleUpdateStatus,
    refetch,
  };
}
