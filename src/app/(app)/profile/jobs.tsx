import { JobApplicationsModal } from '@/components/jobs/JobApplicationsModal';
import { JobAuditEventsModal } from '@/components/jobs/JobAuditEventsModal';
import { JobPlugPassModal } from '@/components/jobs/JobPlugPassModal';
import { formatServiceProviderCategoryLabel } from '@/constants/serviceProviderTaxonomy';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { StatusBar } from 'expo-status-bar';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { useGetEntitlementsQuery } from '@/services/billingApi';
import {
  useCreateConversationMutation,
  useGetConversationsQuery,
} from '@/services/chatApi';
import {
  useCancelJobMutation,
  useCloseApplicationsMutation,
  useCompleteJobMutation,
  useDeleteJobMutation,
  useGetMyPostedJobsQuery,
  useGetMySubmittedProposalsQuery,
  usePublishJobMutation,
  useStartJobMutation,
  useWithdrawProposalMutation,
} from '@/services/jobsApi';
import { JobApplication, JobListing, JobStatus } from '@/types/job';
import {
  formatJobDisplayTime,
  formatJobTimestamp,
  resolveJobApplicationCount,
} from '@/utils/jobFormatting';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react';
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
import { useSelector } from 'react-redux';

const CLIENT_STATUS_TABS: { label: string; value: string }[] = [
  { label: 'All', value: 'all' },
  { label: 'Published', value: 'published' },
  { label: 'In Progress', value: 'in_progress' },
  { label: 'Draft', value: 'draft' },
  { label: 'Completed', value: 'completed' },
  { label: 'Cancelled', value: 'cancelled' },
];

const ARTISAN_STATUS_TABS: { label: string; value: string }[] = [
  { label: 'All', value: 'all' },
  { label: 'Received', value: 'received' },
  { label: 'Pending', value: 'pending' },
  { label: 'Accepted', value: 'accepted' },
  { label: 'Rejected', value: 'rejected' },
  { label: 'Withdrawn', value: 'withdrawn' },
];

export default function MyJobsScreen() {
  const router = useRouter();
  const { modal } = useToast();
  const user = useSelector(selectUser);
  const accountType = useSelector(selectAccountType);
  const isArtisan = accountType === 'Service Provider';

  const [activeTab, setActiveTab] = useState<string>('all');
  const [selectedJobForApps, setSelectedJobForApps] = useState<JobListing | null>(null);
  const [selectedJobForAudit, setSelectedJobForAudit] = useState<JobListing | null>(null);
  const [viewingRequest, setViewingRequest] = useState<any | null>(null);
  const [passModalVisible, setPassModalVisible] = useState(false);
  const [requestStatuses, setRequestStatuses] = useState<Record<string, 'accepted' | 'rejected'>>({});

  // Entitlements query
  const { data: entitlements } = useGetEntitlementsQuery();
  const hasJobPlugAccess = React.useMemo(() => {
    return Boolean(
      entitlements?.some(
        (e) =>
          (e.service_code === 'job_plug' || e.service_code === 'prime_access') &&
          (e.has_access || e.status === 'active')
      )
    );
  }, [entitlements]);

  // Conversations query for direct service requests
  const { data: conversationsRes } = useGetConversationsQuery(undefined, {
    skip: !isArtisan,
  });

  const [createConversation] = useCreateConversationMutation();

  const receivedRequests = React.useMemo(() => {
    const raw = conversationsRes?.data;
    let list: any[] = [];
    if (Array.isArray(raw)) list = raw;
    else if (raw && Array.isArray(raw.conversations)) list = raw.conversations;
    else if (raw && Array.isArray(raw.items)) list = raw.items;

    // Exclude tenant->landlord maintenance tickets (context_id starting with 'tkt_') from Service Provider Direct Proposals
    const reqs = list.filter(
      (c: any) =>
        c.context_type === 'service_request' &&
        !String(c.context_id || '').startsWith('tkt_')
    );

    return reqs.map((c: any) => {
      const sender = c.participants?.find((p: any) => p.id !== user?.id) || c.other_participant || {};
      const localStatus = requestStatuses[c.id];
      return {
        id: c.id,
        recipientId: sender.id || c.sender_id || `usr_${c.id}`,
        senderName: sender.name || sender.full_name || 'Directory Client',
        senderAvatar: sender.avatar_url || '',
        preview: c.last_message_preview || 'Direct service request from Directory',
        dateStr: new Date(c.updated_at || c.created_at || Date.now()).toLocaleDateString(),
        status: localStatus || c.status || 'received',
      };
    });
  }, [conversationsRes, user?.id, requestStatuses]);

  // Complete / Cancel action modal states
  const [actionJob, setActionJob] = useState<JobListing | null>(null);
  const [actionType, setActionType] = useState<'complete' | 'cancel' | null>(null);
  const [actionNotes, setActionNotes] = useState('');

  // Client Query
  const queryStatus = activeTab === 'all' ? undefined : activeTab;
  const {
    data: clientJobs,
    isLoading: isClientLoading,
    isFetching: isClientFetching,
    refetch: refetchClientJobs,
  } = useGetMyPostedJobsQuery(queryStatus ? { status: queryStatus } : undefined, {
    skip: isArtisan,
  });

  // Artisan Query
  const {
    data: artisanProposals,
    isLoading: isArtisanLoading,
    isFetching: isArtisanFetching,
    refetch: refetchArtisanProposals,
  } = useGetMySubmittedProposalsQuery(undefined, {
    skip: !isArtisan,
  });

  const [publishJobMutation] = usePublishJobMutation();
  const [closeApplicationsMutation] = useCloseApplicationsMutation();
  const [startJobMutation] = useStartJobMutation();
  const [completeJobMutation, { isLoading: isCompleting }] = useCompleteJobMutation();
  const [cancelJobMutation, { isLoading: isCancelling }] = useCancelJobMutation();
  const [deleteJobMutation] = useDeleteJobMutation();
  const [withdrawProposalMutation] = useWithdrawProposalMutation();

  const isCurrentLoading = isArtisan ? isArtisanLoading : isClientLoading;
  const isCurrentFetching = isArtisan ? isArtisanFetching : isClientFetching;
  const handleRefetch = isArtisan ? refetchArtisanProposals : refetchClientJobs;

  // Auto-refresh when returning from post-job or detail screens
  useFocusEffect(
    useCallback(() => {
      if (!isArtisan) {
        refetchClientJobs();
      } else {
        refetchArtisanProposals();
      }
    }, [isArtisan, refetchClientJobs, refetchArtisanProposals])
  );

  // Client Job Handlers
  const handlePublish = async (job: JobListing) => {
    try {
      await publishJobMutation(job.id).unwrap();
      modal.success({
        title: 'Success',
        message: `"${job.title}" has been published! Local artisans can now view and apply.`,
      });
      refetchClientJobs();
    } catch (err: any) {
      modal.error({
        title: 'Error',
        message: err?.data?.error || err?.data?.message || 'Failed to publish job.',
      });
    }
  };

  const handleCloseApplications = (job: JobListing) => {
    modal.info({
      title: 'Close Applications',
      message: 'Stop accepting new proposals for this listing?',
      confirmLabel: 'Close Bids',
      cancelLabel: 'Keep Open',
      onConfirm: async () => {
        try {
          await closeApplicationsMutation(job.id).unwrap();
          modal.success({
            title: 'Success',
            message: 'Applications closed for this job.',
          });
          refetchClientJobs();
        } catch (err: any) {
          modal.error({
            title: 'Error',
            message: err?.data?.error || err?.data?.message || 'Failed to close applications.',
          });
        }
      },
    });
  };

  const handleStart = async (job: JobListing) => {
    try {
      await startJobMutation(job.id).unwrap();
      modal.success({
        title: 'Success',
        message: 'Job status moved to In Progress. Artisan can now begin work.',
      });
      refetchClientJobs();
    } catch (err: any) {
      modal.error({
        title: 'Error',
        message: err?.data?.error || err?.data?.message || 'Failed to start job.',
      });
    }
  };

  const handleDelete = (job: JobListing) => {
    modal.info({
      title: 'Delete Draft',
      message: `Are you sure you want to permanently delete draft "${job.title}"?`,
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          await deleteJobMutation(job.id).unwrap();
          modal.success({
            title: 'Success',
            message: 'Draft job listing deleted.',
          });
          refetchClientJobs();
        } catch (err: any) {
          modal.error({
            title: 'Error',
            message: err?.data?.error || err?.data?.message || 'Failed to delete draft job.',
          });
        }
      },
    });
  };

  const submitCompleteOrCancel = async () => {
    if (!actionJob || !actionType) return;

    if (actionType === 'complete') {
      try {
        await completeJobMutation({
          id: actionJob.id,
          body: { notes: actionNotes.trim() || 'Work completed and verified.' },
        }).unwrap();

        modal.success({
          title: 'Success',
          message: 'Job marked as completed successfully!',
        });
        setActionJob(null);
        setActionType(null);
        setActionNotes('');
        refetchClientJobs();
      } catch (err: any) {
        modal.error({
          title: 'Error',
          message: err?.data?.error || err?.data?.message || 'Failed to complete job.',
        });
      }
    } else if (actionType === 'cancel') {
      if (!actionNotes.trim()) {
        modal.error({
          title: 'Cancellation Reason Required',
          message: 'Please provide a reason for cancelling this job.',
        });
        return;
      }

      try {
        await cancelJobMutation({
          id: actionJob.id,
          body: { reason: actionNotes.trim() },
        }).unwrap();

        modal.success({
          title: 'Success',
          message: 'Job cancelled successfully.',
        });
        setActionJob(null);
        setActionType(null);
        setActionNotes('');
        refetchClientJobs();
      } catch (err: any) {
        modal.error({
          title: 'Error',
          message: err?.data?.error || err?.data?.message || 'Failed to cancel job.',
        });
      }
    }
  };

  // Artisan Proposal Handlers
  const handleWithdrawProposal = (prop: JobApplication) => {
    modal.info({
      title: 'Withdraw Proposal',
      message: 'Are you sure you want to withdraw this quote proposal?',
      confirmLabel: 'Withdraw',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          await withdrawProposalMutation({
            jobId: prop.job_id,
            appId: prop.id,
          }).unwrap();

          modal.success({
            title: 'Success',
            message: 'Proposal withdrawn successfully.',
          });
          refetchArtisanProposals();
        } catch (err: any) {
          modal.error({
            title: 'Error',
            message: err?.data?.error || err?.data?.message || 'Failed to withdraw proposal.',
          });
        }
      },
    });
  };

  // Handlers for Received Direct Requests
  const handleAcceptReceivedRequest = async (req: any) => {
    try {
      await createConversation({
        recipient_id: req.recipientId,
        context_type: 'service_request',
        context_id: req.id,
        initial_message: `✅ Service Request Accepted! ${user?.name || 'The Artisan'} has accepted your direct service request.`,
      }).unwrap();

      setRequestStatuses((prev) => ({ ...prev, [req.id]: 'accepted' }));
      modal.success({
        title: 'Request Accepted',
        message: `${req.senderName} has been notified that you accepted their request!`,
      });
    } catch (err: any) {
      modal.error({
        title: 'Action Failed',
        message: err?.data?.message || err?.message || 'Failed to accept request.',
      });
    }
  };

  const handleRejectReceivedRequest = async (req: any) => {
    try {
      await createConversation({
        recipient_id: req.recipientId,
        context_type: 'service_request',
        context_id: req.id,
        initial_message: `❌ Service Request Declined: ${user?.name || 'The Artisan'} is currently unavailable for this request.`,
      }).unwrap();

      setRequestStatuses((prev) => ({ ...prev, [req.id]: 'rejected' }));
      modal.info({
        title: 'Request Declined',
        message: `${req.senderName} has been notified of your decision.`,
      });
    } catch (err: any) {
      modal.error({
        title: 'Action Failed',
        message: err?.data?.message || err?.message || 'Failed to decline request.',
      });
    }
  };

  const getStatusColor = (status: JobStatus | string) => {
    switch (status) {
      case 'published':
      case 'accepted':
        return { bg: Surface.tint, text: Palette.primary.darkGreen, label: status === 'accepted' ? 'Accepted' : 'Published' };
      case 'in_progress':
      case 'pending':
        return { bg: Palette.semantic.infoLight, text: Palette.semantic.info, label: status === 'pending' ? 'Pending Review' : 'In Progress' };
      case 'completed':
        return { bg: Palette.semantic.successBg, text: Palette.semantic.successGreen, label: 'Completed' };
      case 'cancelled':
      case 'rejected':
        return { bg: Palette.semantic.errorBg, text: Palette.semantic.error, label: status === 'rejected' ? 'Rejected' : 'Cancelled' };
      case 'withdrawn':
        return { bg: Surface.subtle, text: Palette.neutrals.ash, label: 'Withdrawn' };
      case 'applications_closed':
        return { bg: Palette.semantic.warningBg, text: Palette.semantic.warning, label: 'Bids Closed' };
      default:
        return { bg: Surface.subtle, text: Palette.neutrals.charcoal, label: 'Draft' };
    }
  };

  const [searchQuery, setSearchQuery] = useState('');

  const displayedClientJobs = useMemo(() => {
    if (!clientJobs) return [];
    if (!searchQuery.trim()) return clientJobs;
    const q = searchQuery.toLowerCase().trim();
    return clientJobs.filter((j) => {
      const title = (j.title || '').toLowerCase();
      const category = (j.category || '').toLowerCase();
      const city = (j.city || '').toLowerCase();
      const state = (j.state || '').toLowerCase();
      const description = (j.description || '').toLowerCase();
      return title.includes(q) || category.includes(q) || city.includes(q) || state.includes(q) || description.includes(q);
    });
  }, [clientJobs, searchQuery]);

  const filteredProposals = useMemo(() => {
    if (!artisanProposals) return [];
    let list = artisanProposals.filter((p) => (activeTab === 'all' ? true : p.status === activeTab));
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter((p) => {
        const title = (p.job_title || (p.job as any)?.title || '').toLowerCase();
        const category = (p.job_category || (p.job as any)?.category || '').toLowerCase();
        const message = (p.message || '').toLowerCase();
        return title.includes(q) || category.includes(q) || message.includes(q);
      });
    }
    return list;
  }, [artisanProposals, activeTab, searchQuery]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {isArtisan ? 'My Proposals' : 'My Jobs'}
        </Text>
        {!isArtisan ? (
          <TouchableOpacity
            onPress={() => router.push('/(app)/profile/post-job' as any)}
            style={styles.postBtn}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Post a new job"
          >
            <Ionicons name="add" size={18} color={Palette.primary.darkGreen} />
            <Text style={styles.postBtnText}>Post Job</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={() => router.push('/(app)/(tabs)')}
            style={styles.postBtn}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Find jobs"
          >
            <Ionicons name="search" size={16} color={Palette.primary.darkGreen} />
            <Text style={styles.postBtnText}>Find Jobs</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filter Tabs */}
      <View style={styles.tabsWrapper}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsScroll}>
          {(isArtisan ? ARTISAN_STATUS_TABS : CLIENT_STATUS_TABS).map((tab) => {
            const isActive = activeTab === tab.value;
            return (
              <TouchableOpacity
                key={tab.value}
                style={[styles.tabPill, isActive && styles.tabPillActive]}
                onPress={() => setActiveTab(tab.value)}
                activeOpacity={0.8}
                accessibilityRole="tab"
                accessibilityLabel={tab.label}
                accessibilityState={{ selected: isActive }}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Search Input for Posted Jobs & Proposals */}
      <View style={styles.searchBarWrapper}>
        <Ionicons name="search-outline" size={18} color={Palette.neutrals.ash} style={{ marginRight: 8 }} />
        <TextInput
          style={styles.searchInput}
          placeholder={isArtisan ? "Search my proposals..." : "Search my posted jobs..."}
          placeholderTextColor={Palette.neutrals.ash}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery ? (
          <TouchableOpacity
            onPress={() => setSearchQuery('')}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <Ionicons name="close-circle" size={18} color={Palette.neutrals.ash} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Main Content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isCurrentFetching}
            onRefresh={handleRefetch}
            colors={[Palette.primary.darkGreen]}
            tintColor={Palette.primary.darkGreen}
          />
        }
      >
        {isCurrentLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Loading...</Text>
          </View>
        ) : isArtisan ? (
          /* Artisan Proposals & Received Requests View */
          activeTab === 'received' ? (
            !hasJobPlugAccess ? (
              <View style={styles.paywallLockedCard}>
                <View style={styles.paywallIconCircle}>
                  <Ionicons name="hammer" size={28} color={Palette.semantic.warning} />
                </View>
                <Text style={styles.paywallTitle}>Job-Plug Pass Required</Text>
                <Text style={styles.paywallSub}>
                  To view, review, and accept direct service requests sent to you from the Directory, an active Job-Plug Pass or proposals entitlement is required.
                </Text>
                <TouchableOpacity
                  style={styles.paywallCtaBtn}
                  activeOpacity={0.85}
                  onPress={() => setPassModalVisible(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Get Job-Plug Pass"
                >
                  <Ionicons name="key-outline" size={16} color={Palette.neutrals.white} />
                  <Text style={styles.paywallCtaBtnText}>Get Job-Plug Pass</Text>
                </TouchableOpacity>
              </View>
            ) : receivedRequests.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons name="mail-unread-outline" size={48} color={Palette.neutrals.ash} />
                <Text style={styles.emptyTitle}>No Received Requests</Text>
                <Text style={styles.emptySub}>
                  Direct service requests sent to you from clients in the Directory will appear here for your review.
                </Text>
              </View>
            ) : (
              receivedRequests.map((req) => (
                <View key={req.id} style={styles.jobCard}>
                  <View style={styles.cardHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <View style={styles.requesterAvatarCircle}>
                        <Ionicons name="person" size={16} color={Palette.primary.darkGreen} />
                      </View>
                      <Text style={styles.jobTitle}>{req.senderName}</Text>
                    </View>
                    <View
                      style={[
                        styles.statusBadge,
                        req.status === 'accepted'
                          ? { backgroundColor: Palette.semantic.successBg }
                          : req.status === 'rejected'
                            ? { backgroundColor: Palette.semantic.errorBg }
                            : { backgroundColor: Palette.semantic.warningBg },
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          req.status === 'accepted'
                            ? { color: Palette.semantic.successGreen }
                            : req.status === 'rejected'
                              ? { color: Palette.semantic.error }
                              : { color: Palette.semantic.warning },
                        ]}
                      >
                        {req.status === 'accepted'
                          ? 'Accepted'
                          : req.status === 'rejected'
                            ? 'Declined'
                            : 'Received Request'}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.jobDesc} numberOfLines={4}>
                    &quot;{req.preview}&quot;
                  </Text>

                  <Text style={styles.dateLabel}>Received: {req.dateStr}</Text>

                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={styles.outlineActionBtn}
                      activeOpacity={0.8}
                      onPress={() => setViewingRequest(req)}
                    >
                      <Ionicons name="eye-outline" size={14} color={Palette.primary.darkGreen} />
                      <Text style={[styles.outlineActionBtnText, { color: Palette.primary.darkGreen }]}>Details</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.outlineActionBtn}
                      activeOpacity={0.8}
                      onPress={() =>
                        router.push({
                          pathname: '/(app)/message/details',
                          params: { id: req.id, userName: req.senderName },
                        })
                      }
                    >
                      <Ionicons name="chatbubble-ellipses-outline" size={14} color={Palette.primary.darkGreen} />
                      <Text style={[styles.outlineActionBtnText, { color: Palette.primary.darkGreen }]}>Chat</Text>
                    </TouchableOpacity>

                    {req.status !== 'accepted' && req.status !== 'rejected' && (
                      <>
                        <TouchableOpacity
                          style={styles.deleteBtn}
                          activeOpacity={0.8}
                          onPress={() => handleRejectReceivedRequest(req)}
                        >
                          <Ionicons name="close-circle-outline" size={14} color={Palette.semantic.error} />
                          <Text style={styles.deleteBtnText}>Decline</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.primaryActionBtn}
                          activeOpacity={0.85}
                          onPress={() => handleAcceptReceivedRequest(req)}
                        >
                          <Ionicons name="checkmark-circle-outline" size={14} color={Palette.neutrals.white} />
                          <Text style={styles.primaryActionBtnText}>Accept</Text>
                        </TouchableOpacity>
                      </>
                    )}
                  </View>
                </View>
              ))
            )
          ) : filteredProposals.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="document-text-outline" size={48} color={Palette.neutrals.ash} />
              <Text style={styles.emptyTitle}>No Proposals Found</Text>
              <Text style={styles.emptySub}>
                {activeTab === 'all'
                  ? 'You have not submitted any proposals yet.'
                  : `No ${activeTab} proposals.`}
              </Text>
              <TouchableOpacity
                style={styles.emptyCta}
                activeOpacity={0.85}
                onPress={() => router.push('/(app)/(tabs)')}
              >
                <Ionicons name="construct-outline" size={18} color={Palette.neutrals.white} />
                <Text style={styles.emptyCtaText}>Browse Jobs</Text>
              </TouchableOpacity>
            </View>
          ) : (
            filteredProposals.map((prop) => {
              const statusConfig = getStatusColor(prop.status);
              const dateStr = formatJobTimestamp(prop.created_at);

              return (
                <View key={prop.id} style={styles.jobCard}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.dateLabel}>Submitted: {dateStr}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
                      <Text style={[styles.statusText, { color: statusConfig.text }]}>
                        {statusConfig.label}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.quoteHighlightBox}>
                    <Text style={styles.quoteHighlightLabel}>Proposed Fee:</Text>
                    <Text style={styles.quoteHighlightAmount}>₦{prop.proposed_amount?.toLocaleString()}</Text>
                    <Text style={styles.quoteHighlightDuration}>
                      Est. Duration: {prop.estimated_duration_days} days
                    </Text>
                  </View>

                  <Text style={styles.jobDesc} numberOfLines={3}>
                    &quot;{prop.message}&quot;
                  </Text>

                  <View style={styles.actionsRow}>
                    {prop.status === 'pending' && (
                      <TouchableOpacity
                        style={styles.deleteBtn}
                        activeOpacity={0.8}
                        onPress={() => handleWithdrawProposal(prop)}
                      >
                        <Ionicons name="arrow-undo-outline" size={14} color={Palette.semantic.error} />
                        <Text style={styles.deleteBtnText}>Withdraw</Text>
                      </TouchableOpacity>
                    )}

                    <TouchableOpacity
                      style={styles.primaryActionBtn}
                      activeOpacity={0.85}
                      onPress={() =>
                        router.push({
                          pathname: '/(app)/service-provider/job-details',
                          params: { id: prop.job_id },
                        })
                      }
                    >
                      <Ionicons name="eye-outline" size={14} color={Palette.neutrals.white} />
                      <Text style={styles.primaryActionBtnText}>View Details</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )
        ) : (
          /* Client Posted Jobs View */
          !displayedClientJobs || displayedClientJobs.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons name="briefcase-outline" size={48} color={Palette.neutrals.ash} />
              <Text style={styles.emptyTitle}>
                {searchQuery ? 'No Matching Jobs' : 'No Jobs Found'}
              </Text>
              <Text style={styles.emptySub}>
                {searchQuery
                  ? `No jobs match your search for "${searchQuery}".`
                  : activeTab === 'all'
                    ? 'You have not posted any jobs yet.'
                    : `No jobs currently in ${activeTab.replace('_', ' ')} status.`}
              </Text>
              <TouchableOpacity
                style={styles.emptyCta}
                activeOpacity={0.85}
                onPress={() => {
                  if (searchQuery) {
                    setSearchQuery('');
                  } else {
                    router.push('/(app)/profile/post-job' as any);
                  }
                }}
              >
                <Ionicons
                  name={searchQuery ? 'close-circle-outline' : 'add-circle-outline'}
                  size={18}
                  color={Palette.neutrals.white}
                />
                <Text style={styles.emptyCtaText}>
                  {searchQuery ? 'Clear Search' : 'Post a Job'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            displayedClientJobs.map((job) => {
              const statusConfig = getStatusColor(job.status);
              const budgetStr = job.budget_amount ? `₦${job.budget_amount.toLocaleString()}` : 'Negotiable';
              const locationStr = [job.city, job.state].filter(Boolean).join(', ') || 'Nigeria';
              const timeStr = formatJobDisplayTime(job);
              const appCount = resolveJobApplicationCount(job);

              return (
                <View key={job.id} style={styles.jobCard}>
                  {/* Header Row */}
                  <View style={styles.cardHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <View style={styles.categoryPill}>
                        <Text style={styles.categoryText}>
                          {formatServiceProviderCategoryLabel(job.category)}
                        </Text>
                      </View>
                      <Text style={styles.dateLabel}>{timeStr}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
                      <Text style={[styles.statusText, { color: statusConfig.text }]}>
                        {statusConfig.label}
                      </Text>
                    </View>
                  </View>

                  {/* Title & Description */}
                  <Text style={styles.jobTitle}>{job.title}</Text>
                  <Text style={styles.jobDesc} numberOfLines={2}>
                    {job.description}
                  </Text>

                  {/* Location & Budget */}
                  <View style={styles.metaRow}>
                    <View style={styles.metaItem}>
                      <Ionicons name="location-outline" size={14} color={Palette.neutrals.ash} />
                      <Text style={styles.metaText}>{locationStr}</Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Ionicons name="pricetag-outline" size={14} color={Palette.primary.darkGreen} />
                      <Text style={styles.metaBudgetText}>{budgetStr}</Text>
                    </View>
                  </View>

                  {/* Proposals & Audit Bar */}
                  <View style={styles.proposalsBar}>
                    <TouchableOpacity
                      style={styles.proposalsBtn}
                      activeOpacity={0.8}
                      onPress={() => setSelectedJobForApps(job)}
                    >
                      <Ionicons name="people-outline" size={16} color={Palette.primary.darkGreen} />
                      <Text style={styles.proposalsBtnText}>
                        {appCount !== null
                          ? `Review Proposals (${appCount})`
                          : 'Review Proposals'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.auditIconBtn}
                      activeOpacity={0.8}
                      onPress={() => setSelectedJobForAudit(job)}
                    >
                      <Ionicons name="time-outline" size={16} color={Palette.neutrals.charcoal} />
                      <Text style={styles.auditIconText}>Timeline</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Action Buttons based on status */}
                  <View style={styles.actionsRow}>
                    {job.status === 'draft' && (
                      <>
                        <TouchableOpacity
                          style={styles.deleteBtn}
                          activeOpacity={0.8}
                          onPress={() => handleDelete(job)}
                        >
                          <Ionicons name="trash-outline" size={14} color={Palette.semantic.error} />
                          <Text style={styles.deleteBtnText}>Delete</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.outlineActionBtn}
                          activeOpacity={0.8}
                          onPress={() => {
                            router.push({
                              pathname: '/(app)/profile/post-job',
                              params: {
                                id: job.id,
                                initialData: JSON.stringify(job),
                              },
                            } as any);
                          }}
                        >
                          <Ionicons name="create-outline" size={14} color={Palette.primary.darkGreen} />
                          <Text style={[styles.outlineActionBtnText, { color: Palette.primary.darkGreen }]}>Edit Draft</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.primaryActionBtn}
                          activeOpacity={0.85}
                          onPress={() => handlePublish(job)}
                        >
                          <Ionicons name="paper-plane-outline" size={14} color={Palette.neutrals.white} />
                          <Text style={styles.primaryActionBtnText}>Publish Job</Text>
                        </TouchableOpacity>
                      </>
                    )}

                    {job.status === 'published' && (
                      <>
                        <TouchableOpacity
                          style={styles.outlineActionBtn}
                          activeOpacity={0.8}
                          onPress={() => {
                            router.push({
                              pathname: '/(app)/profile/post-job',
                              params: {
                                id: job.id,
                                initialData: JSON.stringify(job),
                              },
                            } as any);
                          }}
                        >
                          <Ionicons name="create-outline" size={14} color={Palette.primary.darkGreen} />
                          <Text style={[styles.outlineActionBtnText, { color: Palette.primary.darkGreen }]}>Edit Job</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={styles.outlineActionBtn}
                          activeOpacity={0.8}
                          onPress={() => handleCloseApplications(job)}
                        >
                          <Ionicons name="lock-closed-outline" size={14} color={Palette.neutrals.charcoal} />
                          <Text style={styles.outlineActionBtnText}>Close Bids</Text>
                        </TouchableOpacity>
                      </>
                    )}

                    {job.status === 'in_progress' && (
                      <>
                        <TouchableOpacity
                          style={styles.outlineActionBtn}
                          activeOpacity={0.8}
                          onPress={() => handleStart(job)}
                        >
                          <Ionicons name="play-outline" size={14} color={Palette.primary.darkGreen} />
                          <Text style={[styles.outlineActionBtnText, { color: Palette.primary.darkGreen }]}>
                            Work Started
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={styles.completeBtn}
                          activeOpacity={0.85}
                          onPress={() => {
                            setActionJob(job);
                            setActionType('complete');
                            setActionNotes('');
                          }}
                        >
                          <Ionicons name="checkmark-done" size={14} color={Palette.neutrals.white} />
                          <Text style={styles.completeBtnText}>Mark Done</Text>
                        </TouchableOpacity>
                      </>
                    )}

                    {(job.status === 'published' || job.status === 'in_progress') && (
                      <TouchableOpacity
                        style={styles.cancelBtn}
                        activeOpacity={0.8}
                        onPress={() => {
                          setActionJob(job);
                          setActionType('cancel');
                          setActionNotes('');
                        }}
                      >
                        <Ionicons name="close-circle-outline" size={14} color={Palette.semantic.error} />
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })
          )
        )}
      </ScrollView>

      {/* Review Proposals Modal */}
      <JobApplicationsModal
        visible={Boolean(selectedJobForApps)}
        job={selectedJobForApps}
        onClose={() => {
          setSelectedJobForApps(null);
          refetchClientJobs();
        }}
      />

      {/* Audit Timeline Modal */}
      <JobAuditEventsModal
        visible={Boolean(selectedJobForAudit)}
        jobId={selectedJobForAudit?.id || ''}
        jobTitle={selectedJobForAudit?.title}
        onClose={() => setSelectedJobForAudit(null)}
      />

      {/* Complete or Cancel Dialog */}
      <Modal visible={Boolean(actionJob && actionType)} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>
              {actionType === 'complete' ? 'Mark Job as Completed' : 'Cancel Job Listing'}
            </Text>
            <Text style={styles.dialogSub}>
              {actionType === 'complete'
                ? 'Confirm that the artisan has completed the repair to your satisfaction.'
                : 'Please state the reason for cancelling this job (e.g. solved independently, duplicate).'}
            </Text>

            <TextInput
              style={styles.dialogInput}
              value={actionNotes}
              onChangeText={setActionNotes}
              multiline
              numberOfLines={3}
              placeholder={
                actionType === 'complete'
                  ? 'Completion notes (optional)...'
                  : 'Mandatory cancellation reason...'
              }
              placeholderTextColor={Palette.neutrals.ash}
            />

            <View style={styles.dialogBtnRow}>
              <TouchableOpacity
                style={styles.dialogCancelBtn}
                onPress={() => {
                  setActionJob(null);
                  setActionType(null);
                }}
                disabled={isCompleting || isCancelling}
              >
                <Text style={styles.dialogCancelText}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.dialogSubmitBtn,
                  actionType === 'complete'
                    ? { backgroundColor: Palette.primary.darkGreen }
                    : { backgroundColor: Palette.semantic.error },
                ]}
                onPress={submitCompleteOrCancel}
                disabled={isCompleting || isCancelling}
              >
                {isCompleting || isCancelling ? (
                  <ActivityIndicator size="small" color={Palette.neutrals.white} />
                ) : (
                  <Text style={styles.dialogSubmitText}>
                    {actionType === 'complete' ? 'Confirm Completion' : 'Confirm Cancellation'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* View Direct Service Request Details Modal */}
      <Modal visible={Boolean(viewingRequest)} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={[styles.dialogCard, { maxHeight: '80%' }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={styles.dialogTitle}>Service Request Scope</Text>
              <TouchableOpacity onPress={() => setViewingRequest(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={{ backgroundColor: Palette.primary.paleGreen, padding: 12, borderRadius: 12, marginBottom: 14 }}>
                <Text style={{ fontFamily: 'P700', fontSize: 15, color: Palette.primary.darkGreen }}>
                  {viewingRequest?.senderName}
                </Text>
                <Text style={{ fontFamily: 'P400', fontSize: 12, color: Palette.neutrals.ash, marginTop: 2 }}>
                  Received: {viewingRequest?.dateStr}
                </Text>
              </View>

              <Text style={{ fontFamily: 'P600', fontSize: 13, color: Palette.neutrals.ink, marginBottom: 6 }}>Request Details & Scope:</Text>
              <Text style={{ fontFamily: 'P400', fontSize: 14, color: Palette.neutrals.ink, lineHeight: 22, marginBottom: 16 }}>
                {viewingRequest?.preview}
              </Text>
            </ScrollView>

            <View style={styles.dialogBtnRow}>
              {viewingRequest?.status !== 'accepted' && viewingRequest?.status !== 'rejected' ? (
                <>
                  <TouchableOpacity
                    style={[styles.deleteBtn, { flex: 1, justifyContent: 'center' }]}
                    onPress={() => {
                      const req = viewingRequest;
                      setViewingRequest(null);
                      handleRejectReceivedRequest(req);
                    }}
                  >
                    <Ionicons name="close-circle-outline" size={16} color={Palette.semantic.error} />
                    <Text style={styles.deleteBtnText}>Decline</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.primaryActionBtn, { flex: 1, justifyContent: 'center' }]}
                    onPress={() => {
                      const req = viewingRequest;
                      setViewingRequest(null);
                      handleAcceptReceivedRequest(req);
                    }}
                  >
                    <Ionicons name="checkmark-circle-outline" size={16} color={Palette.neutrals.white} />
                    <Text style={styles.primaryActionBtnText}>Accept Request</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  style={[styles.dialogSubmitBtn, { flex: 1, backgroundColor: Palette.primary.darkGreen }]}
                  onPress={() => setViewingRequest(null)}
                >
                  <Text style={styles.dialogSubmitText}>Close</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* Job-Plug Pass Modal */}
      <JobPlugPassModal
        visible={passModalVisible}
        onClose={() => setPassModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  header: {
    minHeight: 56,
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  headerBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  postBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 36,
    gap: 4,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radii.pill,
  },
  postBtnText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  tabsWrapper: {
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  searchBarWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    backgroundColor: Surface.card,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    paddingVertical: 0,
  },
  tabsScroll: {
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    gap: 8,
  },
  tabPill: {
    minHeight: 36,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPillActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  tabText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  tabTextActive: {
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    flexGrow: 1,
    paddingBottom: 40,
  },
  centerBox: {
    paddingVertical: 60,
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  emptyCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 8,
    marginTop: 20,
  },
  emptyTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 8,
  },
  emptySub: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: 10,
  },
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radii.md,
    marginTop: 10,
  },
  emptyCtaText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  jobCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateLabel: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  categoryPill: {
    backgroundColor: Surface.tint,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  categoryText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radii.pill,
  },
  statusText: {
    fontFamily: 'P700',
    fontSize: 12,
  },
  jobTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  jobDesc: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    lineHeight: 19,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  metaBudgetText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  quoteHighlightBox: {
    backgroundColor: Surface.tint,
    borderRadius: Radii.md,
    padding: 10,
    gap: 2,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  quoteHighlightLabel: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  quoteHighlightAmount: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
  },
  quoteHighlightDuration: {
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  proposalsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Surface.tint,
    padding: 8,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    marginTop: 4,
  },
  proposalsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 36,
    gap: 6,
  },
  proposalsBtnText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  auditIconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 34,
    gap: 4,
    backgroundColor: Surface.card,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  auditIconText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 38,
    gap: 4,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.sm,
  },
  primaryActionBtnText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.white,
  },
  outlineActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 38,
    gap: 4,
    borderWidth: 1,
    borderColor: Surface.hairline,
    backgroundColor: Surface.subtle,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: Radii.sm,
  },
  outlineActionBtnText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  completeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 38,
    gap: 4,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.sm,
  },
  completeBtnText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.white,
  },
  cancelBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 38,
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  cancelBtnText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.semantic.error,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 38,
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  deleteBtnText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.semantic.error,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SpacingScale.lg,
  },
  dialogCard: {
    width: '100%',
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    gap: 10,
  },
  dialogTitle: {
    fontFamily: 'P700',
    fontSize: 17,
    color: Palette.neutrals.ink,
  },
  dialogSub: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    lineHeight: 19,
  },
  dialogInput: {
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: 12,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  dialogBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  dialogCancelBtn: {
    minHeight: TouchTarget.min,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialogCancelText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  dialogSubmitBtn: {
    minHeight: TouchTarget.min,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 130,
  },
  dialogSubmitText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  paywallLockedCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 10,
    marginTop: 10,
  },
  paywallIconCircle: {
    width: 56,
    height: 56,
    borderRadius: Radii.pill,
    backgroundColor: Palette.semantic.warningBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paywallTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  paywallSub: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 20,
  },
  paywallCtaBtn: {
    backgroundColor: Palette.primary.darkGreen,
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: Radii.md,
    marginTop: 6,
  },
  paywallCtaBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  requesterAvatarCircle: {
    width: 32,
    height: 32,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
