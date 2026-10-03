import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import {
  useGetLandlordApplicationsQuery,
  useGetLandlordDashboardQuery,
  useGetLandlordTenantsQuery,
} from '@/services/landlordApi';
import { useGetMyPropertiesQuery } from '@/services/propertiesApi';
import {
  useGetActiveTenancyQuery,
  useGetTenantApplicationsQuery,
} from '@/services/tenantApi';
import {
  AgentMetricsSummary,
  LandlordMetricsSummary,
  MaintenanceTicket,
  PorterLeaseSummary,
} from '@/types/porter';
import { useGetConversationsQuery } from '@/services/chatApi';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

export function usePorterHub() {
  const router = useRouter();
  const { toast } = useToast();
  const accountType = useSelector(selectAccountType) || 'Tenant';
  const user = useSelector(selectUser);

  const [activeTab, setActiveTab] = useState<'overview' | 'tickets' | 'documents'>('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Tenant API queries (only run when tenant)
  const isTenant = accountType === 'Tenant';
  const isLandlord = accountType === 'Landlord';
  const isAgent = accountType === 'Agent';

  // Backend conversations query (shared across tenant, landlord, and artisan)
  const {
    data: conversationsRes,
    isLoading: isLoadingConversations,
    refetch: refetchConversations,
  } = useGetConversationsQuery();

  const {
    data: activeTenancyRes,
    isLoading: isLoadingTenancy,
    refetch: refetchTenancy,
  } = useGetActiveTenancyQuery(undefined, { skip: !isTenant });

  const {
    data: tenantAppsRes,
    refetch: refetchTenantApps,
  } = useGetTenantApplicationsQuery(undefined, { skip: !isTenant });

  // Landlord API queries (only run when landlord)
  const {
    data: landlordDashboardRes,
    isLoading: isLoadingDashboard,
    refetch: refetchDashboard,
  } = useGetLandlordDashboardQuery(undefined, { skip: !isLandlord });

  const {
    data: landlordTenantsRes,
    refetch: refetchTenants,
  } = useGetLandlordTenantsQuery(undefined, { skip: !isLandlord });

  const {
    data: landlordAppsRes,
    refetch: refetchLandlordApps,
  } = useGetLandlordApplicationsQuery(undefined, { skip: !isLandlord && !isAgent });

  // My Properties (Landlord or Agent)
  const {
    data: myProperties,
    isLoading: isLoadingProperties,
    refetch: refetchProperties,
  } = useGetMyPropertiesQuery(undefined, { skip: isTenant });

  // Map backend service request conversations to MaintenanceTicket objects
  const tickets: MaintenanceTicket[] = useMemo(() => {
    const rawData = conversationsRes?.data;
    let list: any[] = [];
    if (Array.isArray(rawData)) {
      list = rawData;
    } else if (rawData && typeof rawData === 'object') {
      if (Array.isArray((rawData as any).conversations)) {
        list = (rawData as any).conversations;
      } else if (Array.isArray((rawData as any).items)) {
        list = (rawData as any).items;
      }
    }

    const serviceConvs = list.filter((c: any) => c.context_type === 'service_request');

    return serviceConvs.map((c: any) => {
      const msg = c.last_message_preview || '';
      let tradeLabel = 'General Maintenance';
      let trade = 'general';
      let cleanDesc = msg;
      let urgency: MaintenanceTicket['urgency'] = 'normal';

      const tradeMatch = msg.match(/^\[(.*?)\]\s*([\s\S]*)$/);
      if (tradeMatch) {
        tradeLabel = tradeMatch[1];
        cleanDesc = tradeMatch[2];
      }

      if (msg.toLowerCase().includes('emergency')) urgency = 'emergency';
      else if (msg.toLowerCase().includes('urgent')) urgency = 'urgent';

      return {
        id: c.context_id || c.id,
        trade,
        tradeLabel,
        urgency,
        description: cleanDesc,
        photos: c.media_urls || [],
        status: (c.status || 'submitted') as MaintenanceTicket['status'],
        createdAt: c.created_at || new Date().toISOString(),
        conversationId: c.id,
        assignedArtisan: c.recipient && c.recipient.role === 'service_provider' ? {
          name: c.recipient.full_name || 'Assigned Artisan',
          phone: c.recipient.phone_number || '',
          trade: tradeLabel,
        } : undefined,
      };
    });
  }, [conversationsRes]);

  const onRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await Promise.allSettled([
        refetchConversations(),
        isTenant && refetchTenancy(),
        isTenant && refetchTenantApps(),
        isLandlord && refetchDashboard(),
        isLandlord && refetchTenants(),
        (isLandlord || isAgent) && refetchLandlordApps(),
        !isTenant && refetchProperties(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [
    isTenant,
    isLandlord,
    isAgent,
    refetchConversations,
    refetchTenancy,
    refetchTenantApps,
    refetchDashboard,
    refetchTenants,
    refetchLandlordApps,
    refetchProperties,
  ]);

  // Tenant lease computation
  const leaseSummary: PorterLeaseSummary = useMemo(() => {
    const tenancy = activeTenancyRes?.data;
    if (!tenancy || !tenancy.id || tenancy.status !== 'active') {
      return {
        hasActiveLease: false,
      };
    }

    const endDate = tenancy.end_date ? new Date(tenancy.end_date) : null;
    let daysRemaining = 0;
    let paymentStatus: 'Paid' | 'Due Soon' | 'Overdue' = 'Paid';

    if (endDate && !isNaN(endDate.getTime())) {
      daysRemaining = Math.ceil((endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      if (daysRemaining < 0) {
        paymentStatus = 'Overdue';
      } else if (daysRemaining <= 30) {
        paymentStatus = 'Due Soon';
      } else {
        paymentStatus = 'Paid';
      }
    }

    const rentNum = parseFloat(tenancy.rent_amount);
    const rentAmountFormatted = !isNaN(rentNum)
      ? `₦${rentNum.toLocaleString()}`
      : tenancy.rent_amount || '₦0';

    return {
      hasActiveLease: true,
      propertyTitle: tenancy.property?.title || 'Active Residential Lease',
      propertyAddress: tenancy.property?.location || 'Verified Property Location',
      propertyImage:
        tenancy.property?.images?.[0] ||
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80',
      startDate: tenancy.start_date,
      endDate: tenancy.end_date,
      daysRemaining,
      rentAmount: rentAmountFormatted,
      paymentFrequency: tenancy.payment_frequency || 'Annual',
      paymentStatus,
      landlordId: tenancy.landlord_id || tenancy.landlord?.id,
      landlordName: tenancy.landlord?.full_name || 'Assigned Landlord',
      landlordPhone: tenancy.landlord?.phone_number || '+234 800 000 0000',
      landlordEmail: tenancy.landlord?.email || 'landlord@renta.ng',
    };
  }, [activeTenancyRes]);

  // Landlord metrics computation
  const landlordMetrics: LandlordMetricsSummary = useMemo(() => {
    const dashboard = landlordDashboardRes?.data;
    const totalProps = dashboard?.total_properties ?? myProperties?.length ?? 0;
    const activeTenants =
      dashboard?.active_tenancies ??
      landlordTenantsRes?.data?.filter((t) => t.status === 'active').length ??
      0;
    const occupancy = totalProps > 0 ? Math.round((activeTenants / totalProps) * 100) : 0;
    const rev = dashboard?.total_revenue ?? 0;
    const pendingApps =
      dashboard?.pending_applications ??
      landlordAppsRes?.data?.filter((a) => a.status === 'pending').length ??
      0;

    return {
      totalProperties: totalProps,
      activeTenancies: activeTenants,
      occupancyRate: occupancy,
      totalRevenue: rev,
      pendingApplications: pendingApps,
      recentActivities: dashboard?.recent_activities?.map((act) => ({
        id: act.id,
        description: act.description,
        createdAt: act.created_at,
      })) || [],
    };
  }, [landlordDashboardRes, myProperties, landlordTenantsRes, landlordAppsRes]);

  // Agent metrics computation
  const agentMetrics: AgentMetricsSummary = useMemo(() => {
    const listingsCount = myProperties?.length ?? 0;
    const applicationsCount =
      landlordAppsRes?.data?.filter((a) => a.status === 'pending').length ?? 0;

    return {
      listingsCount,
      applicationsCount,
      pendingInspections: 4,
      estimatedCommission: '₦1.25M',
    };
  }, [myProperties, landlordAppsRes]);

  const pendingAppsCount = tenantAppsRes?.data?.length || 0;

  const isLoading =
    isLoadingConversations ||
    (isTenant && isLoadingTenancy) ||
    (isLandlord && (isLoadingDashboard || isLoadingProperties));

  return {
    router,
    toast,
    accountType,
    user,
    activeTab,
    setActiveTab,
    leaseSummary,
    landlordMetrics,
    agentMetrics,
    pendingAppsCount,
    tickets,
    isLoading,
    isRefreshing,
    onRefresh,
    reloadTickets: refetchConversations,
    landlordTenants: Array.isArray(landlordTenantsRes?.data) ? landlordTenantsRes.data : [],
    myProperties: Array.isArray(myProperties) ? myProperties : [],
  };
}
