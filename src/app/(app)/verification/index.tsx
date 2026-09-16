import { ContactOtpStep } from '@/components/verification/contact-otp-step';
import { GovernmentIdStep } from '@/components/verification/government-id-step';
import { SelfieStep } from '@/components/verification/selfie-step';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useVerification } from '@/hooks/useVerification';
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
    docTypeLabel,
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

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Dark Green Banner Header */}
      <View style={styles.headerBanner}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.bannerSubtitle}>
          Complete contact & identity verifications to unlock full access to RENTA.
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
              Contact OTP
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
              Government KYC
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
          ) : step === 1 ? (
            <GovernmentIdStep
              docTypeLabel={docTypeLabel}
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
});

