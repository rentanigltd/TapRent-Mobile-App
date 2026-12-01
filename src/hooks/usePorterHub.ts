import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { useGetConversationsQuery } from '@/services/chatApi';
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
import {
  canRoleAccessOwnerTenants,
  canRoleViewTenantActiveLease,
  ClassifiedTenancyError,
  classifyTenancyError,
  normalizeActiveTenancies,
  normalizeActiveTenancy,
  NormalizedOwnerTenantRecord,
  normalizeLandlordTenantsList,
} from '@/utils/tenancyNormalizer';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

export function usePorterHub() {
  const router = useRouter();
  const { toast } = useToast();
  const accountType = useSelector(selectAccountType) || 'Tenant';
  const user = useSelector(selectUser);
  const backendRole = user?.activeRole;

  const [activeTab, setActiveTab] = useState<'overview' | 'tickets' | 'documents'>('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Authoritative role guards (blocks unsupported legal_practitioner and cross-role queries)
  const isTenant = canRoleViewTenantActiveLease(accountType, backendRole);
  const isOwnerRole = canRoleAccessOwnerTenants(accountType, backendRole);
  const isLandlord = isOwnerRole && accountType === 'Landlord';
  const isAgent = isOwnerRole && accountType === 'Agent';

  // Backend conversations query (shared across supported roles)
  const {
    data: conversationsRes,
    isLoading: isLoadingConversations,
    refetch: refetchConversations,
  } = useGetConversationsQuery();

  // Tenant API queries (only run when authorized Tenant)
  const {
    data: activeTenancyRes,
    isLoading: isLoadingTenancy,
    isFetching: isFetchingTenancy,
    isError: isTenancyError,
    error: tenancyError,
    refetch: refetchTenancy,
  } = useGetActiveTenancyQuery(undefined, {
    skip: !isTenant,
    refetchOnMountOrArgChange: true,
  });

  const {
    data: tenantAppsRes,
    refetch: refetchTenantApps,
  } = useGetTenantApplicationsQuery(undefined, {
    skip: !isTenant,
    refetchOnMountOrArgChange: true,
  });

  // Landlord dashboard query (Landlord only)
  const {
    data: landlordDashboardRes,
    isLoading: isLoadingDashboard,
    refetch: refetchDashboard,
  } = useGetLandlordDashboardQuery(undefined, {
    skip: !isLandlord,
    refetchOnMountOrArgChange: true,
  });

  // Active tenants query (enabled for both authorized Landlord and Agent roles)
  const {
    data: landlordTenantsRes,
    isLoading: isLoadingTenants,
    isFetching: isFetchingTenants,
    isError: isTenantsError,
    error: tenantsError,
    refetch: refetchTenants,
  } = useGetLandlordTenantsQuery(undefined, {
    skip: !isOwnerRole,
    refetchOnMountOrArgChange: true,
  });

  const {
    data: landlordAppsRes,
    refetch: refetchLandlordApps,
  } = useGetLandlordApplicationsQuery(undefined, {
    skip: !isOwnerRole,
    refetchOnMountOrArgChange: true,
  });

  // My Properties (Landlord or Agent)
  const {
    data: myProperties,
    isLoading: isLoadingProperties,
    refetch: refetchProperties,
  } = useGetMyPropertiesQuery(undefined, {
    skip: !isOwnerRole,
    refetchOnMountOrArgChange: true,
  });

  // Map backend service request conversations to MaintenanceTicket objects
  const tickets: MaintenanceTicket[] = useMemo(() => {
    const rawData = conversationsRes?.data;
    let list: Record<string, any>[] = [];
    if (Array.isArray(rawData)) {
      list = rawData;
    } else if (rawData && typeof rawData === 'object') {
      if (Array.isArray((rawData as Record<string, any>).conversations)) {
        list = (rawData as Record<string, any>).conversations;
      } else if (Array.isArray((rawData as Record<string, any>).items)) {
        list = (rawData as Record<string, any>).items;
      }
    }

    const serviceConvs = list.filter((c) => c.context_type === 'service_request');

    return serviceConvs.map((c) => {
      const msg = c.last_message_preview || '';
      let tradeLabel = 'General Maintenance';
      const trade = 'general';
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
        assignedArtisan:
          c.recipient && c.recipient.role === 'service_provider'
            ? {
                name: c.recipient.full_name || 'Assigned Artisan',
                phone: c.recipient.phone_number || '',
                trade: tradeLabel,
              }
            : undefined,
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
        isOwnerRole && refetchTenants(),
        isOwnerRole && refetchLandlordApps(),
        isOwnerRole && refetchProperties(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }, [
    isTenant,
    isLandlord,
    isOwnerRole,
    refetchConversations,
    refetchTenancy,
    refetchTenantApps,
    refetchDashboard,
    refetchTenants,
    refetchLandlordApps,
    refetchProperties,
  ]);

  // Classify errors for Tenant Active Lease and Landlord/Agent Active Tenants
  const tenancyErrorInfo: ClassifiedTenancyError | null = useMemo(() => {
    if (!isTenant || !isTenancyError) {
      return null;
    }
    return classifyTenancyError(tenancyError, 'active_lease');
  }, [isTenant, isTenancyError, tenancyError]);

  const tenantsErrorInfo: ClassifiedTenancyError | null = useMemo(() => {
    if (!isOwnerRole || !isTenantsError) {
      return null;
    }
    return classifyTenancyError(tenantsError, 'owner_tenants');
  }, [isOwnerRole, isTenantsError, tenantsError]);

  // Tenant Active Leases normalization (supports multiple active leases via data.tenancies[])
  const activeLeases: PorterLeaseSummary[] = useMemo(() => {
    return normalizeActiveTenancies(activeTenancyRes, {
      accountType,
      backendRole,
      hasError: Boolean(tenancyErrorInfo?.isErrorState),
    });
  }, [activeTenancyRes, accountType, backendRole, tenancyErrorInfo]);

  const leaseSummary: PorterLeaseSummary = useMemo(() => {
    if (activeLeases.length > 0) {
      return activeLeases[0];
    }
    return normalizeActiveTenancy(activeTenancyRes, {
      accountType,
      backendRole,
      hasError: Boolean(tenancyErrorInfo?.isErrorState),
    });
  }, [activeLeases, activeTenancyRes, accountType, backendRole, tenancyErrorInfo]);

  // Landlord & Agent Active Tenants normalization (role-isolated, never fabricates IDs or Paid status)
  const tenantRoster: NormalizedOwnerTenantRecord[] = useMemo(() => {
    return normalizeLandlordTenantsList(landlordTenantsRes, {
      accountType,
      backendRole,
      hasError: isTenantsError,
    });
  }, [landlordTenantsRes, accountType, backendRole, isTenantsError]);

  const safeLandlordTenants = useMemo(() => {
    if (!isOwnerRole || isTenantsError || !Array.isArray(landlordTenantsRes?.data)) {
      return [];
    }
    return landlordTenantsRes.data;
  }, [isOwnerRole, isTenantsError, landlordTenantsRes]);

  const safeMyProperties = useMemo(() => {
    if (!isOwnerRole || !Array.isArray(myProperties)) {
      return [];
    }
    return myProperties;
  }, [isOwnerRole, myProperties]);

  // Landlord & Owner metrics computation
  const landlordMetrics: LandlordMetricsSummary = useMemo(() => {
    const dashboard = isLandlord ? landlordDashboardRes?.data : undefined;
    const totalProps = dashboard?.total_properties ?? safeMyProperties.length ?? 0;
    const activeTenants =
      dashboard?.active_tenancies ??
      tenantRoster.filter((t) => t.isActive).length ??
      0;
    const occupancy =
      totalProps > 0 ? Math.min(100, Math.round((activeTenants / totalProps) * 100)) : 0;
    const rev = dashboard?.total_revenue ?? 0;
    const pendingApps =
      dashboard?.pending_applications ??
      (isOwnerRole && Array.isArray(landlordAppsRes?.data)
        ? landlordAppsRes.data.filter((a) => a.status === 'pending').length
        : 0);

    return {
      totalProperties: totalProps,
      activeTenancies: activeTenants,
      occupancyRate: occupancy,
      totalRevenue: rev,
      pendingApplications: pendingApps,
      recentActivities:
        dashboard?.recent_activities?.map((act) => ({
          id: act.id,
          description: act.description,
          createdAt: act.created_at,
        })) || [],
    };
  }, [isLandlord, isOwnerRole, landlordDashboardRes, safeMyProperties, tenantRoster, landlordAppsRes]);

  // Agent metrics computation
  const agentMetrics: AgentMetricsSummary = useMemo(() => {
    const listingsCount = safeMyProperties.length ?? 0;
    const activeTenanciesCount = tenantRoster.filter((t) => t.isActive).length;
    const applicationsCount =
      isOwnerRole && Array.isArray(landlordAppsRes?.data)
        ? landlordAppsRes.data.filter((a) => a.status === 'pending').length
        : 0;

    return {
      listingsCount,
      activeTenancies: activeTenanciesCount,
      applicationsCount,
      pendingInspections: 0,
      estimatedCommission: '₦0',
    };
  }, [isOwnerRole, safeMyProperties, tenantRoster, landlordAppsRes]);

  const pendingAppsCount = useMemo(() => {
    if (!isTenant || !Array.isArray(tenantAppsRes?.data)) {
      return 0;
    }
    return tenantAppsRes.data.filter((a) => !a.status || a.status === 'pending').length;
  }, [isTenant, tenantAppsRes]);

  const isLoading =
    isLoadingConversations ||
    (isTenant && isLoadingTenancy) ||
    (isOwnerRole && (isLoadingTenants || isLoadingProperties)) ||
    (isLandlord && isLoadingDashboard);

  return {
    router,
    toast,
    accountType,
    user,
    isTenant,
    isLandlord,
    isAgent,
    isOwnerRole,
    activeTab,
    setActiveTab,
    leaseSummary,
    activeLeases,
    isLoadingTenancy: isTenant && (isLoadingTenancy || isFetchingTenancy),
    tenancyErrorInfo,
    retryTenancy: refetchTenancy,
    landlordMetrics,
    agentMetrics,
    pendingAppsCount,
    tickets,
    isLoading,
    isRefreshing,
    onRefresh,
    reloadTickets: refetchConversations,
    tenantRoster,
    isLoadingTenants: isOwnerRole && (isLoadingTenants || isFetchingTenants),
    tenantsErrorInfo,
    retryTenants: refetchTenants,
    landlordTenants: safeLandlordTenants,
    myProperties: safeMyProperties,
  };
}
