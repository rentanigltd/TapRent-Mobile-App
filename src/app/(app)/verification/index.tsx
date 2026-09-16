import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { LocationPicker } from '@/components/ui/location-picker';
import { OtpInput } from '@/components/ui/otp-input';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useVerification } from '@/hooks/useVerification';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  Image,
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
        {/* <View style={styles.logoBadge}>
          <Text style={styles.logoText}>R</Text>
        </View> */}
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

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {activeTab === 'contact' ? (
          /* Contact Verification Cards (Email & Phone OTP) */
          <View style={{ gap: SpacingScale.md }}>
            {/* Email Verification Card */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardHeaderLeft}>
                  <Ionicons name="mail-outline" size={22} color={Palette.primary.darkGreen} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>Email Address</Text>
                    <Text style={styles.cardValueText}>{userEmail || 'No email registered'}</Text>
                  </View>
                </View>
                {isEmailVerified ? (
                  <View style={styles.verifiedTag}>
                    <Ionicons name="checkmark-circle" size={14} color="#059669" />
                    <Text style={styles.verifiedTagText}>Verified</Text>
                  </View>
                ) : (
                  <View style={styles.unverifiedTag}>
                    <Ionicons name="alert-circle" size={14} color="#D97706" />
                    <Text style={styles.unverifiedTagText}>Unverified</Text>
                  </View>
                )}
              </View>

              {!isEmailVerified && (
                <View style={styles.otpActionSection}>
                  {!emailOtpSent ? (
                    <AppButton
                      title="Send Verification Code"
                      onPress={handleSendEmailOtp}
                      loading={isSendingEmailOtp}
                      style={styles.sendOtpBtn}
                    />
                  ) : (
                    <View style={styles.otpInputContainer}>
                      <Text style={styles.otpGuideText}>
                        Enter the 6-digit code sent to <Text style={{ fontFamily: 'P700' }}>{userEmail}</Text>
                      </Text>

                      <OtpInput
                        length={6}
                        otp={emailOtp}
                        onChangeOtp={setEmailOtp}
                      />

                      <View style={styles.buttonRow}>
                        <TouchableOpacity
                          style={styles.resendBtn}
                          onPress={handleSendEmailOtp}
                          disabled={isSendingEmailOtp}
                        >
                          <Text style={styles.resendBtnText}>
                            {isSendingEmailOtp ? 'Sending...' : 'Resend Code'}
                          </Text>
                        </TouchableOpacity>

                        <AppButton
                          title="Confirm Email"
                          onPress={handleVerifyEmailOtp}
                          loading={isVerifyingEmailOtp}
                          style={styles.confirmOtpBtn}
                        />
                      </View>
                    </View>
                  )}
                </View>
              )}
            </View>

            {/* Phone Number Verification Card */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.cardHeaderLeft}>
                  <Ionicons name="call-outline" size={22} color={Palette.primary.darkGreen} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>Phone Number</Text>
                    <Text style={styles.cardValueText}>{userPhone || 'No phone registered'}</Text>
                  </View>
                </View>
                {isPhoneVerified ? (
                  <View style={styles.verifiedTag}>
                    <Ionicons name="checkmark-circle" size={14} color="#059669" />
                    <Text style={styles.verifiedTagText}>Verified</Text>
                  </View>
                ) : (
                  <View style={styles.unverifiedTag}>
                    <Ionicons name="alert-circle" size={14} color="#D97706" />
                    <Text style={styles.unverifiedTagText}>Unverified</Text>
                  </View>
                )}
              </View>

              {!isPhoneVerified && (
                <View style={styles.otpActionSection}>
                  {!phoneOtpSent ? (
                    <AppButton
                      title="Send SMS OTP Code"
                      onPress={handleSendPhoneOtp}
                      loading={isSendingPhoneOtp}
                      style={styles.sendOtpBtn}
                    />
                  ) : (
                    <View style={styles.otpInputContainer}>
                      <Text style={styles.otpGuideText}>
                        Enter the 6-digit code sent to <Text style={{ fontFamily: 'P700' }}>{userPhone}</Text>
                      </Text>

                      <OtpInput
                        length={6}
                        otp={phoneOtp}
                        onChangeOtp={setPhoneOtp}
                      />

                      <View style={styles.buttonRow}>
                        <TouchableOpacity
                          style={styles.resendBtn}
                          onPress={handleSendPhoneOtp}
                          disabled={isSendingPhoneOtp}
                        >
                          <Text style={styles.resendBtnText}>
                            {isSendingPhoneOtp ? 'Sending...' : 'Resend SMS'}
                          </Text>
                        </TouchableOpacity>

                        <AppButton
                          title="Confirm Phone"
                          onPress={handleVerifyPhoneOtp}
                          loading={isVerifyingPhoneOtp}
                          style={styles.confirmOtpBtn}
                        />
                      </View>
                    </View>
                  )}
                </View>
              )}
            </View>
          </View>
        ) : step === 1 ? (
          /* Step 1: Government Issued ID & Address */
          <View style={styles.card}>
            <Text style={styles.stepTitle}>Government Issued ID</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Select ID Type</Text>
              <View style={styles.dropdownBox}>
                <Text style={styles.dropdownText}>{docTypeLabel}</Text>
                <Ionicons name="chevron-down" size={18} color={Palette.neutrals.ink} />
              </View>
            </View>

            <AppInput
              label="ID Number"
              placeholder="Enter your ID / NIN number"
              value={idNumber}
              onChangeText={setIdNumber}
              keyboardType="number-pad"
            />

            <TouchableOpacity
              style={styles.uploadDropzone}
              activeOpacity={0.8}
              onPress={handlePickDocument}
              disabled={isUploadingDocument}
            >
              {isUploadingDocument ? (
                <ActivityIndicator color={Palette.primary.darkGreen} />
              ) : idImageUrl ? (
                <>
                  <Ionicons name="checkmark-circle-outline" size={32} color={Palette.primary.darkGreen} />
                  <Text style={styles.uploadTitle}>Document Uploaded to Cloudinary!</Text>
                  <Text numberOfLines={1} style={styles.uploadSubtext}>{idImageUrl}</Text>
                </>
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={32} color={Palette.primary.darkGreen} />
                  <Text style={styles.uploadTitle}>Upload ID Document</Text>
                  <Text style={styles.uploadSubtext}>Tap to pick photo from gallery or camera</Text>
                </>
              )}
            </TouchableOpacity>

            <View style={{ marginBottom: 12 }}>
              <LocationPicker
                label="State of Residence"
                placeholder="Select State"
                value={stateName}
                options={statesList}
                isLoading={isLoadingStates}
                onSelect={handleStateSelect}
              />
            </View>

            <View style={{ marginBottom: 12 }}>
              <LocationPicker
                label="LGA of Residence"
                placeholder="Select LGA"
                value={lga}
                options={lgasList}
                isLoading={isLoadingLgas}
                onSelect={setLga}
              />
            </View>

            <TouchableOpacity
              style={styles.actionBtn}
              activeOpacity={0.85}
              onPress={handleVerifyStep1}
            >
              <Text style={styles.actionBtnText}>Verify</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Step 2: Take a Selfie */
          <View style={styles.card}>
            <Text style={styles.stepTitleCenter}>Take a Selfie</Text>

            <View style={styles.selfieGraphicWrapper}>
              <TouchableOpacity
                style={styles.selfieCircle}
                onPress={handlePickSelfie}
                disabled={isUploadingSelfie}
                activeOpacity={0.8}
              >
                {isUploadingSelfie ? (
                  <ActivityIndicator color={Palette.primary.darkGreen} />
                ) : avatarUrl ? (
                  <Image source={{ uri: avatarUrl }} style={{ width: 120, height: 120, borderRadius: 60 }} />
                ) : (
                  <Ionicons name="camera-outline" size={44} color={Palette.primary.darkGreen} />
                )}
              </TouchableOpacity>
            </View>

            <Text style={styles.selfieGuidance}>
              Tap the circle above to take or upload your selfie photo to Cloudinary. Ensure environment has good lighting.
            </Text>

            <TouchableOpacity
              style={[styles.actionBtn, isSubmittingKyc && styles.actionBtnDisabled]}
              activeOpacity={0.85}
              onPress={handleConfirmSelfie}
              disabled={isSubmittingKyc}
            >
              {isSubmittingKyc ? (
                <ActivityIndicator color={Palette.neutrals.white} />
              ) : (
                <Text style={styles.actionBtnText}>Confirm</Text>
              )}
            </TouchableOpacity>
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
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  logoText: {
    ...Typography.h1,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 24,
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
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  stepTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 16,
  },
  stepTitleCenter: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 18,
    textAlign: 'center',
  },
  fieldGroup: {
    gap: 4,
  },
  label: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  dropdownBox: {
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dropdownText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
  },
  uploadDropzone: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    borderStyle: 'dashed',
    backgroundColor: Palette.primary.paleGreen,
    padding: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  uploadSubtext: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    textAlign: 'center',
  },
  actionBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.md,
  },
  actionBtnDisabled: {
    opacity: 0.6,
  },
  actionBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  selfieGraphicWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale.xl,
  },
  selfieCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 2,
    borderColor: Palette.primary.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selfieGuidance: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: SpacingScale.md,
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
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    flex: 1,
  },
  cardTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  cardValueText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedTagText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: '#059669',
    fontSize: 11,
  },
  unverifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  unverifiedTagText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: '#D97706',
    fontSize: 11,
  },
  otpActionSection: {
    marginTop: SpacingScale.xs,
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  sendOtpBtn: {
    backgroundColor: Palette.primary.darkGreen,
    width: '100%',
    height: 46,
    borderRadius: 12,
  },
  otpInputContainer: {
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  otpGuideText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    gap: SpacingScale.md,
    marginTop: SpacingScale.xs,
  },
  resendBtn: {
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  resendBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  confirmOtpBtn: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
  },
});

