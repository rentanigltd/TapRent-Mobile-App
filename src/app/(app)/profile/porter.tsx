import {
  DocumentVaultList,
  LandlordMetricsCard,
  PorterHeroCard,
  PorterQuickActions,
  PorterTicketsList,
  TenantLeaseCard,
} from '@/components/porter';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { usePorterHub } from '@/hooks/usePorterHub';
import {
  useAssignOfflineTenantMutation,
  useTerminateTenancyMutation,
} from '@/services/landlordApi';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const formatCurrencyPerYear = (priceVal: unknown, defaultText: string = 'Available'): string => {
  if (priceVal === undefined || priceVal === null || priceVal === '') {
    return defaultText;
  }
  if (typeof priceVal === 'number') {
    return isNaN(priceVal) ? defaultText : `₦${priceVal.toLocaleString()} / yr`;
  }
  const str = String(priceVal).trim();
  if (!str || str.toLowerCase() === 'nan' || str.includes('NaN')) {
    return defaultText;
  }
  if (str.startsWith('₦')) {
    const cleanStr = str.replace(/\s*\/\s*(yr|year|annum|month|mo).*$/i, '').trim();
    return `${cleanStr} / yr`;
  }
  const num = Number(str.replace(/[^0-9.]/g, ''));
  if (!isNaN(num) && num > 0) {
    return `₦${num.toLocaleString()} / yr`;
  }
  return str.includes('/ yr') ? str : `${str} / yr`;
};

interface TenancyRecordItem {
  tenancy_id?: string;
  id?: string;
  tenant_name?: string;
  tenant_phone?: string;
  tenant_email?: string;
  tenant_id?: string;
  property_title?: string;
  property_address?: string;
  unit_number?: string;
  rent_amount?: number | string;
  start_date?: string;
  end_date?: string;
  days_remaining?: number;
  property_id?: string;
}

interface PropertyRecordItem {
  id: string;
  title?: string;
  property_description?: string;
  apartment_specifications?: { unit_number?: string };
  address?: { area?: string };
  price?: number | string;
}

export default function PorterScreen() {
  const {
    router,
    toast,
    accountType,
    user,
    isTenant,
    isOwnerRole,
    activeTab,
    setActiveTab,
    leaseSummary,
    activeLeases,
    isLoadingTenancy,
    tenancyErrorInfo,
    retryTenancy,
    landlordMetrics,
    agentMetrics,
    pendingAppsCount,
    tickets,
    isLoading,
    isRefreshing,
    onRefresh,
    tenantRoster,
    tenantsErrorInfo,
    retryTenants,
    myProperties,
  } = usePorterHub();

  const [propertyViewFilter, setPropertyViewFilter] = useState<'Occupied' | 'Vacant'>('Occupied');

  // RTK Query Mutations
  const [terminateTenancy, { isLoading: isTerminating }] = useTerminateTenancyMutation();
  const [assignOfflineTenant, { isLoading: isAssigning }] = useAssignOfflineTenantMutation();

  // Modal States
  const [terminateModalVisible, setTerminateModalVisible] = useState(false);
  const [selectedTenancyToTerminate, setSelectedTenancyToTerminate] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [terminateReason, setTerminateReason] = useState('');

  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedTenancyToEdit, setSelectedTenancyToEdit] = useState<TenancyRecordItem | null>(null);
  const [editUnitNumber, setEditUnitNumber] = useState('');
  const [editRentAmount, setEditRentAmount] = useState('');

  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [selectedPropertyToAssign, setSelectedPropertyToAssign] = useState<PropertyRecordItem | null>(null);
  const [assignForm, setAssignForm] = useState(() => ({
    tenant_name: '',
    tenant_email: '',
    tenant_phone: '',
    unit_number: '1A',
    rent_amount: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  }));

  // Map vacant properties from real myProperties (properties with no active tenant)
  const occupiedPropertyIds = React.useMemo(() => {
    return new Set(
      tenantRoster
        .map((t) => t.propertyId)
        .filter((pid): pid is string => typeof pid === 'string' && pid.length > 0)
    );
  }, [tenantRoster]);

  const vacantProperties = React.useMemo(() => {
    return ((myProperties as PropertyRecordItem[]) || [])
      .filter((p) => !occupiedPropertyIds.has(p.id))
      .map((p) => ({
        rawItem: p,
        id: p.id,
        title: p.title || p.property_description || 'Property',
        unitNumber: p.apartment_specifications?.unit_number || p.address?.area || 'Vacant Unit',
        price: formatCurrencyPerYear(p.price, 'Available'),
        status: 'Vacant & Ready',
      }));
  }, [myProperties, occupiedPropertyIds]);

  // Handle Terminate Tenancy Submit
  const handleConfirmTerminate = async () => {
    if (!selectedTenancyToTerminate) return;
    try {
      await terminateTenancy({
        tenancy_id: selectedTenancyToTerminate.id,
        reason: terminateReason || 'Terminated by Landlord',
      }).unwrap();
      toast.success(`Tenancy for ${selectedTenancyToTerminate.name} terminated successfully.`);
      setTerminateModalVisible(false);
      setSelectedTenancyToTerminate(null);
      setTerminateReason('');
    } catch (err: any) {
      toast.error(err?.data?.message || err?.message || 'Failed to terminate tenancy.');
    }
  };

  // Handle Edit Tenancy Save
  const handleSaveEditTenancy = () => {
    toast.success(`Tenancy updated for ${selectedTenancyToEdit?.tenant_name || 'Tenant'}`);
    setEditModalVisible(false);
    setSelectedTenancyToEdit(null);
  };

  // Handle Assign Offline Tenant Submit
  const handleConfirmAssign = async () => {
    if (!selectedPropertyToAssign) return;
    if (!assignForm.tenant_name || !assignForm.tenant_email) {
      toast.error('Please enter tenant name and email.');
      return;
    }
    try {
      await assignOfflineTenant({
        property_id: selectedPropertyToAssign.id,
        body: {
          tenant_name: assignForm.tenant_name,
          email: assignForm.tenant_email,
          phone_number: assignForm.tenant_phone,
          start_date: assignForm.start_date,
          end_date: assignForm.end_date,
          rent_amount: String(assignForm.rent_amount || '500000'),
        },
      }).unwrap();
      toast.success(`Tenant ${assignForm.tenant_name} assigned successfully!`);
      setAssignModalVisible(false);
      setSelectedPropertyToAssign(null);
    } catch (err: any) {
      toast.error(err?.data?.message || err?.message || 'Failed to assign tenant.');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />

      {/* Architectural Calm Light Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>My Portal</Text>
        <TouchableOpacity
          onPress={() => toast.info('Manage Leases, Occupancies, Vacancies, and Legal Documents.')}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Portal help"
        >
          <Ionicons name="help-circle-outline" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={Palette.primary.darkGreen}
            colors={[Palette.primary.darkGreen]}
          />
        }
      >
        {/* Top Summary Banner */}
        <PorterHeroCard
          accountType={accountType}
          userName={user?.name}
          leaseSummary={leaseSummary}
          activeLeasesCount={activeLeases.length}
          landlordMetrics={landlordMetrics}
          agentMetrics={agentMetrics}
          ticketsCount={tickets.length}
        />

        {/* Tab Switcher */}
        <View style={styles.tabsContainer} accessibilityRole="tablist">
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'overview' && styles.tabBtnActive]}
            onPress={() => setActiveTab('overview')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityLabel="Overview"
            accessibilityState={{ selected: activeTab === 'overview' }}
          >
            <Text style={[styles.tabBtnText, activeTab === 'overview' && styles.tabBtnTextActive]}>
              Overview
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'tickets' && styles.tabBtnActive]}
            onPress={() => setActiveTab('tickets')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityLabel={
              (accountType === 'Landlord' || accountType === 'Agent')
                ? 'Ticket Review'
                : accountType === 'Service Provider'
                  ? 'Jobs'
                  : 'Tickets'
            }
            accessibilityState={{ selected: activeTab === 'tickets' }}
          >
            <Text style={[styles.tabBtnText, activeTab === 'tickets' && styles.tabBtnTextActive]}>
              {(accountType === 'Landlord' || accountType === 'Agent')
                ? 'Ticket Review'
                : accountType === 'Service Provider'
                  ? 'Jobs'
                  : 'Tickets'}
              {tickets.length > 0 ? ` (${tickets.length})` : ''}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'documents' && styles.tabBtnActive]}
            onPress={() => setActiveTab('documents')}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityLabel="Files and Vault"
            accessibilityState={{ selected: activeTab === 'documents' }}
          >
            <Text style={[styles.tabBtnText, activeTab === 'documents' && styles.tabBtnTextActive]}>
              Files &amp; Vault
            </Text>
          </TouchableOpacity>
        </View>

        {/* Loading Indicator */}
        {isLoading && !isRefreshing && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Syncing portal data...</Text>
          </View>
        )}

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <View style={styles.tabContent}>
            {isTenant && (
              activeLeases.length > 1 && !tenancyErrorInfo?.isErrorState ? (
                <View style={{ gap: SpacingScale.md }}>
                  <View style={styles.rosterHeaderRow}>
                    <View style={styles.rosterHeaderTitleCol}>
                      <Text style={styles.rosterCardTitle}>
                        Active Leases ({activeLeases.length})
                      </Text>
                      <Text style={styles.rosterCardSub}>
                        Your active residential and property leases
                      </Text>
                    </View>
                  </View>
                  {activeLeases.map((lease, idx) => (
                    <TenantLeaseCard
                      key={lease.tenancyId || `lease-${idx}`}
                      summary={lease}
                      pendingAppsCount={idx === 0 ? pendingAppsCount : 0}
                      isLoading={false}
                      errorInfo={null}
                      onRetry={retryTenancy}
                    />
                  ))}
                </View>
              ) : (
                <TenantLeaseCard
                  summary={leaseSummary}
                  pendingAppsCount={pendingAppsCount}
                  isLoading={isLoadingTenancy}
                  errorInfo={tenancyErrorInfo}
                  onRetry={retryTenancy}
                />
              )
            )}

            {isOwnerRole && (
              <>
                <LandlordMetricsCard metrics={landlordMetrics} />

                {/* Properties & Tenancy Roster Card */}
                <View style={styles.rosterCard}>
                  <View style={styles.rosterHeaderRow}>
                    <View style={styles.rosterHeaderTitleCol}>
                      <Text style={styles.rosterCardTitle}>Tenancy & Properties</Text>
                      <Text style={styles.rosterCardSub}>
                        Active occupied units and available listing vacancies
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.addTenantBtn}
                      activeOpacity={0.8}
                      onPress={() => router.push('/(app)/profile/add-tenant')}
                      accessibilityRole="button"
                      accessibilityLabel="Add Tenant"
                    >
                      <Ionicons name="person-add" size={14} color={Palette.neutrals.white} />
                      <Text style={styles.addTenantBtnText}>Add Tenant</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Filter Pills: Occupied vs Vacant */}
                  <View style={styles.filterPillsRow}>
                    <TouchableOpacity
                      style={[
                        styles.filterPill,
                        propertyViewFilter === 'Occupied' && styles.filterPillActive,
                      ]}
                      onPress={() => setPropertyViewFilter('Occupied')}
                      accessibilityRole="radio"
                      accessibilityLabel={`Occupied Properties (${tenantRoster.length})`}
                      accessibilityState={{ selected: propertyViewFilter === 'Occupied' }}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          propertyViewFilter === 'Occupied' && styles.filterPillTextActive,
                        ]}
                      >
                        Occupied ({tenantRoster.length})
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.filterPill,
                        propertyViewFilter === 'Vacant' && styles.filterPillActive,
                      ]}
                      onPress={() => setPropertyViewFilter('Vacant')}
                      accessibilityRole="radio"
                      accessibilityLabel={`Vacant Properties (${vacantProperties.length})`}
                      accessibilityState={{ selected: propertyViewFilter === 'Vacant' }}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          propertyViewFilter === 'Vacant' && styles.filterPillTextActive,
                        ]}
                      >
                        Vacant ({vacantProperties.length})
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {/* Occupied List: Tenant Roster with Management Toolbars */}
                  {propertyViewFilter === 'Occupied' && (
                    tenantsErrorInfo?.isErrorState ? (
                      <View style={styles.emptyRosterBox}>
                        <Ionicons
                          name={
                            tenantsErrorInfo.kind === 'forbidden'
                              ? 'lock-closed-outline'
                              : 'alert-circle-outline'
                          }
                          size={36}
                          color={
                            tenantsErrorInfo.kind === 'forbidden'
                              ? Palette.semantic.warning
                              : Palette.semantic.error
                          }
                        />
                        <Text style={styles.emptyRosterTitle}>{tenantsErrorInfo.title}</Text>
                        <Text style={styles.emptyRosterSubtitle}>{tenantsErrorInfo.message}</Text>
                        {tenantsErrorInfo.canRetry && (
                          <TouchableOpacity
                            style={[styles.addTenantBtn, { marginTop: SpacingScale.md }]}
                            activeOpacity={0.8}
                            onPress={retryTenants}
                            accessibilityRole="button"
                            accessibilityLabel="Retry loading tenant roster"
                          >
                            <Ionicons name="refresh-outline" size={14} color={Palette.neutrals.white} />
                            <Text style={styles.addTenantBtnText}>Retry</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    ) : tenantRoster.length > 0 ? (
                      <View style={styles.rosterList}>
                        {tenantRoster.map((tenant) => (
                          <View key={tenant.id} style={styles.tenantItemCard}>
                            <View style={styles.tenantItemHeader}>
                              <View style={styles.tenantAvatarCircle}>
                                <Ionicons name="person" size={16} color={Palette.primary.darkGreen} />
                              </View>
                              <View style={{ flex: 1 }}>
                                <Text style={styles.tenantName} numberOfLines={1}>
                                  {tenant.name}
                                </Text>
                                <Text style={styles.tenantPhone} numberOfLines={1}>
                                  {tenant.phone || tenant.email || 'Contact not provided'}
                                  {tenant.rentaId ? ` • ${tenant.rentaId.replace(/^RENTA/i, 'TAPRENT')}` : ''}
                                </Text>
                              </View>
                            </View>

                            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                              <View style={styles.tenancyStatusBadge}>
                                <Text style={styles.tenancyStatusBadgeText}>
                                  {tenant.tenancyStatusLabel}
                                </Text>
                              </View>
                              <View
                                style={[
                                  styles.paymentBadge,
                                  !tenant.isPaymentVerified
                                    ? styles.paymentBadgeNeutral
                                    : tenant.paymentStatusCode === 'paid'
                                      ? styles.paymentBadgePaid
                                      : styles.paymentBadgeDue,
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.paymentBadgeText,
                                    !tenant.isPaymentVerified
                                      ? styles.paymentBadgeTextNeutral
                                      : tenant.paymentStatusCode === 'paid'
                                        ? styles.paymentBadgeTextPaid
                                        : styles.paymentBadgeTextDue,
                                  ]}
                                >
                                  {tenant.paymentStatus}
                                </Text>
                              </View>
                            </View>

                            <View style={styles.unitMetaRow}>
                              <Ionicons name="business-outline" size={14} color={Palette.neutrals.ash} />
                              <Text style={[styles.unitMetaText, { flex: 1 }]} numberOfLines={2}>
                                {tenant.property} ({tenant.unitNumber})
                              </Text>
                            </View>

                            <View style={[styles.tenantFooterRow, { flexWrap: 'wrap', gap: 6 }]}>
                              <Text style={styles.tenantRentText}>{tenant.rentAmount}</Text>
                              <View style={{ alignItems: 'flex-end', flexShrink: 1 }}>
                                <Text style={styles.tenantLeasePeriod} numberOfLines={1}>
                                  {tenant.leasePeriod}
                                </Text>
                                <Text style={styles.tenantCountdownSub} numberOfLines={1}>
                                  {tenant.tenancyCountdownLabel}
                                </Text>
                              </View>
                            </View>

                            {/* Tenant Action Management Toolbar */}
                            <View style={styles.tenantActionToolbarWrapper}>
                              <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.tenantActionToolbar}
                              >
                                <TouchableOpacity
                                  style={styles.tenantActionBtn}
                                  activeOpacity={0.7}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Chat with ${tenant.name}`}
                                  onPress={() => {
                                    router.push({
                                      pathname: '/(app)/message/details',
                                      params: {
                                        recipientId: tenant.tenantId || tenant.phone || tenant.id,
                                        userName: tenant.name || 'Tenant',
                                        recipientName: tenant.name || 'Tenant',
                                      },
                                    });
                                  }}
                                >
                                  <Ionicons name="chatbubble-ellipses-outline" size={15} color={Palette.primary.darkGreen} />
                                  <Text style={styles.tenantActionText}>Chat</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={styles.tenantActionBtn}
                                  activeOpacity={0.7}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Invite ${tenant.name}`}
                                  onPress={() => router.push('/(app)/profile/tenant-invitations')}
                                >
                                  <Ionicons name="mail-outline" size={15} color={Palette.semantic.brandBlue} />
                                  <Text style={[styles.tenantActionText, { color: Palette.semantic.brandBlue }]}>Invite</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={styles.tenantActionBtn}
                                  activeOpacity={0.7}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Edit tenancy for ${tenant.name}`}
                                  onPress={() => {
                                    setSelectedTenancyToEdit(tenant.rawItem as TenancyRecordItem);
                                    setEditUnitNumber(tenant.unitNumber);
                                    setEditRentAmount(String(tenant.rawItem.rent_amount || ''));
                                    setEditModalVisible(true);
                                  }}
                                >
                                  <Ionicons name="create-outline" size={15} color={Palette.semantic.warning} />
                                  <Text style={[styles.tenantActionText, { color: Palette.semantic.warning }]}>Edit</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={styles.tenantActionBtn}
                                  activeOpacity={0.7}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Documents for ${tenant.name}`}
                                  onPress={() => router.push('/(app)/profile/portal?isExternal=true')}
                                >
                                  <Ionicons name="document-text-outline" size={15} color={Palette.primary.forestGreen} />
                                  <Text style={[styles.tenantActionText, { color: Palette.primary.forestGreen }]}>Docs</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={[styles.tenantActionBtn, styles.tenantActionBtnDanger]}
                                  activeOpacity={0.7}
                                  accessibilityRole="button"
                                  accessibilityLabel={`Terminate tenancy for ${tenant.name}`}
                                  onPress={() => {
                                    setSelectedTenancyToTerminate({ id: tenant.id, name: tenant.name });
                                    setTerminateReason('');
                                    setTerminateModalVisible(true);
                                  }}
                                >
                                  <Ionicons name="trash-outline" size={15} color={Palette.semantic.error} />
                                  <Text style={[styles.tenantActionText, { color: Palette.semantic.error }]}>Terminate</Text>
                                </TouchableOpacity>
                              </ScrollView>
                            </View>
                          </View>
                        ))}
                      </View>
                    ) : (
                      <View style={styles.emptyRosterBox}>
                        <Ionicons name="people-outline" size={38} color={Palette.neutrals.ash} />
                        <Text style={styles.emptyRosterTitle}>No occupied properties yet</Text>
                        <Text style={styles.emptyRosterSubtitle}>
                          Tenants linked to your properties will appear here once tenancy agreements are established.
                        </Text>
                        <TouchableOpacity
                          style={[styles.addTenantBtn, { marginTop: 12 }]}
                          activeOpacity={0.8}
                          onPress={() => router.push('/(app)/profile/add-tenant')}
                        >
                          <Ionicons name="person-add" size={14} color={Palette.neutrals.white} />
                          <Text style={styles.addTenantBtnText}>Add Occupied Property</Text>
                        </TouchableOpacity>
                      </View>
                    )
                  )}

                  {/* Vacant Properties List with Quick Assign Modal */}
                  {propertyViewFilter === 'Vacant' && (
                    vacantProperties.length > 0 ? (
                      <View style={styles.rosterList}>
                        {vacantProperties.map((prop) => (
                          <View key={prop.id} style={styles.vacantItemCard}>
                            <View style={styles.vacantHeaderRow}>
                              <View style={styles.vacantIconCircle}>
                                <Ionicons name="key-outline" size={16} color={Palette.semantic.brandBlue} />
                              </View>
                              <View style={{ flex: 1 }}>
                                <Text style={styles.vacantTitle}>{prop.title}</Text>
                                <Text style={styles.vacantUnit}>{prop.unitNumber}</Text>
                              </View>
                              <View style={styles.vacantBadge}>
                                <Text style={styles.vacantBadgeText}>{prop.status}</Text>
                              </View>
                            </View>

                            <View style={styles.vacantFooterRow}>
                              <Text style={styles.vacantPriceText}>{prop.price}</Text>
                              <TouchableOpacity
                                style={styles.assignTenantBtn}
                                activeOpacity={0.8}
                                onPress={() => {
                                  setSelectedPropertyToAssign(prop.rawItem);
                                  setAssignForm((prev) => ({
                                    ...prev,
                                    unit_number: prop.unitNumber !== 'Vacant Unit' ? prop.unitNumber : '1A',
                                  }));
                                  setAssignModalVisible(true);
                                }}
                              >
                                <Ionicons name="person-add-outline" size={13} color={Palette.neutrals.white} />
                                <Text style={styles.assignTenantBtnText}>Assign Tenant</Text>
                              </TouchableOpacity>
                            </View>
                          </View>
                        ))}
                      </View>
                    ) : (
                      <View style={styles.emptyRosterBox}>
                        <Ionicons name="home-outline" size={38} color={Palette.neutrals.ash} />
                        <Text style={styles.emptyRosterTitle}>No vacant properties available</Text>
                        <Text style={styles.emptyRosterSubtitle}>
                          Unassigned units from your property listings will appear here.
                        </Text>
                      </View>
                    )
                  )}
                </View>
              </>
            )}

            <PorterQuickActions
              accountType={accountType}
              onOpenVaultTab={() => setActiveTab('documents')}
            />
          </View>
        )}

        {/* Tab 2: Tickets */}
        {activeTab === 'tickets' && (
          <View style={styles.tabContent}>
            <PorterTicketsList
              tickets={tickets}
              landlordId={leaseSummary.landlordId}
              propertyAddress={leaseSummary.propertyAddress}
              accountType={accountType}
            />
          </View>
        )}

        {/* Tab 3: Documents & Vault */}
        {activeTab === 'documents' && (
          <View style={styles.tabContent}>
            <DocumentVaultList
              leaseSummary={leaseSummary}
              onOpenGeneratorPortal={() => router.push('/(app)/profile/portal' as any)}
            />
          </View>
        )}
      </ScrollView>

      {/* 1. TERMINATE TENANCY MODAL */}
      <Modal
        visible={terminateModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTerminateModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeaderRow}>
              <View style={styles.dangerIconCircle}>
                <Ionicons name="alert-circle-outline" size={22} color={Palette.semantic.error} />
              </View>
              <Text style={styles.modalTitle}>Terminate Tenancy</Text>
            </View>

            <Text style={styles.modalSubText}>
              Are you sure you want to end the active tenancy for{' '}
              <Text style={{ fontFamily: 'P700', color: Palette.neutrals.ink }}>
                {selectedTenancyToTerminate?.name}
              </Text>
              ? This action will archive the lease and release the unit back to vacant inventory.
            </Text>

            <Text style={styles.inputLabel}>Reason for Termination (Optional)</Text>
            <TextInput
              style={styles.modalTextInput}
              placeholder="e.g. Lease expired, Mutual agreement"
              placeholderTextColor={Palette.neutrals.ash}
              value={terminateReason}
              onChangeText={setTerminateReason}
            />

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setTerminateModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirmDangerBtn}
                onPress={handleConfirmTerminate}
                disabled={isTerminating}
              >
                {isTerminating ? (
                  <ActivityIndicator size="small" color={Palette.neutrals.white} />
                ) : (
                  <Text style={styles.modalConfirmText}>Confirm Termination</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 2. EDIT TENANCY MODAL */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeaderRow}>
              <Ionicons name="create-outline" size={22} color={Palette.primary.darkGreen} />
              <Text style={styles.modalTitle}>Edit Tenancy Details</Text>
            </View>

            <Text style={styles.modalSubText}>
              Update unit assignment or rent terms for{' '}
              <Text style={{ fontFamily: 'P700' }}>
                {selectedTenancyToEdit?.tenant_name || 'Tenant'}
              </Text>
            </Text>

            <Text style={styles.inputLabel}>Unit Number / Door Identifier</Text>
            <TextInput
              style={styles.modalTextInput}
              placeholder="e.g. Unit 4B"
              placeholderTextColor={Palette.neutrals.ash}
              value={editUnitNumber}
              onChangeText={setEditUnitNumber}
            />

            <Text style={styles.inputLabel}>Annual Rent Amount (₦)</Text>
            <TextInput
              style={styles.modalTextInput}
              placeholder="e.g. 1200000"
              keyboardType="numeric"
              placeholderTextColor={Palette.neutrals.ash}
              value={editRentAmount}
              onChangeText={setEditRentAmount}
            />

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirmPrimaryBtn}
                onPress={handleSaveEditTenancy}
              >
                <Text style={styles.modalConfirmText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 3. ASSIGN OFFLINE TENANT MODAL */}
      <Modal
        visible={assignModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAssignModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeaderRow}>
              <Ionicons name="person-add-outline" size={22} color={Palette.primary.darkGreen} />
              <Text style={styles.modalTitle}>Assign Tenant to Property</Text>
            </View>

            <Text style={styles.modalSubText}>
              Assign a tenant to{' '}
              <Text style={{ fontFamily: 'P700', color: Palette.neutrals.ink }}>
                {selectedPropertyToAssign?.title || 'Property'}
              </Text>
            </Text>

            <Text style={styles.inputLabel}>Tenant Full Name *</Text>
            <TextInput
              style={styles.modalTextInput}
              placeholder="e.g. Chinedu Okafor"
              placeholderTextColor={Palette.neutrals.ash}
              value={assignForm.tenant_name}
              onChangeText={(val) => setAssignForm((p) => ({ ...p, tenant_name: val }))}
            />

            <Text style={styles.inputLabel}>Tenant Email Address *</Text>
            <TextInput
              style={styles.modalTextInput}
              placeholder="e.g. chinedu@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={Palette.neutrals.ash}
              value={assignForm.tenant_email}
              onChangeText={(val) => setAssignForm((p) => ({ ...p, tenant_email: val }))}
            />

            <Text style={styles.inputLabel}>Phone Number</Text>
            <TextInput
              style={styles.modalTextInput}
              placeholder="e.g. +234 801 234 5678"
              keyboardType="phone-pad"
              placeholderTextColor={Palette.neutrals.ash}
              value={assignForm.tenant_phone}
              onChangeText={(val) => setAssignForm((p) => ({ ...p, tenant_phone: val }))}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Unit Number</Text>
                <TextInput
                  style={styles.modalTextInput}
                  placeholder="e.g. Flat 2"
                  placeholderTextColor={Palette.neutrals.ash}
                  value={assignForm.unit_number}
                  onChangeText={(val) => setAssignForm((p) => ({ ...p, unit_number: val }))}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>Rent (₦/yr)</Text>
                <TextInput
                  style={styles.modalTextInput}
                  placeholder="e.g. 850000"
                  keyboardType="numeric"
                  placeholderTextColor={Palette.neutrals.ash}
                  value={assignForm.rent_amount}
                  onChangeText={(val) => setAssignForm((p) => ({ ...p, rent_amount: val }))}
                />
              </View>
            </View>

            <View style={styles.modalFooterRow}>
              <TouchableOpacity
                style={styles.modalCancelBtn}
                onPress={() => setAssignModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalConfirmPrimaryBtn}
                onPress={handleConfirmAssign}
                disabled={isAssigning}
              >
                {isAssigning ? (
                  <ActivityIndicator size="small" color={Palette.neutrals.white} />
                ) : (
                  <Text style={styles.modalConfirmText}>Assign Tenant</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.base,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.base,
    flexGrow: 1,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: Surface.card,
    borderRadius: Radii.md,
    padding: 4,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.xs,
    borderRadius: Radii.sm,
  },
  tabBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  tabBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  tabBtnTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpacingScale.sm,
    paddingVertical: SpacingScale.sm,
  },
  loadingText: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
  },
  tabContent: {
    gap: SpacingScale.base,
  },
  rosterCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.base,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  rosterHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SpacingScale.md,
    gap: SpacingScale.sm,
  },
  rosterHeaderTitleCol: {
    flex: 1,
    marginRight: 4,
  },
  rosterCardTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  rosterCardSub: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  addTenantBtn: {
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
    flexShrink: 0,
  },
  addTenantBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  filterPillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.md,
  },
  filterPill: {
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  filterPillActive: {
    backgroundColor: Surface.tint,
    borderColor: Palette.primary.darkGreen,
  },
  filterPillText: {
    ...Typography.labelM,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  filterPillTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  rosterList: {
    gap: SpacingScale.md,
  },
  tenantItemCard: {
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  tenantItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  tenantAvatarCircle: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tenantName: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  tenantPhone: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  tenantBadgesCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  tenancyStatusBadge: {
    backgroundColor: Surface.tint,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  tenancyStatusBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  paymentBadge: {
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  paymentBadgeNeutral: {
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  paymentBadgePaid: {
    backgroundColor: Palette.semantic.successBg,
  },
  paymentBadgeDue: {
    backgroundColor: Palette.semantic.warningBg,
  },
  paymentBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
  },
  paymentBadgeTextNeutral: {
    color: Palette.neutrals.slate,
  },
  paymentBadgeTextPaid: {
    color: Palette.semantic.successGreen,
  },
  paymentBadgeTextDue: {
    color: Palette.semantic.warning,
  },
  tenantCountdownSub: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    marginTop: 1,
  },
  unitMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  unitMetaText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
  },
  tenantFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  tenantRentText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  tenantLeasePeriod: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  tenantActionToolbarWrapper: {
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
    paddingTop: SpacingScale.sm,
    marginTop: 2,
  },
  tenantActionToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    paddingRight: 4,
  },
  tenantActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 5,
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.sm,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    flexShrink: 0,
  },
  tenantActionBtnDanger: {
    borderColor: Palette.semantic.errorBorder,
    backgroundColor: Palette.semantic.errorLight,
  },
  tenantActionText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  vacantItemCard: {
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  vacantHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  vacantIconCircle: {
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    backgroundColor: Palette.semantic.infoLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vacantTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  vacantUnit: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  vacantBadge: {
    backgroundColor: Palette.semantic.infoLight,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  vacantBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.semantic.brandBlue,
  },
  vacantFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  vacantPriceText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  assignTenantBtn: {
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 5,
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
  },
  assignTenantBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  emptyRosterBox: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingVertical: SpacingScale['2xl'],
    paddingHorizontal: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpacingScale.sm,
  },
  emptyRosterTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginTop: 4,
    textAlign: 'center',
  },
  emptyRosterSubtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    maxWidth: 280,
  },

  /* MODAL STYLES */
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.lg,
  },
  modalContent: {
    width: '100%',
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  dangerIconCircle: {
    width: 38,
    height: 38,
    borderRadius: Radii.pill,
    backgroundColor: Palette.semantic.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  modalSubText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    lineHeight: 19,
  },
  inputLabel: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  modalTextInput: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: Radii.md,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
    backgroundColor: Surface.subtle,
  },
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.sm,
  },
  modalCancelBtn: {
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  modalCancelText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
  },
  modalConfirmDangerBtn: {
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.md,
    backgroundColor: Palette.semantic.error,
  },
  modalConfirmPrimaryBtn: {
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary.darkGreen,
  },
  modalConfirmText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
});
