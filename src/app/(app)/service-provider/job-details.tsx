import { JobPlugPassModal } from '@/components/jobs/JobPlugPassModal';
import {
  JobAppliedCard,
  JobClientCard,
  JobDetailsHeader,
  JobErrorState,
  JobLoadingState,
  JobLockedCard,
  JobOverviewCard,
  JobPaywallBanner,
  JobProposalForm,
  JobScopeCard,
} from '@/components/jobs/details';
import { SpacingScale, Surface } from '@/constants/theme';
import { useJobDetails } from '@/hooks/useJobDetails';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function JobDetailsScreen() {
  const {
    job,
    isJobLoading,
    isJobError,
    refetchJob,
    isApplied,
    appliedDate,
    proposedQuote,
    proposedNote,
    isSubmitting,
    isWithdrawing,
    isClaimingTrial,
    handleApplySubmit,
    handleRevokeApplication,
    handleClaimTrial,
    handleUpgradePlan,
    hasClaimedTrial,
    handleChatWithClient,
    handleGoBack,
    passModalVisible,
    setPassModalVisible,
  } = useJobDetails();

  const [quoteInput, setQuoteInput] = useState<string>('');
  const [durationInput, setDurationInput] = useState<string>('1');
  const [noteInput, setNoteInput] = useState<string>(
    'Available to inspect and complete work today. I will bring standard diagnostic equipment and tools.'
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={Surface.card}
        translucent={false}
      />

      {/* Header Bar */}
      <JobDetailsHeader
        onBack={handleGoBack}
        onChat={handleChatWithClient}
        isRedacted={job.isRedacted}
      />

      {isJobLoading ? (
        <JobLoadingState message="Loading job details..." />
      ) : isJobError ? (
        <JobErrorState onRetry={() => refetchJob()} />
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            {/* Paywall Redaction Notice (If Unclaimed Trial / Unsubscribed) */}
            {job.isRedacted && (
              <JobPaywallBanner
                isClaimingTrial={isClaimingTrial}
                onClaimTrial={handleClaimTrial}
                hasClaimedTrial={hasClaimedTrial}
                onUpgrade={handleUpgradePlan}
              />
            )}

            {/* Client Profile Card */}
            <JobClientCard
              clientName={job.clientName}
              clientAvatar={job.clientAvatar}
              clientRating={job.clientRating}
              clientReviewsCount={job.clientReviewsCount}
              onChat={handleChatWithClient}
              isRedacted={job.isRedacted}
            />

            {/* Job Overview Card */}
            <JobOverviewCard
              title={job.title}
              timeAgo={job.timeAgo}
              priceRange={job.priceRange}
              location={job.location}
              isRedacted={job.isRedacted}
            />

            {/* Scope of Work */}
            <JobScopeCard
              description={job.description}
              scopeOfWork={job.scopeOfWork}
            />

            {/* Application State Handling */}
            {job.isRedacted ? (
              <JobLockedCard
                isClaimingTrial={isClaimingTrial}
                onClaimTrial={handleClaimTrial}
                hasClaimedTrial={hasClaimedTrial}
                onUpgrade={handleUpgradePlan}
              />
            ) : !isApplied ? (
              <JobProposalForm
                quoteInput={quoteInput}
                onQuoteChange={setQuoteInput}
                durationInput={durationInput}
                onDurationChange={setDurationInput}
                noteInput={noteInput}
                onNoteChange={setNoteInput}
                isSubmitting={isSubmitting}
                onSubmit={() =>
                  handleApplySubmit(
                    quoteInput,
                    noteInput,
                    parseInt(durationInput, 10) || 1
                  )
                }
              />
            ) : (
              <JobAppliedCard
                appliedDate={appliedDate}
                proposedQuote={proposedQuote}
                proposedNote={proposedNote}
                isWithdrawing={isWithdrawing}
                onChatWithClient={handleChatWithClient}
                onRevokeApplication={handleRevokeApplication}
              />
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      )}

      {/* Job-Plug Pass / Entitlement Gating Modal on Proposal Page */}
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
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    paddingBottom: 140,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
});
