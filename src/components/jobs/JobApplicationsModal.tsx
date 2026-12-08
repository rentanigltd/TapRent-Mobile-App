import { ReviewForm } from '@/components/review/ReviewForm';
import { UserAvatar } from '@/utils/avatar';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectUser } from '@/features/auth/authSelectors';
import { useCreateConversationMutation } from '@/services/chatApi';
import {
  useAcceptProposalMutation,
  useGetJobApplicationsQuery,
  useRejectProposalMutation,
} from '@/services/jobsApi';
import { JobApplication, JobListing } from '@/types/job';
import { autoAddDirectoryId } from '@/utils/directoryStorage';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface JobApplicationsModalProps {
  visible: boolean;
  onClose: () => void;
  job: JobListing | null;
}

export function JobApplicationsModal({
  visible,
  onClose,
  job,
}: JobApplicationsModalProps) {
  const { toast } = useToast();
  const router = useRouter();
  const currentUser = useSelector(selectUser);
  const currentUserId = currentUser?.id;
  const isAuthorizedPoster = Boolean(
    job?.owner_id && currentUserId && job.owner_id === currentUserId
  );

  const [processingAppId, setProcessingAppId] = useState<string | null>(null);
  const [chattingAppId, setChattingAppId] = useState<string | null>(null);
  const [ratingTarget, setRatingTarget] = useState<{ id: string; name: string } | null>(null);

  const jobId = job?.id || '';
  const { data: applications, isLoading, refetch } = useGetJobApplicationsQuery(jobId, {
    skip: !jobId || !visible,
  });

  const [acceptProposal, { isLoading: isAccepting }] = useAcceptProposalMutation();
  const [rejectProposal, { isLoading: isRejecting }] = useRejectProposalMutation();
  const [createConversation] = useCreateConversationMutation();

  const handleChatWithApplicant = async (app: JobApplication) => {
    const recipientId = app.applicant_id || app.applicant?.id;
    if (!recipientId || chattingAppId) {
      toast.error('Service provider contact is unavailable.');
      return;
    }
    try {
      setChattingAppId(app.id);
      const res = await createConversation({
        recipient_id: recipientId,
        context_type: 'service_request',
        context_id: job?.id || app.id,
      }).unwrap();
      const convId = res?.data?.id || (res as any)?.id;
      if (convId) {
        onClose();
        router.push({
          pathname: '/(app)/message/details',
          params: {
            id: convId,
            userName: app.applicant?.full_name || 'Service Provider',
            userAvatar: app.applicant?.avatar_url || '',
            draftMessage: `Hello ${app.applicant?.full_name || ''}, regarding your proposal for "${job?.title || 'my job'}"...`,
          },
        } as any);
      } else {
        toast.error('Unable to open chat conversation.');
      }
    } catch (err: any) {
      toast.error(err?.data?.message || err?.message || 'Failed to start chat.');
    } finally {
      setChattingAppId(null);
    }
  };

  const handleAccept = async (app: JobApplication) => {
    if (processingAppId || isAccepting || isRejecting) return;
    if (!job?.owner_id || !currentUserId || job.owner_id !== currentUserId) {
      toast.error('Only the verified poster of this job can accept proposals.');
      return;
    }
    try {
      setProcessingAppId(app.id);
      await acceptProposal({ jobId, appId: app.id }).unwrap();

      // Only add awarded service provider to user's directory after confirmed backend success
      const artisanId = app.applicant_id || app.applicant?.id;
      if (artisanId && currentUserId) {
        await autoAddDirectoryId(currentUserId, artisanId);
      }

      toast.success(
        `Application accepted! ${app.applicant?.full_name || 'Artisan'} has been assigned to this job.`
      );
      refetch();
      onClose();
    } catch (err: any) {
      const msg = err?.data?.error || err?.data?.message || 'Failed to accept application.';
      toast.error(msg);
    } finally {
      setProcessingAppId(null);
    }
  };

  const handleReject = async (app: JobApplication) => {
    if (processingAppId || isAccepting || isRejecting) return;
    if (!job?.owner_id || !currentUserId || job.owner_id !== currentUserId) {
      toast.error('Only the verified poster of this job can reject proposals.');
      return;
    }
    try {
      setProcessingAppId(app.id);
      await rejectProposal({ jobId, appId: app.id }).unwrap();
      toast.info('Proposal rejected.');
      refetch();
    } catch (err: any) {
      const msg = err?.data?.error || err?.data?.message || 'Failed to reject application.';
      toast.error(msg);
    } finally {
      setProcessingAppId(null);
    }
  };

  if (!job) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Received Proposals</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                {job.title} ({applications?.length || 0} proposals)
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={Palette.neutrals.charcoal} />
            </TouchableOpacity>
          </View>

          {/* List Body */}
          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {isLoading ? (
              <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
                <Text style={styles.loadingText}>Loading submitted proposals...</Text>
              </View>
            ) : !applications || applications.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="documents-outline" size={40} color={Palette.neutrals.ash} />
                <Text style={styles.emptyTitle}>No Proposals Yet</Text>
                <Text style={styles.emptySub}>
                  Artisans in your local area will submit quotes shortly.
                </Text>
              </View>
            ) : (
              applications.map((app) => {
                const applicantName = app.applicant?.full_name || 'Service Provider';
                const isWinner = job.assigned_application_id === app.id || app.status === 'accepted';
                const isRejected = app.status === 'rejected';

                return (
                  <View
                    key={app.id}
                    style={[
                      styles.appCard,
                      isWinner && styles.appCardWinner,
                      isRejected && styles.appCardRejected,
                    ]}
                  >
                    {/* Header Row */}
                    <View style={styles.appHeaderRow}>
                      <UserAvatar name={applicantName} size={42} />
                      <View style={styles.applicantInfo}>
                        <Text style={styles.applicantName}>{applicantName}</Text>
                        <View style={styles.tagRow}>
                          <Ionicons name="star" size={12} color={Palette.accent.gold} />
                          <Text style={styles.tagText}>
                            {app.applicant?.rating ? `${app.applicant.rating.toFixed(1)} ★` : 'New Artisan'} •{' '}
                            {app.applicant?.completed_jobs_count || 0} jobs done
                          </Text>
                        </View>
                      </View>
                      <View style={styles.quoteBox}>
                        <Text style={styles.quoteAmount}>₦{app.proposed_amount.toLocaleString()}</Text>
                        <Text style={styles.quoteDuration}>{app.estimated_duration_days} day(s)</Text>
                      </View>
                    </View>

                    {/* Message Pitch */}
                    <Text style={styles.messageText}>&ldquo;{app.message}&rdquo;</Text>

                    {/* Actions Row */}
                    <View style={[styles.actionRow, { flexWrap: 'wrap' }]}>
                      {isWinner ? (
                        <>
                          <View style={styles.statusBadgeWinner}>
                            <Ionicons name="checkmark-circle" size={16} color={Palette.primary.darkGreen} />
                            <Text style={styles.statusBadgeTextWinner}>Assigned Winner</Text>
                          </View>

                          {isAuthorizedPoster && (
                            <TouchableOpacity
                              style={styles.rejectBtn}
                              onPress={() => void handleChatWithApplicant(app)}
                              disabled={Boolean(chattingAppId)}
                            >
                              {chattingAppId === app.id ? (
                                <ActivityIndicator color={Palette.primary.darkGreen} size="small" />
                              ) : (
                                <>
                                  <Ionicons name="chatbubble-ellipses-outline" size={15} color={Palette.primary.darkGreen} />
                                  <Text style={[styles.rejectBtnText, { color: Palette.primary.darkGreen }]}>Chat</Text>
                                </>
                              )}
                            </TouchableOpacity>
                          )}

                          {isAuthorizedPoster && job?.status === 'completed' && (
                            <TouchableOpacity
                              style={styles.acceptBtn}
                              onPress={() =>
                                setRatingTarget({
                                  id: app.applicant_id || app.applicant?.id || '',
                                  name: app.applicant?.full_name || 'Service Provider',
                                })
                              }
                            >
                              <Ionicons name="star-outline" size={15} color={Palette.neutrals.white} />
                              <Text style={styles.acceptBtnText}>Rate this service provider</Text>
                            </TouchableOpacity>
                          )}
                        </>
                      ) : isRejected ? (
                        <View style={styles.statusBadgeRejected}>
                          <Ionicons name="close-circle" size={16} color={Palette.semantic.error} />
                          <Text style={styles.statusBadgeTextRejected}>Rejected</Text>
                        </View>
                      ) : !isAuthorizedPoster ? (
                        <View style={styles.viewOnlyBadge}>
                          <Ionicons name="eye-outline" size={14} color={Palette.neutrals.ash} />
                          <Text style={styles.viewOnlyText}>
                            {!currentUserId
                              ? 'Sign in to Manage'
                              : !job?.owner_id
                              ? 'Owner Info Missing'
                              : 'Proposal Submitted'}
                          </Text>
                        </View>
                      ) : (
                        <>
                          <TouchableOpacity
                            style={styles.rejectBtn}
                            onPress={() => void handleChatWithApplicant(app)}
                            disabled={Boolean(chattingAppId) || isRejecting || isAccepting}
                          >
                            {chattingAppId === app.id ? (
                              <ActivityIndicator color={Palette.primary.darkGreen} size="small" />
                            ) : (
                              <>
                                <Ionicons name="chatbubble-ellipses-outline" size={15} color={Palette.primary.darkGreen} />
                                <Text style={[styles.rejectBtnText, { color: Palette.primary.darkGreen }]}>Chat</Text>
                              </>
                            )}
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.rejectBtn}
                            onPress={() => handleReject(app)}
                            disabled={isRejecting || isAccepting || Boolean(processingAppId)}
                          >
                            {processingAppId === app.id && isRejecting ? (
                              <ActivityIndicator color={Palette.semantic.error} size="small" />
                            ) : (
                              <Text style={styles.rejectBtnText}>Reject</Text>
                            )}
                          </TouchableOpacity>

                          <TouchableOpacity
                            style={styles.acceptBtn}
                            onPress={() => handleAccept(app)}
                            disabled={isAccepting || isRejecting || Boolean(processingAppId)}
                          >
                            {processingAppId === app.id && isAccepting ? (
                              <ActivityIndicator color={Palette.neutrals.white} size="small" />
                            ) : (
                              <>
                                <Ionicons name="checkmark" size={16} color={Palette.neutrals.white} />
                                <Text style={styles.acceptBtnText}>Hire & Assign</Text>
                              </>
                            )}
                          </TouchableOpacity>
                        </>
                      )}
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        </View>
      </View>

      {ratingTarget && (
        <ReviewForm
          visible={Boolean(ratingTarget)}
          onClose={() => setRatingTarget(null)}
          targetType="service_provider"
          targetId={ratingTarget.id}
        />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingTop: SpacingScale.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
  },
  title: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.charcoal,
  },
  subtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
    maxWidth: 240,
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    padding: SpacingScale.md,
  },
  loadingBox: {
    padding: SpacingScale.xl,
    alignItems: 'center',
  },
  loadingText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    marginTop: SpacingScale.sm,
  },
  emptyBox: {
    padding: SpacingScale.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.charcoal,
    marginTop: SpacingScale.sm,
  },
  emptySub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 4,
    textAlign: 'center',
  },
  appCard: {
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 16,
    padding: SpacingScale.md,
    marginBottom: SpacingScale.md,
    backgroundColor: Palette.neutrals.white,
  },
  appCardWinner: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
  },
  appCardRejected: {
    borderColor: Palette.neutrals.mist,
    opacity: 0.6,
  },
  appHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  applicantInfo: {
    flex: 1,
  },
  applicantName: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  tagText: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  quoteBox: {
    alignItems: 'flex-end',
  },
  quoteAmount: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.primary.darkGreen,
  },
  quoteDuration: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  messageText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ink,
    fontStyle: 'italic',
    marginTop: SpacingScale.sm,
    marginBottom: SpacingScale.sm,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  rejectBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  rejectBtnText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  acceptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    gap: 6,
  },
  acceptBtnText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.white,
  },
  statusBadgeWinner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusBadgeTextWinner: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  statusBadgeRejected: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusBadgeTextRejected: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.semantic.error,
  },
  viewOnlyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: Palette.neutrals.lightGrey,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
  },
  viewOnlyText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
});
