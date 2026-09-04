import RENTALOGO from '@/assets/renta-log';
import { AppInput } from '@/components/ui/app-input';
import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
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

import { setAuthenticated } from '@/features/auth/authSlice';
import { useDispatch } from 'react-redux';

const Welcome = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { toast, modal } = useToast();


    const [emailOrPhone, setEmailOrPhone] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ emailOrPhone?: string; password?: string }>({});

    const validateForm = () => {
        const newErrors: { emailOrPhone?: string; password?: string } = {};
        if (!emailOrPhone.trim()) {
            newErrors.emailOrPhone = 'Email or phone number is required';
        }
        if (!password.trim()) {
            newErrors.password = 'Password is required';
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleLogin = () => {
        if (!validateForm()) return;
        modal.success({
            title: 'Success',
            message: 'Login Successful!',
            confirmLabel: 'OK',
            onConfirm: () => {
                dispatch(setAuthenticated(true));
                router.replace('/(app)/(tabs)');
            },
        });
    };

    const handleAppleSignIn = () => {
        toast.info('Connecting to Apple...');
    };

    const handleGoogleSignIn = () => {
        toast.info('Connecting to Google...');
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
                    {/* Top Logo */}
                    <View style={styles.logoContainer}>
                        <RENTALOGO />
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>Welcome Back</Text>

                    {/* Social Buttons */}
                    <TouchableOpacity
                        style={styles.socialButton}
                        activeOpacity={0.8}
                        onPress={handleAppleSignIn}
                    >
                        <Ionicons name="logo-apple" size={20} color="#FFFFFF" style={styles.socialIcon} />
                        <Text style={styles.socialButtonText}>Continue with Apple</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.socialButton}
                        activeOpacity={0.8}
                        onPress={handleGoogleSignIn}
                    >
                        <Ionicons name="logo-google" size={20} color="#FFFFFF" style={styles.socialIcon} />
                        <Text style={styles.socialButtonText}>Continue with Google</Text>
                    </TouchableOpacity>

                    {/* Divider */}
                    <View style={styles.dividerContainer}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>Or fill details manually</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Form */}
                    <AppInput
                        label="Email or Phone Number"
                        placeholder="username@gmail.com"
                        value={emailOrPhone}
                        onChangeText={(text) => {
                            setEmailOrPhone(text);
                            if (errors.emailOrPhone) setErrors((prev) => ({ ...prev, emailOrPhone: undefined }));
                        }}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        error={errors.emailOrPhone}
                    />

                    <AppInput
                        label="Password"
                        placeholder="enter your password"
                        value={password}
                        onChangeText={(text) => {
                            setPassword(text);
                            if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                        }}
                        isPassword={true}
                        error={errors.password}
                    />

                    <TouchableOpacity
                        activeOpacity={0.7}
                        style={styles.forgotPasswordContainer}
                        onPress={() => {
                            router.push('/(auth)/forgot-password');
                        }}
                    >
                        <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                    </TouchableOpacity>

                    {/* Continue / Log In Button */}
                    <TouchableOpacity
                        style={styles.continueButton}
                        activeOpacity={0.85}
                        onPress={handleLogin}
                    >
                        <Text style={styles.continueButtonText}>Log In</Text>
                    </TouchableOpacity>

                    {/* Sign Up Link */}
                    <View style={styles.accountLinkContainer}>
                        <Text style={styles.accountLinkPrompt}>Don't have an account? </Text>
                        <TouchableOpacity onPress={() => router.push('/(auth)/signup')}>
                            <Text style={styles.accountLinkHighlight}>Sign up</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Terms Footer */}
                    <Text style={styles.termsText}>
                        By signing up to create an account, I accept the company's{' '}
                        <Text style={styles.termsBold}>Terms of Use and Privacy Policies</Text>
                    </Text>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default Welcome;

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
        paddingTop: SpacingScale.base,
        paddingBottom: SpacingScale['2xl'],
        alignItems: 'center',
    },
    logoContainer: {
        marginBottom: SpacingScale.sm,
        alignItems: 'center',
    },
    title: {
        ...Typography.h2,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        marginBottom: SpacingScale.xl,
        textAlign: 'center',
    },
    socialButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Palette.primary.darkGreen,
        width: '100%',
        height: 48,
        borderRadius: BorderRadius.md,
        marginBottom: SpacingScale.md,
    },
    socialIcon: {
        marginRight: SpacingScale.sm,
    },
    socialButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P600',
        color: Palette.neutrals.white,
    },
    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        marginVertical: SpacingScale.lg,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#D1D5DB',
    },
    dividerText: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        paddingHorizontal: SpacingScale.sm,
    },
    forgotPasswordContainer: {
        alignSelf: 'flex-end',
        marginBottom: SpacingScale.lg,
        marginTop: -SpacingScale.xs,
    },
    forgotPasswordText: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        color: Palette.primary.forestGreen,
    },
    continueButton: {
        backgroundColor: Palette.primary.darkGreen,
        width: 180,
        height: 44,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: SpacingScale.md,
        marginBottom: SpacingScale.sm,
    },
    continueButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    accountLinkContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SpacingScale['2xl'],
    },
    accountLinkPrompt: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
    },
    accountLinkHighlight: {
        ...Typography.bodyS,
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
    },
    termsBold: {
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
});