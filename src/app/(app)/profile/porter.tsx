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
  } = usePorterHub();

  const [propertyViewFilter, setPropertyViewFilter] = useState<'Occupied' | 'Vacant'>('Occupied');
  const [addTenantModalVisible, setAddTenantModalVisible] = useState(false);
  const [tenantInput, setTenantInput] = useState('');
  const [tenantProperty, setTenantProperty] = useState('Luxury 3-Bed Lekki (Unit 3A)');
  const [tenantRent, setTenantRent] = useState('₦2,500,000');
  const [tenantLeaseStart, setTenantLeaseStart] = useState('2026-11-01');
  const [tenantLeaseEnd, setTenantLeaseEnd] = useState('2027-10-31');

  const [tenantRoster, setTenantRoster] = useState([
    {
      id: 'ros-1',
      name: 'Michael Obi',
      phone: '+234 803 111 2233',
      rentaId: 'RENTA-8821',
      property: 'Luxury 3-Bedroom Flat, Lekki Phase 1',
      unitNumber: 'Unit 2A',
      rentAmount: '₦2,500,000 / yr',
      leasePeriod: '01 Jan 2026 – 31 Dec 2026',
      paymentStatus: 'Paid' as const,
    },
    {
      id: 'ros-2',
      name: 'Amina Yusuf',
      phone: '+234 812 444 9900',
      rentaId: 'RENTA-5542',
      property: 'Victoria Island Serviced Apartments',
      unitNumber: 'Unit 1B',
      rentAmount: '₦3,200,000 / yr',
      leasePeriod: '15 Mar 2026 – 14 Mar 2027',
      paymentStatus: 'Due in 18 days' as const,
    },
  ]);

  const vacantProperties = [
    {
      id: 'vac-1',
      title: 'Penthouse Suite, Bourdillon Ikoyi',
      unitNumber: 'Unit 3C',
      price: '₦8,000,000 / yr',
      status: 'Vacant & Ready',
    },
    {
      id: 'vac-2',
      title: 'Modern 2-Bedroom Studio, Ikeja GRA',
      unitNumber: 'Unit 5A',
      price: '₦2,000,000 / yr',
      status: 'Vacant & Ready',
    },
  ];

  const handleAddTenantSubmit = () => {
    if (!tenantInput.trim()) {
      toast.error('Please enter a phone number or Renta user ID');
      return;
    }
    const newEntry = {
      id: `ros-${Date.now()}`,
      name: `Tenant (${tenantInput.trim()})`,
      phone: tenantInput.trim(),
      rentaId: tenantInput.startsWith('RENTA-')
        ? tenantInput.trim()
        : `RENTA-${Math.floor(1000 + Math.random() * 9000)}`,
      property: tenantProperty,
      unitNumber: 'Unit 3A',
      rentAmount: tenantRent,
      leasePeriod: `${tenantLeaseStart} – ${tenantLeaseEnd}`,
      paymentStatus: 'Paid' as const,
    };
    setTenantRoster((prev) => [newEntry, ...prev]);
    setAddTenantModalVisible(false);
    setTenantInput('');
    toast.success(`Lease invitation sent to ${tenantInput.trim()}!`);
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
                                {tenant.phone} • {tenant.rentaId}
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
                  )}

                  {/* Vacant Properties List */}
                  {propertyViewFilter === 'Vacant' && (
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
});
