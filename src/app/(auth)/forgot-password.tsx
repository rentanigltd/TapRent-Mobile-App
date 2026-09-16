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

const ForgotPassword = () => {
    const router = useRouter();
    const { toast } = useToast();

    const [email, setEmail] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [errors, setErrors] = useState<{ email?: string; phoneNumber?: string }>({});

    const validateForm = () => {
        const newErrors: { email?: string; phoneNumber?: string } = {};
        if (!email.trim()) {
            newErrors.email = 'Email address is required';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        if (!phoneNumber.trim()) {
            newErrors.phoneNumber = 'Phone number is required';
        } else if (phoneNumber.length < 10) {
            newErrors.phoneNumber = 'Please enter a valid phone number';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSendOTP = () => {
        if (!validateForm()) return;
        toast.info('OTP code sent to your email and phone number.');
        router.push({
            pathname: '/(auth)/verify-otp',
            params: { email, phoneNumber },
        });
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
                    {/* Back Button & Header */}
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

                    {/* Title & Subtitle */}
                    <Text style={styles.title}>Forgot Password</Text>
                    <Text style={styles.subtitle}>
                        Enter your registered email address and phone number to receive a verification OTP code.
                    </Text>

                    {/* Inputs */}
                    <AppInput
                        label="Email Address"
                        placeholder="username@gmail.com"
                        value={email}
                        onChangeText={(text) => {
                            setEmail(text);
                            if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        error={errors.email}
                    />

                    <AppInput
                        label="Phone Number"
                        placeholder="08123456789"
                        value={phoneNumber}
                        onChangeText={(text) => {
                            setPhoneNumber(text);
                            if (errors.phoneNumber) setErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                        }}
                        keyboardType="phone-pad"
                        maxLength={11}
                        leftAccessory={
                            <View style={styles.countryCodeBadge}>
                                <Text style={styles.countryCodeText}>+234</Text>
                            </View>
                        }
                        error={errors.phoneNumber}
                    />

                    {/* Send Code Button */}
                    <TouchableOpacity
                        style={styles.continueButton}
                        activeOpacity={0.85}
                        onPress={handleSendOTP}
                    >
                        <Text style={styles.continueButtonText}>Send Code</Text>
                    </TouchableOpacity>

                    {/* Back to Login Link */}
                    <View style={styles.accountLinkContainer}>
                        <Text style={styles.accountLinkPrompt}>Remember your password? </Text>
                        <TouchableOpacity onPress={() => router.replace('/(auth)/welcome')}>
                            <Text style={styles.accountLinkHighlight}>Log in</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default ForgotPassword;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: Palette.neutrals.white,
    },
    keyboardAvoidingView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        width: '100%',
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
        marginBottom: SpacingScale.xl,
        paddingHorizontal: SpacingScale.md,
    },
    countryCodeBadge: {
        paddingRight: SpacingScale.xs,
        marginRight: SpacingScale.xs,
        borderRightWidth: 1,
        borderRightColor: '#D1D5DB',
        justifyContent: 'center',
    },
    countryCodeText: {
        ...Typography.bodyM,
        fontFamily: 'P600',
        color: Palette.primary.darkGreen,
    },
    continueButton: {
        backgroundColor: Palette.primary.darkGreen,
        width: 180,
        height: 44,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: SpacingScale.lg,
        marginBottom: SpacingScale.lg,
    },
    continueButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    accountLinkContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: SpacingScale.md,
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
});
