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
    landlordTenants,
    myProperties,
  } = usePorterHub();

  const [propertyViewFilter, setPropertyViewFilter] = useState<'Occupied' | 'Vacant'>('Occupied');
  const [addTenantModalVisible, setAddTenantModalVisible] = useState(false);
  const [tenantInput, setTenantInput] = useState('');
  const [tenantProperty, setTenantProperty] = useState('');
  const [tenantRent, setTenantRent] = useState('');
  const [tenantLeaseStart, setTenantLeaseStart] = useState('');
  const [tenantLeaseEnd, setTenantLeaseEnd] = useState('');

  // Map real backend tenants from GET /landlord/tenants
  const tenantRoster = React.useMemo(() => {
    return ((landlordTenants as TenancyRecordItem[]) || []).map((t) => ({
      id: t.tenancy_id || t.id || `ten_${Math.random()}`,
      name: t.tenant_name || 'Tenant',
      phone: t.tenant_phone || '',
      rentaId: t.tenant_id ? `RENTA-${String(t.tenant_id).slice(0, 6)}` : '',
      property: t.property_title || t.property_address || 'Property',
      unitNumber: t.unit_number || 'Unit',
      rentAmount: formatCurrencyPerYear(t.rent_amount, 'Active Lease'),
      leasePeriod: t.start_date && t.end_date ? `${t.start_date} – ${t.end_date}` : 'Active',
      paymentStatus: (t.days_remaining !== undefined && t.days_remaining < 30 ? `Due in ${t.days_remaining} days` : 'Paid') as string,
    }));
  }, [landlordTenants]);

  // Map vacant properties from real myProperties (properties with no active tenant)
  const occupiedPropertyIds = React.useMemo(() => {
    return new Set(((landlordTenants as TenancyRecordItem[]) || []).map((t) => t.property_id));
  }, [landlordTenants]);

  const vacantProperties = React.useMemo(() => {
    return ((myProperties as PropertyRecordItem[]) || [])
      .filter((p) => !occupiedPropertyIds.has(p.id))
      .map((p) => ({
        id: p.id,
        title: p.title || p.property_description || 'Property',
        unitNumber: p.apartment_specifications?.unit_number || p.address?.area || 'Vacant Unit',
        price: formatCurrencyPerYear(p.price, 'Available'),
        status: 'Vacant & Ready',
      }));
  }, [myProperties, occupiedPropertyIds]);

  const handleAddTenantSubmit = () => {
    setAddTenantModalVisible(false);
    toast.info('Tenant invitation via phone number is currently pending backend contract support.');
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
          onPress={() => toast.info('Manage leases, requests, and documents in one place.')}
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
            {accountType === 'Tenant' && (
              <TenantLeaseCard
                summary={leaseSummary}
                pendingAppsCount={pendingAppsCount}
              />
            )}

            {(accountType === 'Landlord' || accountType === 'Agent') && (
              <>
                <LandlordMetricsCard metrics={landlordMetrics} />

                {/* Properties & Tenancy Roster Card */}
                <View style={styles.rosterCard}>
                  <View style={styles.rosterHeaderRow}>
                    <View>
                      <Text style={styles.rosterCardTitle}>Tenancy & Properties</Text>
                      <Text style={styles.rosterCardSub}>
                        Active roster and unit vacancies
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.addTenantBtn}
                      activeOpacity={0.8}
                      onPress={() => setAddTenantModalVisible(true)}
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

                  {/* Occupied List: Tenant Roster */}
                  {propertyViewFilter === 'Occupied' && (
                    tenantRoster.length > 0 ? (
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
                                  {tenant.phone}{tenant.rentaId ? ` • ${tenant.rentaId}` : ''}
                                </Text>
                              </View>
                              <View
                                style={[
                                  styles.paymentBadge,
                                  tenant.paymentStatus === 'Paid'
                                    ? styles.paymentBadgePaid
                                    : styles.paymentBadgeDue,
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.paymentBadgeText,
                                    tenant.paymentStatus === 'Paid'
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
                              <Text style={styles.unitMetaText}>
                                {tenant.property} ({tenant.unitNumber})
                              </Text>
                            </View>

                            <View style={styles.tenantFooterRow}>
                              <Text style={styles.tenantRentText}>{tenant.rentAmount}</Text>
                              <Text style={styles.tenantLeasePeriod}>{tenant.leasePeriod}</Text>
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
                      </View>
                    )
                  )}

                  {/* Vacant Properties List */}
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
                                onPress={() => {
                                  setTenantProperty(`${prop.title} (${prop.unitNumber})`);
                                  setAddTenantModalVisible(true);
                                }}
                              >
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
            <DocumentVaultList leaseSummary={leaseSummary} />
          </View>
        )}
      </ScrollView>

      {/* Add Tenant Modal */}
      <Modal
        visible={addTenantModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setAddTenantModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setAddTenantModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons name="person-add" size={20} color={Palette.primary.darkGreen} />
                <Text style={styles.modalTitle}>Add Tenant to Roster</Text>
              </View>
              <TouchableOpacity onPress={() => setAddTenantModalVisible(false)}>
                <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
              <Text style={styles.inputLabel}>Tenant Phone Number or Renta User ID</Text>
              <TextInput
                style={styles.textInput}
                value={tenantInput}
                onChangeText={setTenantInput}
                placeholder="e.g. +234 803 123 4567 or RENTA-1029"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.inputLabel}>Property & Unit</Text>
              <TextInput
                style={styles.textInput}
                value={tenantProperty}
                onChangeText={setTenantProperty}
                placeholder="e.g. Lekki Phase 1 (Unit 3A)"
                placeholderTextColor="#9CA3AF"
              />

              <Text style={styles.inputLabel}>Agreed Annual Rent (₦)</Text>
              <TextInput
                style={styles.textInput}
                value={tenantRent}
                onChangeText={setTenantRent}
                placeholder="e.g. ₦2,500,000"
                placeholderTextColor="#9CA3AF"
              />

              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Lease Start</Text>
                  <TextInput
                    style={styles.textInput}
                    value={tenantLeaseStart}
                    onChangeText={setTenantLeaseStart}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.inputLabel}>Lease End</Text>
                  <TextInput
                    style={styles.textInput}
                    value={tenantLeaseEnd}
                    onChangeText={setTenantLeaseEnd}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#9CA3AF"
                  />
                </View>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.modalSubmitBtn}
              onPress={handleAddTenantSubmit}
              activeOpacity={0.85}
            >
              <Text style={styles.modalSubmitBtnText}>Send Lease Invitation</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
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
    gap: 10,
  },
  tenantItemCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 6,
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
  paymentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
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
  paymentBadgeTextPaid: {
    color: '#15803D',
  },
  paymentBadgeTextDue: {
    color: '#B45309',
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
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  assignTenantBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    ...Typography.h4,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  inputLabel: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
    marginTop: 8,
    marginBottom: 4,
  },
  textInput: {
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...Typography.bodyS,
    color: Palette.neutrals.ink,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  modalSubmitBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  modalSubmitBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  emptyRosterBox: {
    backgroundColor: '#FFFFFF',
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
});
