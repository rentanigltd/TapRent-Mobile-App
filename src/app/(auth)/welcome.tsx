import RENTALOGO from '@/assets/renta-log';
import { AuthFooter } from '@/components/auth/auth-footer';
import { SocialAuthButtons } from '@/components/auth/social-auth-buttons';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { setAuthSuccess } from '@/features/auth/authSlice';
import { useLoginMutation } from '@/services/authApi';
import { useToast } from '@omnitoast/native';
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
import { useDispatch } from 'react-redux';

const Welcome = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { toast, modal } = useToast();

    const [loginUser, { isLoading: isLoggingIn }] = useLoginMutation();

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

    const handleLogin = async () => {
        if (!validateForm()) return;

        try {
            const response = await loginUser({
                email: emailOrPhone.trim(),
                password: password.trim(),
            }).unwrap();

            console.log('login response', response);

            if (response.success && response.data) {
                dispatch(
                    setAuthSuccess({
                        token: response.data.access_token,
                        refresh_token: response.data.refresh_token,
                        user: {
                            id: response.data.user.id,
                            full_name: response.data.user.full_name,
                            email: response.data.user.email,
                            phone_number: response.data.user.phone_number,
                            role: response.data.user.role,
                            referral_code: response.data.user.referral_code,
                        },
                    })
                );

                // toast.success(response.message || 'Login successful!');
                router.replace('/(app)/(tabs)');
            } else {
                const errorMessage = response.error || "";
                modal.error({
                    title: "Error",
                    message: errorMessage,
                });
            }
        } catch (err: any) {
            const errorMessage = err?.data?.error || err?.data?.message;
            modal.error({
                title: "Error",
                message: errorMessage,
            });
        }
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
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    bounces={true}
                >
                    {/* Top Logo */}
                    <View style={styles.logoContainer}>
                        <RENTALOGO />
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>Welcome Back</Text>

                    {/* Reusable Social Auth Buttons */}
                    <SocialAuthButtons
                        onApplePress={handleAppleSignIn}
                        onGooglePress={handleGoogleSignIn}
                    />

                    {/* Form Inputs */}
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

                    {/* Reusable Log In Button */}
                    <AppButton
                        title="Log In"
                        onPress={handleLogin}
                        loading={isLoggingIn}
                        style={styles.continueButton}
                    />

                    {/* Reusable Auth Footer with Sign up toggle */}
                    <AuthFooter mode="login" />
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
        flexGrow: 1,
        width: '100%',
        paddingHorizontal: SpacingScale.xl,
        paddingTop: SpacingScale.base,
        paddingBottom: SpacingScale['2xl'],
        alignItems: 'center',
    },
    logoContainer: {
        width: 76,
        height: 76,
        borderRadius: 38,
        backgroundColor: Palette.primary.darkGreen,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SpacingScale.md,
    },
    title: {
        ...Typography.h2,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        marginBottom: SpacingScale.xl,
        textAlign: 'center',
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
        marginTop: SpacingScale.md,
        marginBottom: SpacingScale.lg,
    },
});