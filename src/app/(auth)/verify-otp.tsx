import RENTALOGO from '@/assets/renta-log';
import { AuthFooter } from '@/components/auth/auth-footer';
import { OtpIllustration } from '@/components/auth/otp-illustration';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { OtpInput } from '@/components/ui/otp-input';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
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

import { setAuthSuccess } from '@/features/auth/authSlice';
import {
    useForgotPasswordMutation,
    useResetPasswordMutation,
    useSendPhoneOtpMutation,
    useVerifyForgotPasswordOtpMutation,
    useVerifyPhoneOtpMutation,
} from '@/services/authApi';
import { saveAuthSession } from '@/utils/authStorage';
import { setOnboardingCompleted } from '@/utils/onboardingStorage';
import { useDispatch } from 'react-redux';

const VerifyOTP = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { toast, modal } = useToast();
    const params = useLocalSearchParams<{
        token?: string;
        userId?: string;
        role?: string;
        fullName?: string;
        email?: string;
        phoneNumber?: string;
        tradeCategory?: string;
        mode?: 'signup' | 'reset-password';
    }>();

    const mode = params.mode || 'signup';
    const isSignupMode = mode === 'signup';

    const [verifyPhoneOtp, { isLoading: isVerifyingPhone }] = useVerifyPhoneOtpMutation();
    const [sendPhoneOtp, { isLoading: isResendingPhone }] = useSendPhoneOtpMutation();

    const [forgotPassword, { isLoading: isResendingForgotEmail }] = useForgotPasswordMutation();
    const [verifyForgotPasswordOtp, { isLoading: isVerifyingForgotOtp }] = useVerifyForgotPasswordOtpMutation();
    const [resetPassword, { isLoading: isResettingPassword }] = useResetPasswordMutation();

    const isVerifying = isSignupMode ? isVerifyingPhone : (isVerifyingForgotOtp || isResettingPassword);
    const isResending = isSignupMode ? isResendingPhone : isResendingForgotEmail;

    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [errors, setErrors] = useState<{ otp?: string; newPassword?: string; confirmPassword?: string }>({});

    const validateOtp = () => {
        const newErrors: { otp?: string; newPassword?: string; confirmPassword?: string } = {};

        const fullOtp = otp.join('');
        if (fullOtp.length < 6) {
            newErrors.otp = 'Please enter the complete 6-digit OTP code';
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

    const handleVerify = async () => {
        if (!validateOtp()) return;

        const fullOtp = otp.join('');

        if (isSignupMode) {
            const phone = params.phoneNumber || '';
            try {
                const response = await verifyPhoneOtp({
                    phone_number: phone,
                    otp: fullOtp,
                }).unwrap();

                if (response.success || response.data?.is_phone_verified) {
                    const userObj = {
                        id: params.userId,
                        full_name: params.fullName,
                        email: params.email,
                        phone_number: params.phoneNumber,
                        role: params.role,
                        tradeCategory: params.tradeCategory,
                    };

                    if (params.token) {
                        await saveAuthSession({
                            token: params.token,
                            user: userObj,
                        });
                        await setOnboardingCompleted();
                    }

                    dispatch(
                        setAuthSuccess({
                            token: params.token || '',
                            user: userObj,
                        })
                    );

                    modal.success({
                        title: "Success",
                        message: response.message || 'Phone number verified successfully!',
                    });
                    router.replace('/(app)/(tabs)');
                } else {
                    modal.error({
                        title: "Error",
                        message: response.error || 'Verification code not found or expired',
                    });
                }
            } catch (err: any) {
                let errorMessage = err?.data?.error || err?.data?.message || err?.message || 'Verification failed. Please try again.';
                modal.error({
                    title: "Error",
                    message: errorMessage,
                });
            }
        } else {
            const email = params.email || '';
            if (!email) {
                modal.error({
                    title: "Missing Email",
                    message: "Email address is missing. Please restart the password reset process.",
                });
                return;
            }

            try {
                // Step 1: Confirm OTP code to obtain password reset token
                const verifyRes = await verifyForgotPasswordOtp({
                    email,
                    otp: fullOtp,
                }).unwrap();

                const resetToken = verifyRes.data?.reset_token;
                if (!resetToken) {
                    modal.error({
                        title: "Verification Failed",
                        message: "Unable to obtain password reset authorization. Please try again.",
                    });
                    return;
                }

                // Step 2: Submit new password with the reset token
                const resetRes = await resetPassword({
                    reset_token: resetToken,
                    password: newPassword,
                }).unwrap();

                modal.success({
                    title: "Password Reset Successful",
                    message:
                        resetRes.message ||
                        "Password reset successfully. Please log in with your new password.",
                });
                router.replace('/(auth)/welcome');
            } catch (err: any) {
                const errorMessage =
                    err?.data?.error ||
                    err?.data?.message ||
                    err?.message ||
                    "Failed to reset password. Please check your OTP code and try again.";

                modal.error({
                    title: "Reset Failed",
                    message: errorMessage,
                });
            }
        }
    };

    const handleResendOTP = async () => {
        if (isSignupMode) {
            const phone = params.phoneNumber || '';
            if (!phone) {
                modal.error({
                    title: "Error",
                    message: 'Phone number not found. Please try registering again.',
                });
                return;
            }

            try {
                const response = await sendPhoneOtp({
                    phone_number: phone,
                }).unwrap();

                if (response.success) {
                    modal.success({
                        title: "Success",
                        message: response.message || 'Verification code sent successfully!',
                    });
                    return;
                } else {
                    modal.error({
                        title: "Error",
                        message: response.error || 'Failed to resend verification code',
                    });
                }
            } catch (err: any) {
                let errorMessage = 'Failed to resend OTP. Please try again.';
                if (err?.status === 'FETCH_ERROR') {
                    errorMessage = 'Network error: Unable to connect to server.';
                } else if (err?.status === 'PARSING_ERROR' || err?.originalStatus === 404) {
                    errorMessage = 'API endpoint not found (404). Please check server.';
                } else if (err?.data) {
                    if (typeof err.data.message === 'string') {
                        errorMessage = err.data.message;
                    } else if (typeof err.data.error === 'string') {
                        errorMessage = err.data.error;
                    }
                }
                modal.error({
                    title: "Error",
                    message: errorMessage,
                });
            }
        } else {
            const email = params.email || '';
            if (!email) {
                modal.error({
                    title: "Error",
                    message: 'Email address not found. Please restart the forgot password process.',
                });
                return;
            }

            try {
                const response = await forgotPassword({
                    email,
                }).unwrap();

                modal.success({
                    title: "Code Resent",
                    message:
                        response.message ||
                        'A new password reset code has been sent to your email.',
                });
            } catch (err: any) {
                const errorMessage =
                    err?.data?.error ||
                    err?.data?.message ||
                    err?.message ||
                    'Failed to resend reset code. Please try again.';
                modal.error({
                    title: "Resend Failed",
                    message: errorMessage,
                });
            }
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.keyboardAvoidingView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    bounces={true}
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
                    <Text style={styles.title}>
                        {isSignupMode ? 'OTP Verification' : 'Reset Password'}
                    </Text>

                    {/* Reusable Security Illustration */}
                    <OtpIllustration />

                    {/* Subtitle */}
                    <Text style={styles.subtitle}>
                        {isSignupMode
                            ? "An OTP has been sent to you via\n SMS"
                            : `A 6-digit OTP code has been sent to\n${params.email || 'your email'}`}
                    </Text>

                    {/* Reusable OTP Input Component */}
                    <OtpInput
                        length={6}
                        otp={otp}
                        onChangeOtp={(newOtp) => {
                            setOtp(newOtp);
                            if (errors.otp) setErrors((prev) => ({ ...prev, otp: undefined }));
                        }}
                        error={errors.otp}
                    />

                    {/* Resend Code Link */}
                    <TouchableOpacity
                        onPress={handleResendOTP}
                        disabled={isResending}
                        style={styles.resendContainer}
                    >
                        <Text style={styles.resendText}>
                            Didn't receive a code?{' '}
                            <Text style={styles.resendHighlight}>
                                {isResending ? 'Sending...' : 'Resend OTP'}
                            </Text>
                        </Text>
                    </TouchableOpacity>

                    {/* Additional password fields only for Reset Password mode */}
                    {!isSignupMode && (
                        <View style={styles.passwordFieldsSection}>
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
                        </View>
                    )}

                    {/* Reusable Primary Action Button */}
                    <AppButton
                        title={isSignupMode ? 'Verify' : 'Reset Password'}
                        onPress={handleVerify}
                        loading={isVerifying}
                        style={styles.continueButton}
                    />

                    {/* Reusable Auth Footer */}
                    <AuthFooter />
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
        flexGrow: 1,
        width: '100%',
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
        marginBottom: SpacingScale.xs,
        textAlign: 'center',
    },
    subtitle: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        color: Palette.primary.darkGreen,
        textAlign: 'center',
        marginVertical: SpacingScale.md,
        lineHeight: 20,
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
    passwordFieldsSection: {
        width: '100%',
    },
    continueButton: {
        marginTop: SpacingScale.md,
        marginBottom: SpacingScale.md,
    },
});
