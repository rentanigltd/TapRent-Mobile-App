import { ContactOtpStep } from '@/components/verification/contact-otp-step';
import { GovernmentIdStep } from '@/components/verification/government-id-step';
import { SelfieStep } from '@/components/verification/selfie-step';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import {
  CORPORATE_ID_OPTIONS,
  PERSONAL_ID_OPTIONS,
  useVerification,
} from '@/hooks/useVerification';
import Ionicons from '@react-native-vector-icons/ionicons';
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
  } = useVerification();

  const isPending = verificationStatus === 'pending';
  const isVerified = verificationStatus === 'verified';
  const isDeclined =
    (verificationStatus === 'declined' || verificationStatus === 'rejected') &&
    !isLockedStatusOverridden;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Dark Green Banner Header */}
      <View style={styles.headerBanner}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.bannerSubtitle}>
          Verify your contact details and identity to access all features.
        </Text>

        {/* Segmented Control Tabs */}
        <View style={styles.segmentedControl}>
          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'contact' && styles.segmentBtnActive]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('contact')}
          >
            <Ionicons
              name="mail-unread-outline"
              size={16}
              color={activeTab === 'contact' ? Palette.primary.darkGreen : Palette.neutrals.white}
            />
            <Text style={[styles.segmentText, activeTab === 'contact' && styles.segmentTextActive]}>
              Contact Info
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.segmentBtn, activeTab === 'kyc' && styles.segmentBtnActive]}
            activeOpacity={0.8}
            onPress={() => setActiveTab('kyc')}
          >
            <Ionicons
              name="card-outline"
              size={16}
              color={activeTab === 'kyc' ? Palette.primary.darkGreen : Palette.neutrals.white}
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
                <Ionicons name="time" size={32} color="#D97706" />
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
                Your identity has been successfully verified. Your account holds full verified status across the TapRent platform.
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
                onPress={() => setIsLockedStatusOverridden(true)}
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
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBanner: {
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.lg,
    paddingTop: SpacingScale.sm,
    paddingBottom: SpacingScale.lg,
    alignItems: 'center',
  },
  backBtn: {
    alignSelf: 'flex-start',
    padding: 4,
  },
  bannerSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.white,
    textAlign: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.xl,
    fontSize: 12,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    flexGrow: 1,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 14,
    padding: 4,
    marginTop: SpacingScale.md,
    width: '100%',
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  segmentBtnActive: {
    backgroundColor: Palette.neutrals.white,
  },
  segmentText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    fontSize: 13,
  },
  segmentTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  statusCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    marginTop: SpacingScale.sm,
  },
  pendingBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  verifiedBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  declinedBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEE2E2',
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
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SpacingScale.lg,
  },
  lockedNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    width: '100%',
    justifyContent: 'center',
  },
  lockedNoticeText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 11.5,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  verifiedPillText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 12,
  },
  reasonBox: {
    width: '100%',
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: SpacingScale.md,
    marginBottom: SpacingScale.lg,
  },
  reasonTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: '#991B1B',
    marginBottom: 4,
  },
  reasonText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: '#7F1D1D',
    lineHeight: 18,
  },
  resubmitBtn: {
    width: '100%',
    height: 48,
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resubmitBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});

