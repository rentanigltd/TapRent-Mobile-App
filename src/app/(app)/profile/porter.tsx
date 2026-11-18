import {
  DocumentVaultList,
  LandlordMetricsCard,
  PorterHeroCard,
  PorterQuickActions,
  PorterTicketsList,
  TenantLeaseCard,
} from '@/components/porter';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { usePorterHub } from '@/hooks/usePorterHub';
import {
  useAssignOfflineTenantMutation,
  useTerminateTenancyMutation,
} from '@/services/landlordApi';
import Ionicons from '@react-native-vector-icons/ionicons';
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
  const [assignForm, setAssignForm] = useState({
    tenant_name: '',
    tenant_email: '',
    tenant_phone: '',
    unit_number: '1A',
    rent_amount: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  });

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
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Portal</Text>
        <TouchableOpacity
          onPress={() => toast.info('Manage Leases, Occupancies, Vacancies, and Legal Documents.')}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="help-circle-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView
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
          landlordMetrics={landlordMetrics}
          agentMetrics={agentMetrics}
          ticketsCount={tickets.length}
        />

        {/* Tab Switcher */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'overview' && styles.tabBtnActive]}
            onPress={() => setActiveTab('overview')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabBtnText, activeTab === 'overview' && styles.tabBtnTextActive]}>
              Overview
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tabBtn, activeTab === 'tickets' && styles.tabBtnActive]}
            onPress={() => setActiveTab('tickets')}
            activeOpacity={0.8}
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
          >
            <Text style={[styles.tabBtnText, activeTab === 'documents' && styles.tabBtnTextActive]}>
              Files & Vault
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
              <TenantLeaseCard
                summary={leaseSummary}
                pendingAppsCount={pendingAppsCount}
                isLoading={isLoadingTenancy}
                errorInfo={tenancyErrorInfo}
                onRetry={retryTenancy}
              />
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
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          propertyViewFilter === 'Occupied' && styles.filterPillTextActive,
                        ]}
                      >
                        Occupied Properties ({tenantRoster.length})
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.filterPill,
                        propertyViewFilter === 'Vacant' && styles.filterPillActive,
                      ]}
                      onPress={() => setPropertyViewFilter('Vacant')}
                    >
                      <Text
                        style={[
                          styles.filterPillText,
                          propertyViewFilter === 'Vacant' && styles.filterPillTextActive,
                        ]}
                      >
                        Vacant Properties ({vacantProperties.length})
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
                          color={tenantsErrorInfo.kind === 'forbidden' ? '#B45309' : '#DC2626'}
                        />
                        <Text style={styles.emptyRosterTitle}>{tenantsErrorInfo.title}</Text>
                        <Text style={styles.emptyRosterSubtitle}>{tenantsErrorInfo.message}</Text>
                        {tenantsErrorInfo.canRetry && (
                          <TouchableOpacity
                            style={[styles.addTenantBtn, { marginTop: 12 }]}
                            activeOpacity={0.8}
                            onPress={retryTenants}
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
                                <Text style={styles.tenantName}>{tenant.name}</Text>
                                <Text style={styles.tenantPhone}>
                                  {tenant.phone || tenant.email || 'Contact not provided'}
                                  {tenant.rentaId ? ` • ${tenant.rentaId.replace(/^RENTA/i, 'TAPRENT')}` : ''}
                                </Text>
                              </View>
                              <View style={styles.tenantBadgesCol}>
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
                            </View>

                            <View style={styles.unitMetaRow}>
                              <Ionicons name="business-outline" size={14} color={Palette.neutrals.ash} />
                              <Text style={styles.unitMetaText}>
                                {tenant.property} ({tenant.unitNumber})
                              </Text>
                            </View>

                            <View style={styles.tenantFooterRow}>
                              <Text style={styles.tenantRentText}>{tenant.rentAmount}</Text>
                              <View style={{ alignItems: 'flex-end' }}>
                                <Text style={styles.tenantLeasePeriod}>{tenant.leasePeriod}</Text>
                                <Text style={styles.tenantCountdownSub}>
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
                                  <Ionicons name="chatbubble-ellipses-outline" size={14} color={Palette.primary.darkGreen} />
                                  <Text style={styles.tenantActionText}>Chat</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={styles.tenantActionBtn}
                                  activeOpacity={0.7}
                                  onPress={() => router.push('/(app)/profile/tenant-invitations')}
                                >
                                  <Ionicons name="mail-outline" size={14} color="#2563EB" />
                                  <Text style={[styles.tenantActionText, { color: '#2563EB' }]}>Invite</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={styles.tenantActionBtn}
                                  activeOpacity={0.7}
                                  onPress={() => {
                                    setSelectedTenancyToEdit(tenant.rawItem as TenancyRecordItem);
                                    setEditUnitNumber(tenant.unitNumber);
                                    setEditRentAmount(String(tenant.rawItem.rent_amount || ''));
                                    setEditModalVisible(true);
                                  }}
                                >
                                  <Ionicons name="create-outline" size={14} color="#D97706" />
                                  <Text style={[styles.tenantActionText, { color: '#D97706' }]}>Edit</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={styles.tenantActionBtn}
                                  activeOpacity={0.7}
                                  onPress={() => router.push('/(app)/profile/portal?isExternal=true')}
                                >
                                  <Ionicons name="document-text-outline" size={14} color="#7C3AED" />
                                  <Text style={[styles.tenantActionText, { color: '#7C3AED' }]}>Docs</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                  style={[styles.tenantActionBtn, styles.tenantActionBtnDanger]}
                                  activeOpacity={0.7}
                                  onPress={() => {
                                    setSelectedTenancyToTerminate({ id: tenant.id, name: tenant.name });
                                    setTerminateReason('');
                                    setTerminateModalVisible(true);
                                  }}
                                >
                                  <Ionicons name="trash-outline" size={14} color="#DC2626" />
                                  <Text style={[styles.tenantActionText, { color: '#DC2626' }]}>Terminate</Text>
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
                                <Ionicons name="key-outline" size={16} color="#2563EB" />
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
                <Ionicons name="alert-circle-outline" size={22} color="#DC2626" />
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
                  <ActivityIndicator size="small" color="#FFFFFF" />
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
                  <ActivityIndicator size="small" color="#FFFFFF" />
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
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  tabBtnText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  tabBtnTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  loadingText: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
  },
  tabContent: {
    gap: SpacingScale.md,
  },
  rosterCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  rosterHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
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
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  addTenantBtn: {
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    flexShrink: 0,
  },
  addTenantBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  filterPillsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterPillActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  filterPillText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  filterPillTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  rosterList: {
    gap: 12,
  },
  tenantItemCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  tenantItemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  tenantAvatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tenantName: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  tenantPhone: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  tenantBadgesCol: {
    alignItems: 'flex-end',
    gap: 4,
  },
  tenancyStatusBadge: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  tenancyStatusBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 9,
    color: Palette.primary.darkGreen,
  },
  paymentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  paymentBadgeNeutral: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  paymentBadgePaid: {
    backgroundColor: '#DCFCE7',
  },
  paymentBadgeDue: {
    backgroundColor: '#FEF3C7',
  },
  paymentBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 10,
  },
  paymentBadgeTextNeutral: {
    color: '#4B5563',
    fontFamily: 'P600',
  },
  paymentBadgeTextPaid: {
    color: '#15803D',
  },
  paymentBadgeTextDue: {
    color: '#B45309',
  },
  tenantCountdownSub: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 10,
    color: Palette.neutrals.charcoal,
    marginTop: 1,
  },
  unitMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  unitMetaText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
  },
  tenantFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  tenantRentText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  tenantLeasePeriod: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  tenantActionToolbarWrapper: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 8,
    marginTop: 2,
  },
  tenantActionToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingRight: 4,
  },
  tenantActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexShrink: 0,
  },
  tenantActionBtnDanger: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  tenantActionText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  vacantItemCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  vacantHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  vacantIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vacantTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  vacantUnit: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  vacantBadge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  vacantBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: '#1D4ED8',
    fontSize: 10,
  },
  vacantFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  assignTenantBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  emptyRosterBox: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingVertical: 36,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyRosterTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  emptyRosterSubtitle: {
    ...Typography.caption,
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
    paddingHorizontal: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  dangerIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FEE2E2',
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
    lineHeight: 18,
  },
  inputLabel: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  modalTextInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
    backgroundColor: '#F9FAFB',
  },
  modalFooterRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  modalCancelText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
  modalConfirmDangerBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#DC2626',
  },
  modalConfirmPrimaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
  },
  modalConfirmText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
