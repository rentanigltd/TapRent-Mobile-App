import { JobFeedFilterModal } from '@/components/home/sp-feed/job-feed-filter-modal';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useGetEntitlementsQuery } from '@/services/billingApi';
import { useGetJobsQuery } from '@/services/jobsApi';
import { useGetServiceProviderProfileQuery } from '@/services/serviceProviderApi';
import { JobListing } from '@/types/job';
import { UserAvatar } from '@/utils/avatar';
import {
  formatJobApplicationCountLabel,
  formatJobDisplayTime,
  resolveJobApplicationCount,
  resolveJobOwnerName,
} from '@/utils/jobFormatting';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { LocationPicker } from '@/components/ui/location-picker';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';

export interface ServiceJobItem {
  id: string;
  title: string;
  clientName: string;
  clientAvatar: string;
  timeAgo: string;
  location: string;
  priceRange: string;
}

function formatBudget(job: JobListing): string {
  if (job.budget_amount) return `₦${job.budget_amount.toLocaleString()}`;
  if (job.budget_min && job.budget_max) {
    return `₦${job.budget_min.toLocaleString()} - ₦${job.budget_max.toLocaleString()}`;
  }
  return 'Negotiable';
}

interface ServiceProviderJobFeedProps {
  onApplyJob?: (job: ServiceJobItem) => void;
}

export function ServiceProviderJobFeed({ onApplyJob }: ServiceProviderJobFeedProps) {
  const router = useRouter();
  const { toast, modal } = useToast();
  const { data: entitlements, isLoading: isLoadingEntitlements } = useGetEntitlementsQuery(
    undefined,
    { refetchOnMountOrArgChange: true }
  );
  const { data: spProfileRes, isLoading: isLoadingSpProfile } = useGetServiceProviderProfileQuery(
    undefined,
    { refetchOnMountOrArgChange: true }
  );

  const [devSimulateLocked, setDevSimulateLocked] = useState(false);

  const hasJobPlugAccess = useMemo(() => {
    const fromEntitlements = Boolean(
      entitlements?.some(
        (e) =>
          (e.service_code === 'job_plug' || e.service_code === 'prime_access') &&
          (e.has_access || e.status === 'active')
      )
    );
    const spData = spProfileRes?.data;
    const hasActiveTrial = Boolean(
      spData && typeof spData.trial_days_remaining === 'number' && spData.trial_days_remaining > 0
    );
    return fromEntitlements || hasActiveTrial;
  }, [entitlements, spProfileRes]);

  const effectiveHasJobPlugAccess =
    __DEV__ && devSimulateLocked ? false : hasJobPlugAccess;
  const isFeedLocked = !isLoadingEntitlements && !isLoadingSpProfile && !effectiveHasJobPlugAccess;

  const { data: jobs, isLoading, isFetching, refetch } = useGetJobsQuery({ status: 'published' });

  // Search & Filter State
  const [keyword, setKeyword] = useState('');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [jobAlertModalVisible, setJobAlertModalVisible] = useState(false);

  // Standard Location Pickers (Filter and Alert)
  const filterLocation = useLocationPicker('');
  const alertLocation = useLocationPicker('Lagos');

  const filterState = filterLocation.stateName;
  const filterLga = filterLocation.lga;
  const alertState = alertLocation.stateName;
  const alertLga = alertLocation.lga;

  // Filter criteria (City, Min Budget, Max Budget)
  const [filterCity, setFilterCity] = useState('');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');

  // Job Alert criteria
  const [alertProfession, setAlertProfession] = useState('Plumber / Pipe Fitter');
  const [alertCity, setAlertCity] = useState('');
  const [alertMinBudget, setAlertMinBudget] = useState('20,000');

  // Clear previously typed city whenever the selected state changes
  useEffect(() => {
    setAlertCity('');
  }, [alertState]);

  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const { height: windowHeight } = useWindowDimensions();

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!filterModalVisible && !jobAlertModalVisible) {
      setKeyboardHeight(0);
    }
  }, [filterModalVisible, jobAlertModalVisible]);

  const maxSheetHeight =
    keyboardHeight > 0
      ? Math.max(
        windowHeight -
        keyboardHeight -
        (Platform.OS === 'android' ? 24 : 44),
        260
      )
      : windowHeight * 0.85;

  // Filtered jobs calculation
  const jobList = Array.isArray(jobs) ? jobs : [];
  const filteredJobs = useMemo(() => {
    console.log('[ServiceProviderJobFeed] Calculating filtered jobs with state:', {
      filterState,
      filterLga,
      filterCity,
      minBudget,
      maxBudget,
      totalJobs: jobList.length,
    });

    return jobList.filter((job) => {
      if (!job) return false;

      // Keyword match
      if (keyword && keyword.trim()) {
        const query = keyword.toLowerCase().trim();
        const titleMatch = typeof job.title === 'string' && job.title.toLowerCase().includes(query);
        const descMatch = typeof job.description === 'string' && job.description.toLowerCase().includes(query);
        const catMatch = typeof (job as any).category === 'string' && (job as any).category.toLowerCase().includes(query);
        if (!titleMatch && !descMatch && !catMatch) return false;
      }

      // State match (safe string check prevents crash)
      if (filterState && filterState.trim()) {
        const targetState = filterState.trim().toLowerCase();
        const jState = typeof job.state === 'string' ? job.state.toLowerCase() : '';
        const jAddress = typeof job.address === 'string' ? job.address.toLowerCase() : '';
        const jCity = typeof job.city === 'string' ? job.city.toLowerCase() : '';
        if (!jState.includes(targetState) && !jAddress.includes(targetState) && !jCity.includes(targetState)) {
          return false;
        }
      }

      // LGA match (safe string check prevents crash)
      if (filterLga && filterLga.trim()) {
        const targetLga = filterLga.trim().toLowerCase();
        const jLga = typeof job.lga === 'string' ? job.lga.toLowerCase() : '';
        const jAddress = typeof job.address === 'string' ? job.address.toLowerCase() : '';
        if (!jLga.includes(targetLga) && !jAddress.includes(targetLga)) {
          return false;
        }
      }

      // City match
      if (filterCity && filterCity.trim()) {
        const targetCity = filterCity.trim().toLowerCase();
        const jCity = typeof job.city === 'string' ? job.city.toLowerCase() : '';
        const jAddress = typeof job.address === 'string' ? job.address.toLowerCase() : '';
        if (!jCity.includes(targetCity) && !jAddress.includes(targetCity)) {
          return false;
        }
      }

      // Budget min match
      if (minBudget && minBudget.trim()) {
        const minVal = parseFloat(minBudget.replace(/[^0-9]/g, ''));
        const jobVal = job.budget_amount || job.budget_max || 0;
        if (!isNaN(minVal) && minVal > 0 && jobVal < minVal) return false;
      }

      // Budget max match
      if (maxBudget && maxBudget.trim()) {
        const maxVal = parseFloat(maxBudget.replace(/[^0-9]/g, ''));
        const jobVal = job.budget_amount || job.budget_min || 0;
        if (!isNaN(maxVal) && maxVal > 0 && jobVal > maxVal) return false;
      }

      return true;
    });
  }, [jobList, keyword, filterState, filterLga, filterCity, minBudget, maxBudget]);

  const hasActiveFilters = Boolean(
    filterState.trim() ||
    filterLga.trim() ||
    filterCity.trim() ||
    minBudget.trim() ||
    maxBudget.trim()
  );

  const resetFilters = () => {
    console.log('[ServiceProviderJobFeed] Resetting all filters');
    filterLocation.setStateName('');
    filterLocation.setLga('');
    setFilterCity('');
    setMinBudget('');
    setMaxBudget('');
    setKeyword('');
  };

  const handleSaveJobAlert = () => {
    setJobAlertModalVisible(false);
    const locationLabel =
      [alertCity.trim(), alertState.trim()].filter(Boolean).join(', ') || 'your service area';
    modal.success({
      title: 'Location Job Alerts Active',
      message: `You will automatically receive push and in-app alerts whenever new ${alertProfession} jobs are published in ${locationLabel}.`,
    });
  };

  const handleNavigateToDetails = (job: JobListing) => {
    const item: ServiceJobItem = {
      id: job.id,
      title: job.title,
      clientName: resolveJobOwnerName(job, 'Client'),
      clientAvatar: job.owner?.avatar_url || '',
      location: [job.city, job.state].filter(Boolean).join(', ') || 'Nigeria',
      priceRange: formatBudget(job),
      timeAgo: formatJobDisplayTime(job),
    };

    if (onApplyJob) {
      onApplyJob(item);
    } else {
      router.push({
        pathname: '/(app)/service-provider/job-details',
        params: {
          id: job.id,
          ...(__DEV__ && devSimulateLocked ? { devLock: '1' } : {}),
        },
      });
    }
  };

  return (
    <View style={styles.container}>
      {/* Search & Filter Header Bar */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search jobs by trade, skills, keyword..."
            placeholderTextColor="#9CA3AF"
            value={keyword}
            onChangeText={setKeyword}
          />
          {keyword.length > 0 && (
            <TouchableOpacity onPress={() => setKeyword('')}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          style={[styles.filterIconBtn, hasActiveFilters && styles.filterIconBtnActive]}
          onPress={() => setFilterModalVisible(true)}
          activeOpacity={0.8}
        >
          <Ionicons
            name="options-outline"
            size={20}
            color={hasActiveFilters ? Palette.neutrals.white : Palette.primary.darkGreen}
          />
        </TouchableOpacity>
      </View>

      {/* Quick Action Chips Bar */}
      <View style={styles.chipsBar}>
        <TouchableOpacity
          style={styles.alertChip}
          onPress={() => setJobAlertModalVisible(true)}
          activeOpacity={0.8}
        >
          <Ionicons name="notifications" size={14} color="#D97706" />
          <Text style={styles.alertChipText}>Set Job Alert</Text>
        </TouchableOpacity>

        {__DEV__ && (
          <TouchableOpacity
            style={[
              styles.alertChip,
              devSimulateLocked
                ? { backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }
                : { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
            ]}
            onPress={() => setDevSimulateLocked((prev) => !prev)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={devSimulateLocked ? 'lock-open' : 'lock-closed'}
              size={13}
              color={devSimulateLocked ? '#047857' : '#DC2626'}
            />
            <Text
              style={[
                styles.alertChipText,
                { color: devSimulateLocked ? '#047857' : '#DC2626' },
              ]}
            >
              {devSimulateLocked ? 'DEV: Unlock' : 'DEV: Test Lock'}
            </Text>
          </TouchableOpacity>
        )}

        {hasActiveFilters && (
          <TouchableOpacity
            style={styles.resetChip}
            onPress={resetFilters}
            activeOpacity={0.8}
          >
            <Ionicons name="close" size={14} color="#EF4444" />
            <Text style={styles.resetChipText}>Clear Filters</Text>
          </TouchableOpacity>
        )}

        {filterState ? (
          <View style={styles.activeFilterChip}>
            <Text style={styles.activeFilterChipText}>{filterState}</Text>
          </View>
        ) : null}

        {minBudget || maxBudget ? (
          <View style={styles.activeFilterChip}>
            <Text style={styles.activeFilterChipText}>
              ₦{minBudget || '0'} - ₦{maxBudget || 'Any'}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Main Content List */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
          <Text style={styles.loadingText}>Loading available jobs...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            filteredJobs.length === 0 && styles.emptyContainer,
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={refetch}
              tintColor={Palette.primary.darkGreen}
              colors={[Palette.primary.darkGreen]}
            />
          }
        >
          {filteredJobs.length === 0 ? (
            <>
              <Ionicons name="construct-outline" size={48} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>
                {hasActiveFilters || keyword ? 'No Matching Jobs' : 'No Open Jobs Available'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {hasActiveFilters || keyword
                  ? 'Try widening your location or budget filters.'
                  : 'New client jobs will appear here as they are posted.'}
              </Text>
              {hasActiveFilters && (
                <TouchableOpacity style={styles.clearBtn} onPress={resetFilters}>
                  <Text style={styles.clearBtnText}>Reset Search Filters</Text>
                </TouchableOpacity>
              )}
            </>
          ) : (
            <>
              {isFeedLocked && (
                <View
                  style={{
                    backgroundColor: '#FFFBEB',
                    borderWidth: 1,
                    borderColor: '#FDE68A',
                    borderRadius: 14,
                    padding: 14,
                    marginBottom: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <Ionicons name="lock-closed" size={14} color="#B45309" />
                      <Text style={{ fontSize: 13, fontFamily: 'P700', color: '#92400E' }}>
                        Job Plug Pass Required
                      </Text>
                    </View>
                    <Text style={{ fontSize: 11, fontFamily: 'P400', color: '#92400E', lineHeight: 16 }}>
                      Client details, exact address, messaging &amp; quoting are locked until you activate Job Plug.
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={{
                      backgroundColor: Palette.primary.forestGreen,
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 9,
                    }}
                    activeOpacity={0.85}
                    onPress={() => router.push('/(app)/profile/premium' as any)}
                  >
                    <Text style={{ fontSize: 12, fontFamily: 'P600', color: Palette.neutrals.white }}>
                      Upgrade
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
              {filteredJobs.map((job) => {
                const clientName = isFeedLocked
                  ? 'Verified Client'
                  : resolveJobOwnerName(job, 'Verified Client');
                const clientAvatar = isFeedLocked ? '' : job.owner?.avatar_url || '';
                const timeAgo = formatJobDisplayTime(job);
                const applicationCount = resolveJobApplicationCount(job);
                const location = isFeedLocked
                  ? `${job.state || 'Nigeria'} • Address locked`
                  : [job.city, job.state].filter(Boolean).join(', ') || 'Nigeria';
                const budgetStr = formatBudget(job);

                return (
                  <TouchableOpacity
                    key={job.id}
                    style={styles.jobCard}
                    activeOpacity={0.88}
                    onPress={() => handleNavigateToDetails(job)}
                  >
                    {/* Card Top Header */}
                    <View style={styles.cardHeader}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <View style={styles.timeBadge}>
                          <Text style={styles.timeBadgeText}>{timeAgo}</Text>
                        </View>
                        {applicationCount !== null && (
                          <View style={styles.timeBadge}>
                            <Text style={styles.timeBadgeText}>
                              {formatJobApplicationCountLabel(job)}
                            </Text>
                          </View>
                        )}
                      </View>

                      <View style={styles.clientMeta}>
                        {isFeedLocked && (
                          <Ionicons name="lock-closed" size={12} color="#B45309" />
                        )}
                        <Text style={styles.clientName}>{clientName}</Text>
                        <UserAvatar name={clientName} avatarUrl={clientAvatar} size={28} />
                      </View>
                    </View>

                    {/* Job Title */}
                    <Text style={styles.jobTitle}>{job.title}</Text>

                    {/* Location & Price */}
                    <View style={styles.infoRow}>
                      <View style={styles.locationFlex}>
                        <Ionicons name="location-outline" size={14} color={Palette.neutrals.ash} />
                        <Text style={styles.locationText} numberOfLines={1}>
                          {location}
                        </Text>
                      </View>

                      <View style={styles.priceTagRow}>
                        <Ionicons name="pricetag-outline" size={14} color={Palette.primary.darkGreen} />
                        <Text style={styles.priceText}>{budgetStr}</Text>
                      </View>
                    </View>

                    {/* Action Row */}
                    <TouchableOpacity
                      style={[
                        styles.applyBtn,
                        isFeedLocked && { backgroundColor: '#1E293B' },
                      ]}
                      activeOpacity={0.85}
                      onPress={() => handleNavigateToDetails(job)}
                    >
                      {isFeedLocked && (
                        <Ionicons name="lock-closed" size={14} color={Palette.neutrals.white} />
                      )}
                      <Text style={styles.applyBtnText}>
                        {isFeedLocked ? 'Unlock to View & Quote' : 'View & Quote'}
                      </Text>
                      <Ionicons name="arrow-forward" size={16} color={Palette.neutrals.white} />
                    </TouchableOpacity>
                  </TouchableOpacity>
                );
              })}
            </>
          )}
        </ScrollView>
      )}

      {/* 1. SERVICE PROVIDER FILTER MODAL (No Property Types/Bedrooms) */}
      <JobFeedFilterModal
        visible={filterModalVisible}
        keyboardHeight={keyboardHeight}
        maxSheetHeight={maxSheetHeight}
        filterLocation={filterLocation}
        filterCity={filterCity}
        minBudget={minBudget}
        maxBudget={maxBudget}
        onCityChange={setFilterCity}
        onMinBudgetChange={setMinBudget}
        onMaxBudgetChange={setMaxBudget}
        onClose={() => {
          Keyboard.dismiss();
          setFilterModalVisible(false);
        }}
        onReset={() => {
          Keyboard.dismiss();
          resetFilters();
          setFilterModalVisible(false);
        }}
      />

      {/* 2. JOB ALERT MODAL (Profession based jobs, location, budget) */}
      <Modal
        visible={jobAlertModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          Keyboard.dismiss();
          setJobAlertModalVisible(false);
        }}
      >
        <TouchableOpacity
          style={[
            styles.modalOverlayCenter,
            Platform.OS === 'android' &&
            keyboardHeight > 0 && { paddingBottom: keyboardHeight },
          ]}
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
            setJobAlertModalVisible(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.keyboardContainerCenter}
          >
            <View
              style={[styles.alertModalCard, { maxHeight: maxSheetHeight }]}
              onStartShouldSetResponder={() => true}
            >
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.alertModalScrollContent}
              >
                <View style={styles.alertModalHeader}>
                  <View style={styles.alertBellIcon}>
                    <Ionicons name="notifications" size={24} color="#D97706" />
                  </View>
                  <Text style={styles.modalTitle}>Set Custom Job Alert</Text>
                  <Text style={styles.modalSubtitle}>
                    Get instantly notified when clients post jobs matching your trade and target location.
                  </Text>
                </View>

                <Text style={styles.fieldLabel}>Target Trade / Profession</Text>
                <TextInput
                  style={styles.inputField}
                  placeholder="e.g. Electrician, Carpenter, Painter..."
                  value={alertProfession}
                  onChangeText={setAlertProfession}
                />

                <View style={{ marginBottom: 12 }}>
                  <LocationPicker
                    label="Preferred State"
                    placeholder="Select State"
                    value={alertLocation.stateName}
                    options={alertLocation.statesList}
                    isLoading={alertLocation.isLoadingStates}
                    onSelect={alertLocation.handleStateSelect}
                  />
                </View>

                <View style={{ marginBottom: 12 }}>
                  <LocationPicker
                    label="Preferred LGA / Area"
                    placeholder="Select LGA"
                    value={alertLocation.lga}
                    options={alertLocation.lgasList}
                    isLoading={alertLocation.isLoadingLgas}
                    onSelect={alertLocation.setLga}
                  />
                </View>

                <Text style={styles.fieldLabel}>Minimum Target Budget (₦)</Text>
                <TextInput
                  style={styles.inputField}
                  placeholder="e.g. 20,000"
                  value={alertMinBudget}
                  onChangeText={setAlertMinBudget}
                  keyboardType="numeric"
                />

                <View style={styles.modalActionButtons}>
                  <TouchableOpacity
                    style={styles.resetModalBtn}
                    onPress={() => {
                      Keyboard.dismiss();
                      setJobAlertModalVisible(false);
                    }}
                  >
                    <Text style={styles.resetModalBtnText}>Cancel</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.saveAlertBtn}
                    onPress={() => {
                      Keyboard.dismiss();
                      handleSaveJobAlert();
                    }}
                  >
                    <Text style={styles.saveAlertBtnText}>Activate Job Alert</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  searchSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.sm,
    gap: 10,
  },
  searchBar: {
    flex: 1,
    height: 44,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  filterIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterIconBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  chipsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 8,
    gap: 8,
    flexWrap: 'wrap',
  },
  alertChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  alertChipText: {
    fontSize: 11,
    fontFamily: 'P700',
    color: '#92400E',
  },
  resetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  resetChipText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: '#EF4444',
  },
  activeFilterChip: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Palette.primary.darkGreen,
  },
  activeFilterChipText: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    gap: SpacingScale.md,
    paddingBottom: 90,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale['3xl'],
    gap: SpacingScale.sm,
  },
  loadingText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    marginTop: SpacingScale.xs,
  },
  emptyContainer: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
    gap: 8,
  },
  emptyTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 8,
  },
  emptySubtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  clearBtn: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Palette.primary.paleGreen,
  },
  clearBtnText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  jobCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeBadge: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  timeBadgeText: {
    fontFamily: 'P500',
    fontSize: 10,
    color: '#6B7280',
  },
  clientMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clientName: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
  },
  jobTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  locationFlex: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
    marginRight: 8,
  },
  locationText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: '#4B5563',
  },
  priceTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  priceText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  applyBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 10,
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 2,
  },
  applyBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  modalOverlayCenter: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  keyboardContainerCenter: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  alertModalCard: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: 20,
  },
  alertModalScrollContent: {
    gap: 12,
  },
  alertModalHeader: {
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  alertBellIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 17,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  modalSubtitle: {
    fontSize: 12,
    fontFamily: 'P400',
    color: '#6B7280',
    textAlign: 'center',
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  inputField: {
    height: 42,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    paddingHorizontal: 12,
    fontSize: 13,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  modalActionButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  resetModalBtn: {
    flex: 1,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetModalBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: '#4B5563',
  },
  saveAlertBtn: {
    flex: 1.5,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#D97706',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveAlertBtnText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
