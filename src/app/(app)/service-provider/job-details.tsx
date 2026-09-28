import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useJobDetails } from '@/hooks/useJobDetails';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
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
    handleChatWithClient,
    handleGoBack,
  } = useJobDetails();

  const [quoteInput, setQuoteInput] = useState<string>('');
  const [durationInput, setDurationInput] = useState<string>('1');
  const [noteInput, setNoteInput] = useState<string>(
    'Available to inspect and complete work today. I will bring standard diagnostic equipment and tools.'
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={handleGoBack} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Job Details</Text>
        <TouchableOpacity
          onPress={handleChatWithClient}
          style={styles.iconBtn}
          activeOpacity={0.7}
          disabled={job.isRedacted}
        >
          <Ionicons
            name="chatbubble-ellipses-outline"
            size={22}
            color={job.isRedacted ? Palette.neutrals.ash : Palette.neutrals.white}
          />
        </TouchableOpacity>
      </View>

      {isJobLoading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="large" color={Palette.primary.paleGreen} />
          <Text style={styles.loadingText}>Fetching job listing details...</Text>
        </View>
      ) : isJobError ? (
        <View style={styles.centerBox}>
          <Ionicons name="alert-circle-outline" size={48} color={Palette.semantic.error} />
          <Text style={styles.errorTitle}>Unable to Load Job</Text>
          <Text style={styles.errorSub}>Could not load details for this listing. Please check your connection.</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={() => refetchJob()}>
            <Text style={styles.retryBtnText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* Paywall Redaction Notice (If Unclaimed Trial / Unsubscribed) */}
            {job.isRedacted && (
              <View style={styles.paywallBanner}>
                <View style={styles.paywallHeader}>
                  <Ionicons name="lock-closed" size={20} color="#D97706" />
                  <Text style={styles.paywallTitle}>Full Details Redacted</Text>
                </View>
                <Text style={styles.paywallText}>
                  Client phone number, full street address, and bidding are locked. Activate your 30-Day Free Trial
                  or upgrade to Job Plug Pro to unlock unlimited leads.
                </Text>
                <TouchableOpacity
                  style={[styles.claimTrialBtn, isClaimingTrial && { opacity: 0.7 }]}
                  activeOpacity={0.85}
                  disabled={isClaimingTrial}
                  onPress={handleClaimTrial}
                >
                  {isClaimingTrial ? (
                    <ActivityIndicator size="small" color={Palette.neutrals.white} />
                  ) : (
                    <>
                      <Ionicons name="gift-outline" size={18} color={Palette.neutrals.white} />
                      <Text style={styles.claimTrialBtnText}>Claim 30-Day Free Trial</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}

            {/* Client Profile Banner */}
            <View style={styles.clientCard}>
              {job.clientAvatar ? (
                <Image source={{ uri: job.clientAvatar }} style={styles.clientAvatar} />
              ) : (
                <View style={[styles.clientAvatar, styles.avatarPlaceholder]}>
                  <Ionicons name="person" size={24} color={Palette.primary.darkGreen} />
                </View>
              )}
              <View style={styles.clientMetaFlex}>
                <View style={styles.clientNameRow}>
                  <Text style={styles.clientName}>{job.clientName}</Text>
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={12} color={Palette.accent.gold} />
                    <Text style={styles.ratingText}>{job.clientRating}</Text>
                  </View>
                </View>
                <Text style={styles.clientSub}>
                  Client • {job.clientReviewsCount} reviews • Verified
                </Text>
              </View>
            </View>

            {/* Job Overview Card */}
            <View style={styles.sectionCard}>
              <View style={styles.titleRow}>
                <Text style={styles.jobTitle}>{job.title}</Text>
                <View style={styles.timeBadge}>
                  <Text style={styles.timeBadgeText}>{job.timeAgo}</Text>
                </View>
              </View>

              <View style={styles.infoRow}>
                <Ionicons name="pricetag-outline" size={16} color={Palette.primary.darkGreen} />
                <Text style={styles.priceLabel}>Client Budget:</Text>
                <Text style={styles.priceValue}>{job.priceRange}</Text>
              </View>

              <View style={styles.infoRow}>
                <Ionicons
                  name={job.isRedacted ? 'lock-closed-outline' : 'location-outline'}
                  size={16}
                  color={job.isRedacted ? '#D97706' : Palette.neutrals.ash}
                />
                <Text style={[styles.locationText, job.isRedacted && styles.locationRedacted]}>
                  {job.location}
                </Text>
              </View>
            </View>

            {/* Scope of Work */}
            <View style={styles.sectionCard}>
              <Text style={styles.cardHeaderTitle}>Scope of Work & Requirements</Text>
              <Text style={styles.descriptionText}>{job.description}</Text>

              <View style={styles.bulletList}>
                {job.scopeOfWork.map((item, idx) => (
                  <View key={idx} style={styles.bulletRow}>
                    <Ionicons name="checkmark-circle" size={16} color={Palette.primary.darkGreen} />
                    <Text style={styles.bulletText}>{item}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Application State Handling */}
            {job.isRedacted ? (
              /* Paywall Block for Bidding */
              <View style={styles.lockedSectionCard}>
                <Ionicons name="shield-outline" size={32} color={Palette.neutrals.ash} />
                <Text style={styles.lockedTitle}>Bidding Locked</Text>
                <Text style={styles.lockedSub}>
                  You need an active subscription or free trial to submit fee proposals to clients.
                </Text>
                <TouchableOpacity
                  style={styles.claimTrialBtn}
                  activeOpacity={0.85}
                  disabled={isClaimingTrial}
                  onPress={handleClaimTrial}
                >
                  <Text style={styles.claimTrialBtnText}>
                    {isClaimingTrial ? 'Activating...' : 'Activate Free Trial'}
                  </Text>
                </TouchableOpacity>
              </View>
            ) : !isApplied ? (
              /* Proposal Submission Card */
              <View style={styles.sectionCard}>
                <Text style={styles.cardHeaderTitle}>Submit Proposal & Quote</Text>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>YOUR ESTIMATED FEE (₦) *</Text>
                  <TextInput
                    style={styles.textInput}
                    value={quoteInput}
                    onChangeText={setQuoteInput}
                    keyboardType="numeric"
                    placeholder="e.g. 25000"
                    placeholderTextColor={Palette.neutrals.ash}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>ESTIMATED COMPLETION TIME (DAYS) *</Text>
                  <TextInput
                    style={styles.textInput}
                    value={durationInput}
                    onChangeText={setDurationInput}
                    keyboardType="numeric"
                    placeholder="e.g. 1"
                    placeholderTextColor={Palette.neutrals.ash}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>AVAILABILITY & COVER NOTE *</Text>
                  <TextInput
                    style={[styles.textInput, styles.textArea]}
                    value={noteInput}
                    onChangeText={setNoteInput}
                    multiline
                    numberOfLines={3}
                    placeholder="Describe your availability, qualifications, and tools..."
                    placeholderTextColor={Palette.neutrals.ash}
                  />
                </View>

                <TouchableOpacity
                  style={[styles.applyBtn, isSubmitting && { opacity: 0.6 }]}
                  activeOpacity={0.85}
                  disabled={isSubmitting}
                  onPress={() =>
                    handleApplySubmit(
                      quoteInput,
                      noteInput,
                      parseInt(durationInput, 10) || 1
                    )
                  }
                >
                  {isSubmitting ? (
                    <ActivityIndicator color={Palette.neutrals.white} size="small" />
                  ) : (
                    <>
                      <Ionicons name="paper-plane-outline" size={18} color={Palette.neutrals.white} />
                      <Text style={styles.applyBtnText}>Submit Proposal</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              /* Applied Status Card */
              <View style={styles.appliedCard}>
                <View style={styles.appliedHeaderRow}>
                  <View style={styles.appliedBadge}>
                    <Ionicons name="checkmark-circle" size={18} color={Palette.primary.darkGreen} />
                    <Text style={styles.appliedBadgeText}>Proposal Submitted</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.chatIconBtn}
                    onPress={handleChatWithClient}
                    activeOpacity={0.8}
                  >
                    <Ionicons name="chatbubbles" size={18} color={Palette.primary.darkGreen} />
                    <Text style={styles.chatIconBtnText}>Chat</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.appliedMetaBox}>
                  <Text style={styles.appliedDateText}>📅 Submitted on: {appliedDate}</Text>
                  <Text style={styles.appliedQuoteText}>
                    Your Proposed Fee: <Text style={styles.appliedQuoteVal}>₦{proposedQuote}</Text>
                  </Text>
                  {proposedNote ? (
                    <Text style={styles.appliedNoteText}>"{proposedNote}"</Text>
                  ) : null}
                </View>

                {/* Action CTAs */}
                <TouchableOpacity
                  style={styles.chatMainBtn}
                  activeOpacity={0.85}
                  onPress={handleChatWithClient}
                >
                  <Ionicons name="chatbubbles-outline" size={20} color={Palette.neutrals.white} />
                  <Text style={styles.chatMainBtnText}>Chat with Client</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.revokeBtn, isWithdrawing && { opacity: 0.6 }]}
                  activeOpacity={0.85}
                  disabled={isWithdrawing}
                  onPress={handleRevokeApplication}
                >
                  {isWithdrawing ? (
                    <ActivityIndicator color={Palette.semantic.error} size="small" />
                  ) : (
                    <>
                      <Ionicons name="trash-outline" size={18} color={Palette.semantic.error} />
                      <Text style={styles.revokeBtnText}>Withdraw Proposal</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      )}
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
  centerBox: {
    flex: 1,
    backgroundColor: Palette.neutrals.offWhite,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SpacingScale.xl,
    gap: SpacingScale.sm,
  },
  loadingText: {
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ash,
    marginTop: 8,
  },
  errorTitle: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
    marginTop: 8,
  },
  errorSub: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  retryBtn: {
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 8,
  },
  retryBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  paywallBanner: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1.5,
    borderColor: '#F59E0B',
    borderRadius: 16,
    padding: SpacingScale.md,
    gap: 8,
  },
  paywallHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  paywallTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: '#92400E',
  },
  paywallText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: '#78350F',
    lineHeight: 17,
  },
  claimTrialBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 10,
    height: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  claimTrialBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  clientCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  clientAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarPlaceholder: {
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clientMetaFlex: {
    flex: 1,
    gap: 2,
  },
  clientNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clientName: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.accent.paleGold,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  ratingText: {
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.accent.darkGold,
  },
  clientSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  jobTitle: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.primary.darkGreen,
    flex: 1,
  },
  timeBadge: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  timeBadgeText: {
    fontFamily: 'P700',
    fontSize: 10,
    color: Palette.primary.darkGreen,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priceLabel: {
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  priceValue: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.primary.darkGreen,
  },
  locationText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
  },
  locationRedacted: {
    color: '#D97706',
    fontStyle: 'italic',
  },
  cardHeaderTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  descriptionText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  bulletList: {
    gap: 8,
    marginTop: 4,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletText: {
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ink,
    flex: 1,
    lineHeight: 16,
  },
  lockedSectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    alignItems: 'center',
    gap: 8,
  },
  lockedTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  lockedSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 4,
  },
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.neutrals.ash,
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  textArea: {
    minHeight: 70,
    textAlignVertical: 'top',
    fontFamily: 'P400',
  },
  applyBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  applyBtnText: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
  appliedCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    gap: SpacingScale.md,
  },
  appliedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  appliedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  appliedBadgeText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  chatIconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  chatIconBtnText: {
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  appliedMetaBox: {
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 12,
    padding: SpacingScale.md,
    gap: 4,
  },
  appliedDateText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  appliedQuoteText: {
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  appliedQuoteVal: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  appliedNoteText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    fontStyle: 'italic',
    marginTop: 2,
  },
  chatMainBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  chatMainBtnText: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
  revokeBtn: {
    backgroundColor: Palette.semantic.errorBg,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  revokeBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.semantic.error,
  },
});
