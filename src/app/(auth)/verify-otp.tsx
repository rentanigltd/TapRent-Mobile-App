import RENTALOGO from '@/assets/renta-log';
import { AppInput } from '@/components/ui/app-input';
import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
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

const VerifyOTP = () => {
    const router = useRouter();
    const { toast, modal } = useToast();
    const params = useLocalSearchParams<{ email?: string; phoneNumber?: string; mode?: 'signup' | 'reset-password' }>();

    const mode = params.mode || 'signup';
    const isSignupMode = mode === 'signup';

    const [otp, setOtp] = useState(['', '', '', '']);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<{ otp?: string; newPassword?: string; confirmPassword?: string }>({});

    const inputRefs = [
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
        useRef<TextInput>(null),
    ];

    const handleOtpChange = (text: string, index: number) => {
        const newOtp = [...otp];
        newOtp[index] = text;
        setOtp(newOtp);

        if (errors.otp) {
            setErrors((prev) => ({ ...prev, otp: undefined }));
        }

        if (text && index < 3) {
            inputRefs[index + 1].current?.focus();
        }
    };

    const handleKeyPress = (e: any, index: number) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs[index - 1].current?.focus();
        }
    };

    const validateOtp = () => {
        const newErrors: { otp?: string; newPassword?: string; confirmPassword?: string } = {};

        const fullOtp = otp.join('');
        if (fullOtp.length < 4) {
            newErrors.otp = 'Please enter the complete 4-digit OTP code';
        }

        if (!isSignupMode) {
            if (!newPassword.trim()) {
                newErrors.newPassword = 'New password is required';
            } else if (newPassword.length < 6) {
                newErrors.newPassword = 'Password must be at least 6 characters';
            }

            if (!confirmPassword.trim()) {
                newErrors.confirmPassword = 'Please confirm your new password';
            } else if (newPassword !== confirmPassword) {
                newErrors.confirmPassword = 'Passwords do not match';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleVerify = () => {
        if (!validateOtp()) return;

        if (isSignupMode) {
            modal.success({
                title: 'OTP Verified',
                message: 'Phone number and account verified successfully!',
                confirmLabel: 'Select Account Type',
                onConfirm: () => {
                    router.push('/(auth)/account-type');
                },
            });
        } else {
            toast.success('Password reset successfully! Please log in.');
            router.replace('/(auth)/welcome');
        }
    };

    const handleResendOTP = () => {
        toast.info('A new OTP code has been sent via Email and SMS.');
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.keyboardAvoidingView}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Top Navigation Back Button */}
                    <View style={styles.topNavigation}>
                        <TouchableOpacity
                            style={styles.backButton}
                            onPress={() => router.back()}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="arrow-back" size={24} color={Palette.primary.darkGreen} />
                        </TouchableOpacity>
                    </View>

                    {/* Logo */}
                    <View style={styles.logoContainer}>
                        <RENTALOGO />
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>OTP Verification</Text>

                    {/* Center Security Graphic Illustration */}
                    <View style={styles.illustrationWrapper}>
                        <View style={styles.documentCardBack} />
                        <View style={styles.documentCardFront}>
                            <View style={styles.avatarPlaceholder} />
                            <View style={styles.linesGroup}>
                                <View style={[styles.dummyLine, { width: '80%' }]} />
                                <View style={[styles.dummyLine, { width: '60%' }]} />
                                <View style={[styles.dummyLine, { width: '75%' }]} />
                            </View>
                        </View>
                        <View style={styles.personBody}>
                            <View style={styles.personHead} />
                            <View style={styles.personTorso} />
                            <View style={styles.personLegsRow}>
                                <View style={styles.personLeg} />
                                <View style={styles.personLeg} />
                            </View>
                        </View>
                        <View style={styles.lockBadge}>
                            <Ionicons name="lock-closed" size={24} color="#FFFFFF" />
                        </View>
                    </View>

                    {/* Subtitle */}
                    <Text style={styles.subtitle}>
                        An OTP has been sent to you via{'\n'}Email and SMS
                    </Text>

                    {/* 4-Digit OTP Input Boxes */}
                    <View style={styles.otpContainer}>
                        {otp.map((digit, index) => (
                            <TextInput
                                key={index}
                                ref={inputRefs[index]}
                                style={[
                                    styles.otpBox,
                                    Boolean(digit) && styles.otpBoxFilled,
                                    Boolean(errors.otp) && styles.otpBoxError,
                                ]}
                                value={digit}
                                onChangeText={(text) => handleOtpChange(text.slice(-1), index)}
                                onKeyPress={(e) => handleKeyPress(e, index)}
                                keyboardType="number-pad"
                                maxLength={1}
                                selectTextOnFocus
                            />
                        ))}
                    </View>
                    {Boolean(errors.otp) && <Text style={styles.errorText}>{errors.otp}</Text>}

                    {/* Resend Code Link */}
                    <TouchableOpacity onPress={handleResendOTP} style={styles.resendContainer}>
                        <Text style={styles.resendText}>Didn't receive a code? <Text style={styles.resendHighlight}>Resend OTP</Text></Text>
                    </TouchableOpacity>

                    {/* Additional password fields only for Reset Password mode */}
                    {!isSignupMode && (
                        <>
                            <View style={styles.divider} />
                            <AppInput
                                label="New Password"
                                placeholder="create a new password"
                                value={newPassword}
                                onChangeText={(text) => {
                                    setNewPassword(text);
                                    if (errors.newPassword) setErrors((prev) => ({ ...prev, newPassword: undefined }));
                                }}
                                isPassword={true}
                                error={errors.newPassword}
                            />

                            <AppInput
                                label="Confirm New Password"
                                placeholder="confirm new password"
                                value={confirmPassword}
                                onChangeText={(text) => {
                                    setConfirmPassword(text);
                                    if (errors.confirmPassword) setErrors((prev) => ({ ...prev, confirmPassword: undefined }));
                                }}
                                isPassword={true}
                                error={errors.confirmPassword}
                            />
                        </>
                    )}

                    {/* Primary Action Button */}
                    <TouchableOpacity
                        style={styles.continueButton}
                        activeOpacity={0.85}
                        onPress={handleVerify}
                    >
                        <Text style={styles.continueButtonText}>
                            {isSignupMode ? 'Verify' : 'Reset Password'}
                        </Text>
                    </TouchableOpacity>

                    {/* Already have an account link */}
                    <View style={styles.accountLinkContainer}>
                        <Text style={styles.accountLinkPrompt}>Already have an account? </Text>
                        <TouchableOpacity onPress={() => router.push('/(auth)/welcome')}>
                            <Text style={styles.accountLinkHighlight}>Log in</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Legal Footer */}
                    <Text style={styles.termsText}>
                        By signing up to create an account, I accept the company's{' '}
                        <Text style={styles.termsBold}>Terms of Use and Privacy Policies</Text>
                    </Text>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default VerifyOTP;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    keyboardAvoidingView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: SpacingScale.xl,
        paddingTop: SpacingScale.xs,
        paddingBottom: SpacingScale['2xl'],
        alignItems: 'center',
    },
    topNavigation: {
        width: '100%',
        alignItems: 'flex-start',
        marginBottom: SpacingScale['2xs'],
    },
    backButton: {
        padding: SpacingScale.xs,
        marginLeft: -SpacingScale.xs,
    },
    logoContainer: {
        marginBottom: SpacingScale.xs,
        alignItems: 'center',
    },
    title: {
        ...Typography.h2,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        fontSize: 22,
        marginBottom: SpacingScale.md,
        textAlign: 'center',
    },
    illustrationWrapper: {
        width: 240,
        height: 120,
        marginVertical: SpacingScale.sm,
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },
    documentCardBack: {
        position: 'absolute',
        width: 160,
        height: 80,
        right: 15,
        top: 5,
        backgroundColor: '#E2E8F0',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#CBD5E1',
    },
    documentCardFront: {
        position: 'absolute',
        width: 170,
        height: 85,
        right: 0,
        top: 20,
        backgroundColor: '#FFFFFF',
        borderRadius: 8,
        borderWidth: 1.5,
        borderColor: '#CBD5E1',
        padding: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    avatarPlaceholder: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#E2E8F0',
    },
    linesGroup: {
        flex: 1,
        gap: 4,
    },
    dummyLine: {
        height: 4,
        backgroundColor: '#E2E8F0',
        borderRadius: 2,
    },
    personBody: {
        position: 'absolute',
        left: 20,
        bottom: 5,
        alignItems: 'center',
    },
    personHead: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: Palette.primary.darkGreen,
        marginBottom: 2,
    },
    personTorso: {
        width: 24,
        height: 32,
        borderRadius: 8,
        backgroundColor: Palette.primary.darkGreen,
    },
    personLegsRow: {
        flexDirection: 'row',
        gap: 4,
        marginTop: 2,
    },
    personLeg: {
        width: 6,
        height: 24,
        backgroundColor: Palette.primary.darkGreen,
        borderRadius: 3,
    },
    lockBadge: {
        position: 'absolute',
        left: 70,
        top: 40,
        width: 42,
        height: 42,
        borderRadius: 10,
        backgroundColor: Palette.primary.darkGreen,
        alignItems: 'center',
        justifyContent: 'center',
    },
    subtitle: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        color: Palette.primary.darkGreen,
        textAlign: 'center',
        marginVertical: SpacingScale.md,
        lineHeight: 20,
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
        marginVertical: SpacingScale.sm,
    },
    otpBox: {
        width: 52,
        height: 52,
        borderWidth: 1.5,
        borderColor: Palette.primary.lightGreen,
        borderRadius: 12,
        textAlign: 'center',
        ...Typography.h3,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        backgroundColor: '#FFFFFF',
    },
    otpBoxFilled: {
        borderColor: Palette.primary.darkGreen,
        backgroundColor: '#F3F9F5',
    },
    otpBoxError: {
        borderColor: Palette.semantic.error,
    },
    errorText: {
        ...Typography.caption,
        color: Palette.semantic.error,
        marginBottom: SpacingScale.xs,
        textAlign: 'center',
    },
    resendContainer: {
        marginVertical: SpacingScale.xs,
    },
    resendText: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        fontSize: 12,
    },
    resendHighlight: {
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    divider: {
        width: '100%',
        height: 1,
        backgroundColor: '#E5E7EB',
        marginVertical: SpacingScale.md,
    },
    continueButton: {
        backgroundColor: Palette.primary.darkGreen,
        width: 180,
        height: 44,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: SpacingScale.md,
        marginBottom: SpacingScale.md,
    },
    continueButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    accountLinkContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SpacingScale.lg,
    },
    accountLinkPrompt: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
    },
    accountLinkHighlight: {
        ...Typography.caption,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    termsText: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        textAlign: 'center',
        paddingHorizontal: SpacingScale.lg,
        lineHeight: 16,
        fontSize: 11,
    },
    termsBold: {
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
});

