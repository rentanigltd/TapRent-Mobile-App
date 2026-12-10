import { ContactOtpStep } from '@/components/verification/contact-otp-step';
import { GovernmentIdStep } from '@/components/verification/government-id-step';
import { SelfieStep } from '@/components/verification/selfie-step';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import {
  CORPORATE_ID_OPTIONS,
  PERSONAL_ID_OPTIONS,
  useVerification,
} from '@/hooks/useVerification';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function VerificationScreen() {
  const {
    router,
    activeTab,
    setActiveTab,
    verificationStatus,
    rejectionReason,
    isLockedStatusOverridden,
    setIsLockedStatusOverridden,
    accountCategory,
    setAccountCategory,
    selectedDocOption,
    setSelectedDocOption,
    // Email OTP
    userEmail,
    isEmailVerified,
    emailOtpSent,
    emailOtp,
    setEmailOtp,
    isSendingEmailOtp,
    isVerifyingEmailOtp,
    handleSendEmailOtp,
    handleVerifyEmailOtp,
    // Phone OTP
    userPhone,
    isPhoneVerified,
    phoneOtpSent,
    phoneOtp,
    setPhoneOtp,
    isSendingPhoneOtp,
    isVerifyingPhoneOtp,
    handleSendPhoneOtp,
    handleVerifyPhoneOtp,
    // KYC
    step,
    idNumber,
    setIdNumber,
    stateName,
    lga,
    setLga,
    idImageUrl,
    avatarUrl,
    isUploadingDocument,
    isUploadingSelfie,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    isSubmittingKyc,
    handleStateSelect,
    handlePickDocument,
    handlePickSelfie,
    handleVerifyStep1,
    handleConfirmSelfie,
    handleRestartVerification,
  } = useVerification();

  const isPending = verificationStatus === 'pending';
  const isVerified = verificationStatus === 'verified';
  const isDeclined =
    ['declined', 'rejected', 'denied', 'failed'].includes(verificationStatus) &&
    !isLockedStatusOverridden;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header */}
      <View style={styles.headerBanner}>
        <View style={styles.headerTopRow}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backBtn}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>Verification</Text>
          <View style={styles.headerSpacer} />
        </View>
        <Text style={styles.bannerSubtitle}>
          Verify your contact details and identity to access all features.
        </Text>

        {/* Segmented Control Tabs */}
        <View style={styles.segmentedControl} accessibilityRole="tablist">
          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'contact' && styles.segmentBtnActive]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('contact')}
            accessibilityRole="tab"
            accessibilityLabel="Contact Info"
            accessibilityState={{ selected: activeTab === 'contact' }}
          >
            <Ionicons
              name="mail-unread-outline"
              size={16}
              color={activeTab === 'contact' ? Palette.neutrals.white : Palette.neutrals.charcoal}
            />
            <Text style={[styles.segmentText, activeTab === 'contact' && styles.segmentTextActive]}>
              Contact Info
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'kyc' && styles.segmentBtnActive]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('kyc')}
            accessibilityRole="tab"
            accessibilityLabel="ID Verification"
            accessibilityState={{ selected: activeTab === 'kyc' }}
          >
            <Ionicons
              name="card-outline"
              size={16}
              color={activeTab === 'kyc' ? Palette.neutrals.white : Palette.neutrals.charcoal}
            />
            <Text style={[styles.segmentText, activeTab === 'kyc' && styles.segmentTextActive]}>
              ID Verification
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {activeTab === 'contact' ? (
            <ContactOtpStep
              userEmail={userEmail}
              isEmailVerified={isEmailVerified}
              emailOtpSent={emailOtpSent}
              emailOtp={emailOtp}
              setEmailOtp={setEmailOtp}
              isSendingEmailOtp={isSendingEmailOtp}
              isVerifyingEmailOtp={isVerifyingEmailOtp}
              handleSendEmailOtp={handleSendEmailOtp}
              handleVerifyEmailOtp={handleVerifyEmailOtp}
              userPhone={userPhone}
              isPhoneVerified={isPhoneVerified}
              phoneOtpSent={phoneOtpSent}
              phoneOtp={phoneOtp}
              setPhoneOtp={setPhoneOtp}
              isSendingPhoneOtp={isSendingPhoneOtp}
              isVerifyingPhoneOtp={isVerifyingPhoneOtp}
              handleSendPhoneOtp={handleSendPhoneOtp}
              handleVerifyPhoneOtp={handleVerifyPhoneOtp}
            />
          ) : isPending ? (
            /* VERIFICATION IN PROGRESS LOCK SCREEN */
            <View style={styles.statusCard}>
              <View style={styles.pendingBadge}>
                <Ionicons name="time" size={32} color={Palette.semantic.warning} />
              </View>
              <Text style={styles.statusCardTitle}>VERIFICATION IN PROGRESS</Text>
              <Text style={styles.statusCardDescription}>
                Your identity documents have been submitted and are currently under review by our compliance team. You will be notified as soon as verification is confirmed.
              </Text>
              <View style={styles.lockedNotice}>
                <Ionicons name="lock-closed" size={16} color={Palette.neutrals.ash} />
                <Text style={styles.lockedNoticeText}>Repeated submission is locked while review is in progress.</Text>
              </View>
            </View>
          ) : isVerified ? (
            /* VERIFIED LOCK SCREEN */
            <View style={styles.statusCard}>
              <View style={styles.verifiedBadge}>
                <Ionicons name="shield-checkmark" size={36} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.statusCardTitle}>VERIFIED</Text>
              <Text style={styles.statusCardDescription}>
                Your identity has been successfully verified. Your account holds full verified status across the TAPRENT platform.
              </Text>
              <View style={styles.verifiedPill}>
                <Ionicons name="checkmark-circle" size={18} color={Palette.primary.forestGreen} />
                <Text style={styles.verifiedPillText}>Verified Account</Text>
              </View>
            </View>
          ) : isDeclined ? (
            /* VERIFICATION REQUEST DECLINED SCREEN */
            <View style={styles.statusCard}>
              <View style={styles.declinedBadge}>
                <Ionicons name="alert-circle" size={36} color={Palette.semantic.error} />
              </View>
              <Text style={styles.statusCardTitle}>VERIFICATION REQUEST DECLINED</Text>
              <View style={styles.reasonBox}>
                <Text style={styles.reasonTitle}>Decline Reason:</Text>
                <Text style={styles.reasonText}>{rejectionReason}</Text>
              </View>
              <TouchableOpacity
                style={styles.resubmitBtn}
                activeOpacity={0.85}
                onPress={handleRestartVerification}
              >
                <Text style={styles.resubmitBtnText}>Re-Submit Verification</Text>
              </TouchableOpacity>
            </View>
          ) : step === 1 ? (
            <GovernmentIdStep
              accountCategory={accountCategory}
              onSelectAccountCategory={setAccountCategory}
              selectedDocOption={selectedDocOption}
              onSelectDocOption={setSelectedDocOption}
              availableDocOptions={
                accountCategory === 'corporate'
                  ? CORPORATE_ID_OPTIONS
                  : PERSONAL_ID_OPTIONS
              }
              idNumber={idNumber}
              setIdNumber={setIdNumber}
              handlePickDocument={handlePickDocument}
              isUploadingDocument={isUploadingDocument}
              idImageUrl={idImageUrl}
              stateName={stateName}
              statesList={statesList}
              isLoadingStates={isLoadingStates}
              handleStateSelect={handleStateSelect}
              lga={lga}
              lgasList={lgasList}
              isLoadingLgas={isLoadingLgas}
              setLga={setLga}
              handleVerifyStep1={handleVerifyStep1}
            />
          ) : (
            <SelfieStep
              handlePickSelfie={handlePickSelfie}
              isUploadingSelfie={isUploadingSelfie}
              avatarUrl={avatarUrl}
              isSubmittingKyc={isSubmittingKyc}
              handleConfirmSelfie={handleConfirmSelfie}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBanner: {
    backgroundColor: Surface.card,
    paddingHorizontal: SpacingScale.md,
    paddingBottom: SpacingScale.md,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  headerTopRow: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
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
  headerSpacer: {
    width: TouchTarget.min,
  },
  bannerSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    paddingHorizontal: SpacingScale.sm,
    paddingBottom: SpacingScale.sm,
    fontSize: 12,
    lineHeight: 17,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    flexGrow: 1,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    borderRadius: Radii.md,
    padding: 4,
    width: '100%',
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: Radii.sm,
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  segmentText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
    fontSize: 13,
  },
  segmentTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  statusCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    marginTop: SpacingScale.sm,
  },
  pendingBadge: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Palette.semantic.warningBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  verifiedBadge: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  declinedBadge: {
    width: 64,
    height: 64,
    borderRadius: Radii.pill,
    backgroundColor: Palette.semantic.errorBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  statusCardTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 16,
    textAlign: 'center',
    letterSpacing: 0.5,
    marginBottom: SpacingScale.xs,
  },
  statusCardDescription: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SpacingScale.lg,
  },
  lockedNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radii.md,
    width: '100%',
    justifyContent: 'center',
  },
  lockedNoticeText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Surface.tint,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: Radii.pill,
  },
  verifiedPillText: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  reasonBox: {
    width: '100%',
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    marginBottom: SpacingScale.lg,
  },
  reasonTitle: {
    ...Typography.labelM,
    fontFamily: 'P700',
    color: Palette.semantic.error,
    marginBottom: 4,
  },
  reasonText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    lineHeight: 18,
  },
  resubmitBtn: {
    width: '100%',
    minHeight: 50,
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resubmitBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});

