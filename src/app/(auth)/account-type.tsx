import RENTALOGO from '@/assets/renta-log';
import { AppButton } from '@/components/ui/app-button';
import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
import { AccountRole } from '@/features/auth/authSlice';
import { useRegisterMutation } from '@/services/authApi';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';

const ACCOUNT_TYPES: { id: AccountRole; label: string; description: string }[] = [
    { id: 'Tenant', label: 'Tenant', description: 'Search listings, book inspections in escrow, and submit service requests.' },
    { id: 'Landlord', label: 'Landlord', description: 'Direct listings (no agency fees), self-managed calendar, and delegate to Agents.' },
    { id: 'Agent', label: 'Agent', description: 'List with agency fees, track analytics, monthly availability re-validation, legal docs.' },
    { id: 'Service Provider', label: 'Service Provider', description: 'Trade-isolated job alerts, direct client messaging, 30-day free trial.' },
];

const TRADE_CATEGORIES = [
    'Plumbing & Water Systems',
    'Electrical & Power',
    'Cleaning & Housekeeping',
    'Moving & Haulage',
    'Carpentry & Woodwork',
    'Painting & Decoration',
];

const SelectAccountType = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { toast } = useToast();
    const params = useLocalSearchParams<{
        fullName?: string;
        phoneNumber?: string;
        email?: string;
        password?: string;
        confirmPassword?: string;
        referralCode?: string;
    }>();

    const [selectedType, setSelectedType] = useState<AccountRole | null>('Landlord');
    const [selectedTrade, setSelectedTrade] = useState<string>('Plumbing & Water Systems');

    const [registerUser, { isLoading: isRegistering }] = useRegisterMutation();

    const handleContinue = async () => {
        if (!selectedType) {
            toast.info('Please select an account type to continue');
            return;
        }

        // Map role string to API spec
        let backendRole: 'tenant' | 'landlord' | 'agent' | 'service_provider' = 'tenant';
        if (selectedType === 'Landlord') backendRole = 'landlord';
        else if (selectedType === 'Agent') backendRole = 'agent';
        else if (selectedType === 'Service Provider') backendRole = 'service_provider';

        const payload = {
            password: params.password || '',
            confirm_password: params.confirmPassword || params.password || '',
            full_name: params.fullName || '',
            phone_number: params.phoneNumber || '',
            email: params.email || '',
            role: backendRole,
            referral_code: params.referralCode ? params.referralCode : undefined,
        };

        console.log('Register Payload:', payload);

        try {
            const response = await registerUser(payload).unwrap();
            console.log('Register Response:', response);


            if (response.success && response.data) {
                toast.success(response.message || 'Account registered! Please verify your phone number.');
                router.push({
                    pathname: '/(auth)/verify-otp',
                    params: {
                        phoneNumber: params.phoneNumber || payload.phone_number,
                        email: params.email || payload.email,
                        token: response.data.token,
                        userId: response.data.user?.id,
                        fullName: response.data.user?.full_name || params.fullName,
                        role: response.data.user?.role || backendRole,
                        tradeCategory: selectedType === 'Service Provider' ? selectedTrade : undefined,
                        mode: 'signup',
                    },
                });
            } else {
                toast.error(response.error || 'Registration failed');
            }
        } catch (err: any) {
            console.log('Register catch error:', JSON.stringify(err));
            let errorMessage = 'Failed to register account. Please try again.';
            if (err?.status === 'FETCH_ERROR') {
                errorMessage = 'Network error: Unable to connect to server.';
            } else if (err?.status === 'PARSING_ERROR' || err?.originalStatus === 404) {
                errorMessage = 'API endpoint not found (404). Please restart your Metro dev server.';
            } else if (err?.data) {
                if (typeof err.data.message === 'string') {
                    errorMessage = err.data.message;
                } else if (Array.isArray(err.data.message) && err.data.message.length > 0) {
                    errorMessage = err.data.message.join(', ');
                } else if (typeof err.data.error === 'string' && err.data.error !== 'Bad Request') {
                    errorMessage = err.data.error;
                }
            } else if (typeof err?.error === 'string') {
                errorMessage = err.error;
            }
            toast.error(errorMessage);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Logo */}
                <View style={styles.logoContainer}>
                    <RENTALOGO />
                </View>

                {/* Title & Subtitle */}
                <Text style={styles.title}>Select Account Type</Text>
                <Text style={styles.subtitle}>
                    Select your role to access tailored tools and features. Terms & Conditions apply.
                </Text>

                {/* Account Type Option Cards */}
                <View style={styles.optionsContainer}>
                    {ACCOUNT_TYPES.map((item) => {
                        const isSelected = selectedType === item.id;
                        return (
                            <TouchableOpacity
                                key={item.id}
                                activeOpacity={0.85}
                                style={[
                                    styles.optionCard,
                                    isSelected && styles.optionCardSelected,
                                ]}
                                onPress={() => setSelectedType(item.id)}
                            >
                                <View style={styles.cardHeaderRow}>
                                    <Text
                                        style={[
                                            styles.optionText,
                                            isSelected && styles.optionTextSelected,
                                        ]}
                                    >
                                        {item.label}
                                    </Text>
                                    {isSelected && (
                                        <Ionicons name="checkmark-circle" size={22} color={Palette.primary.darkGreen} />
                                    )}
                                </View>
                                <Text style={styles.optionDescription}>{item.description}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Trade Category Isolation Selection for Service Providers */}
                {selectedType === 'Service Provider' && (
                    <View style={styles.tradeSection}>
                        <Text style={styles.tradeTitle}>Select Primary Trade Category</Text>
                        <Text style={styles.tradeSubtitle}>
                            Trade Isolation: You will strictly receive job alerts and searches within this selected trade.
                        </Text>
                        <View style={styles.tradeGrid}>
                            {TRADE_CATEGORIES.map((trade) => {
                                const isTradeSelected = selectedTrade === trade;
                                return (
                                    <TouchableOpacity
                                        key={trade}
                                        activeOpacity={0.8}
                                        style={[
                                            styles.tradeChip,
                                            isTradeSelected && styles.tradeChipSelected,
                                        ]}
                                        onPress={() => setSelectedTrade(trade)}
                                    >
                                        <Text
                                            style={[
                                                styles.tradeChipText,
                                                isTradeSelected && styles.tradeChipTextSelected,
                                            ]}
                                        >
                                            {trade}
                                        </Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>
                )}

                {/* Continue Button */}
                <AppButton
                    title="Continue"
                    onPress={handleContinue}
                    loading={isRegistering}
                    disabled={!selectedType || isRegistering}
                    style={styles.continueButton}
                />

                {/* Terms Footer */}
                <View style={styles.footerContainer}>
                    <Text style={styles.footerText}>
                        By signing up to create an account, I accept the company's{' '}
                        <Text style={styles.footerHighlight}>Terms of Use and Privacy Policies</Text>
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default SelectAccountType;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: SpacingScale.xl,
        paddingTop: SpacingScale['2xl'],
        paddingBottom: SpacingScale.xl,
        alignItems: 'center',
    },
    logoContainer: {
        marginBottom: SpacingScale.xl,
        alignItems: 'center',
    },
    title: {
        ...Typography.h2,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        marginBottom: SpacingScale['2xs'],
        textAlign: 'center',
    },
    subtitle: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: '#A0A0A0',
        textAlign: 'center',
        marginBottom: SpacingScale.xl,
        paddingHorizontal: SpacingScale.md,
    },
    optionsContainer: {
        width: '100%',
        gap: SpacingScale.md,
        marginBottom: SpacingScale.xl,
    },
    optionCard: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: BorderRadius.lg,
        borderWidth: 1.5,
        borderColor: '#E5E7EB',
        paddingHorizontal: SpacingScale.md,
        paddingVertical: 14,
        gap: 4,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 2,
    },
    optionCardSelected: {
        borderColor: Palette.primary.darkGreen,
        backgroundColor: '#F3F9F5',
        borderWidth: 2,
    },
    cardHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    optionText: {
        ...Typography.h3,
        fontFamily: 'P700',
        fontSize: 18,
        color: Palette.primary.darkGreen,
    },
    optionTextSelected: {
        color: Palette.primary.darkGreen,
    },
    optionDescription: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        fontSize: 12,
        lineHeight: 16,
    },
    tradeSection: {
        width: '100%',
        backgroundColor: Palette.primary.paleGreen,
        borderRadius: 16,
        padding: SpacingScale.md,
        marginBottom: SpacingScale.xl,
        borderWidth: 1,
        borderColor: Palette.primary.lightGreen,
        gap: 6,
    },
    tradeTitle: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    tradeSubtitle: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        fontSize: 11,
        lineHeight: 15,
        marginBottom: 6,
    },
    tradeGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 6,
    },
    tradeChip: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderWidth: 1,
        borderColor: '#D1D5DB',
    },
    tradeChipSelected: {
        backgroundColor: Palette.primary.darkGreen,
        borderColor: Palette.primary.darkGreen,
    },
    tradeChipText: {
        ...Typography.caption,
        fontFamily: 'P500',
        color: Palette.neutrals.ink,
        fontSize: 11,
    },
    tradeChipTextSelected: {
        color: Palette.neutrals.white,
        fontFamily: 'P700',
    },
    continueButton: {
        backgroundColor: Palette.primary.darkGreen,
        width: '100%',
        height: 48,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SpacingScale.xl,
    },
    continueButtonDisabled: {
        opacity: 0.6,
    },
    continueButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    footerContainer: {
        paddingHorizontal: SpacingScale.lg,
        alignItems: 'center',
    },
    footerText: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: '#A0A0A0',
        textAlign: 'center',
        lineHeight: 18,
    },
    footerHighlight: {
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
});
