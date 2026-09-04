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
    const { toast } = useToast();
    const params = useLocalSearchParams<{ email?: string; phoneNumber?: string }>();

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

    const validateForm = () => {
        const newErrors: { otp?: string; newPassword?: string; confirmPassword?: string } = {};

        const fullOtp = otp.join('');
        if (fullOtp.length < 4) {
            newErrors.otp = 'Please enter the complete 4-digit OTP code';
        }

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

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleResetPassword = () => {
        if (!validateForm()) return;
        toast.success('Password reset successfully! Please log in with your new password.');
        router.replace('/(auth)/welcome');
    };

    const handleResendOTP = () => {
        toast.info('A new OTP code has been sent to your email and phone.');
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
                    {/* Back Button */}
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
                    <Text style={styles.title}>Verify OTP</Text>
                    <Text style={styles.subtitle}>
                        Enter the 4-digit OTP code sent to{' '}
                        <Text style={styles.highlightText}>
                            {params.email || params.phoneNumber ? (params.email || params.phoneNumber) : 'your email/phone'}
                        </Text>
                    </Text>

                    {/* OTP Digit Input Boxes */}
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
                        <Text style={styles.resendText}>Didn't get the code? <Text style={styles.resendHighlight}>Resend OTP</Text></Text>
                    </TouchableOpacity>

                    {/* Divider Line */}
                    <View style={styles.divider} />

                    {/* New Password Fields */}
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

                    {/* Reset Password Button */}
                    <TouchableOpacity
                        style={styles.continueButton}
                        activeOpacity={0.85}
                        onPress={handleResetPassword}
                    >
                        <Text style={styles.continueButtonText}>Reset Password</Text>
                    </TouchableOpacity>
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
        paddingTop: SpacingScale.sm,
        paddingBottom: SpacingScale['2xl'],
        alignItems: 'center',
    },
    topNavigation: {
        width: '100%',
        alignItems: 'flex-start',
        marginBottom: SpacingScale.xs,
    },
    backButton: {
        padding: SpacingScale.xs,
        marginLeft: -SpacingScale.xs,
    },
    logoContainer: {
        marginBottom: SpacingScale.sm,
        alignItems: 'center',
    },
    title: {
        ...Typography.h2,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        marginBottom: SpacingScale.xs,
        textAlign: 'center',
    },
    subtitle: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        textAlign: 'center',
        marginBottom: SpacingScale.lg,
        paddingHorizontal: SpacingScale.md,
    },
    highlightText: {
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: SpacingScale.md,
        marginBottom: SpacingScale.xs,
    },
    otpBox: {
        width: 52,
        height: 54,
        borderWidth: 1.5,
        borderColor: '#48A174',
        borderRadius: BorderRadius.md,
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
        ...Typography.bodyS,
        color: Palette.semantic.error,
        marginBottom: SpacingScale.sm,
        textAlign: 'center',
    },
    resendContainer: {
        marginVertical: SpacingScale.md,
    },
    resendText: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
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
        marginBottom: SpacingScale.lg,
    },
    continueButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
});
