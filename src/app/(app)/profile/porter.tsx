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
import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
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
              <LandlordMetricsCard metrics={landlordMetrics} />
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
});
