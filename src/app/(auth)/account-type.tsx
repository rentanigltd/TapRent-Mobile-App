import RENTALOGO from '@/assets/renta-log';
import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
import { setAccountType, setAuthenticated } from '@/features/auth/authSlice';
import { useToast } from '@omnitoast/native';
import { useRouter } from 'expo-router';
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

export type AccountTypeOption = 'Tenant' | 'Landlord/Agent' | 'Service Provider';

const ACCOUNT_TYPES: { id: AccountTypeOption; label: string }[] = [
    { id: 'Tenant', label: 'Tenant' },
    { id: 'Landlord/Agent', label: 'Landlord/Agent' },
    { id: 'Service Provider', label: 'Service Provider' },
];

const SelectAccountType = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { toast } = useToast();
    const [selectedType, setSelectedType] = useState<AccountTypeOption | null>(null);

    const handleContinue = () => {
        if (!selectedType) {
            toast.info('Please select an account type to continue');
            return;
        }

        dispatch(setAccountType(selectedType));
        dispatch(setAuthenticated(true));
        toast.success(`Account type set to ${selectedType}`);
        // Route to the app home page
        router.replace('/(app)/(tabs)');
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
                    You can always switch between account types. T & C applies
                </Text>

                {/* Account Type Option Cards */}
                <View style={styles.optionsContainer}>
                    {ACCOUNT_TYPES.map((item) => {
                        const isSelected = selectedType === item.id;
                        return (
                            <TouchableOpacity
                                key={item.id}
                                activeOpacity={0.8}
                                style={[
                                    styles.optionCard,
                                    isSelected && styles.optionCardSelected,
                                ]}
                                onPress={() => setSelectedType(item.id)}
                            >
                                <Text
                                    style={[
                                        styles.optionText,
                                        isSelected && styles.optionTextSelected,
                                    ]}
                                >
                                    {item.label}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {/* Continue Button */}
                <TouchableOpacity
                    style={[
                        styles.continueButton,
                        !selectedType && styles.continueButtonDisabled,
                    ]}
                    activeOpacity={0.85}
                    onPress={handleContinue}
                >
                    <Text style={styles.continueButtonText}>Continue</Text>
                </TouchableOpacity>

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
        paddingTop: SpacingScale['3xl'],
        paddingBottom: SpacingScale.xl,
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    logoContainer: {
        marginBottom: SpacingScale['3xl'],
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
        marginBottom: SpacingScale['2xl'],
        paddingHorizontal: SpacingScale.md,
    },
    optionsContainer: {
        width: '100%',
        gap: SpacingScale.lg,
        marginBottom: SpacingScale['2xl'],
    },
    optionCard: {
        width: '100%',
        height: 64,
        backgroundColor: '#FFFFFF',
        borderRadius: BorderRadius.lg,
        borderWidth: 1.5,
        borderColor: '#E5E7EB',
        justifyContent: 'center',
        alignItems: 'center',
        // Subtle drop shadow matching the image mockup
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 3,
    },
    optionCardSelected: {
        borderColor: Palette.primary.darkGreen,
        backgroundColor: '#F3F9F5',
        borderWidth: 2,
    },
    optionText: {
        ...Typography.h3,
        fontFamily: 'P700',
        fontSize: 22,
        color: Palette.primary.darkGreen,
    },
    optionTextSelected: {
        color: Palette.primary.darkGreen,
    },
    continueButton: {
        backgroundColor: Palette.primary.darkGreen,
        width: 180,
        height: 44,
        borderRadius: BorderRadius.md,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SpacingScale['2xl'],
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
