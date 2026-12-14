import RENTALOGO from '@/assets/renta-log';
import { RoleOptionCard } from '@/components/auth/RoleOptionCard';
import { ACCOUNT_TYPES, TRADE_CATEGORY_OPTIONS } from '@/components/mock/onboarding/account-type';
import { AppButton } from '@/components/ui/app-button';
import { LEGAL_URLS, openLegalUrl } from '@/constants/legalUrls';
import { normalizeServiceProviderCategory } from '@/constants/serviceProviderTaxonomy';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useAccountType } from '@/hooks/useAccountType';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const SelectAccountType = () => {
  const {
    router,
    selectedType,
    setSelectedType,
    selectedTrade,
    setSelectedTrade,
    isRegistering,
    handleContinue,
  } = useAccountType();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/(auth)/signup');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Top Back Navigation (returns to mounted Signup screen preserving Step 1 & 2 state) */}
        <View style={styles.topNavigation}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBack}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Back to registration"
          >
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
          </TouchableOpacity>
        </View>

        {/* Logo */}
        <View style={styles.logoContainer}>
          <RENTALOGO />
        </View>

        {/* Title & Subtitle */}
        <Text style={styles.title}>Select Account Type</Text>
        <Text style={styles.subtitle}>
          Choose how you want to use TAPRENT.
        </Text>

        {/* Account Type Option Cards */}
        <View style={styles.optionsContainer}>
          {ACCOUNT_TYPES.map((item) => (
            <RoleOptionCard
              key={item.id}
              id={item.id}
              label={item.label}
              description={item.description}
              isSelected={selectedType === item.id}
              onSelect={setSelectedType}
            />
          ))}
        </View>

        {/* Trade Category Selection for Service Providers */}
        {selectedType === 'Service Provider' && (
          <View style={styles.tradeSection}>
            <Text style={styles.tradeTitle}>Select Your Trade</Text>
            <Text style={styles.tradeSubtitle}>
              You will receive job alerts and requests for this trade.
            </Text>
            <View style={styles.tradeGrid}>
              {TRADE_CATEGORY_OPTIONS.map((trade) => {
                const normalizedSelected = normalizeServiceProviderCategory(selectedTrade);
                const isTradeSelected =
                  selectedTrade === trade.id || normalizedSelected === trade.id;
                return (
                  <TouchableOpacity
                    key={trade.id}
                    activeOpacity={0.8}
                    style={[
                      styles.tradeChip,
                      isTradeSelected && styles.tradeChipSelected,
                    ]}
                    onPress={() => setSelectedTrade(trade.id)}
                    accessibilityRole="radio"
                    accessibilityLabel={trade.label}
                    accessibilityState={{ selected: isTradeSelected }}
                  >
                    <Text
                      style={[
                        styles.tradeChipText,
                        isTradeSelected && styles.tradeChipTextSelected,
                      ]}
                    >
                      {trade.label}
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
            By signing up to create an account, I accept the company&apos;s{' '}
            <Text
              style={styles.footerHighlight}
              onPress={() => void openLegalUrl(LEGAL_URLS.terms)}
              accessibilityRole="link"
            >
              Terms of Use
            </Text>
            {' '}and{' '}
            <Text
              style={styles.footerHighlight}
              onPress={() => void openLegalUrl(LEGAL_URLS.privacy)}
              accessibilityRole="link"
            >
              Privacy Policy
            </Text>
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
    backgroundColor: Surface.canvas,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SpacingScale.xl,
    paddingTop: SpacingScale.xs,
    paddingBottom: SpacingScale['2xl'],
    alignItems: 'center',
  },
  topNavigation: {
    width: '100%',
    alignItems: 'flex-start',
    marginBottom: SpacingScale.xs,
  },
  backButton: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    marginLeft: -SpacingScale.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  logoContainer: {
    marginBottom: SpacingScale.base,
    alignItems: 'center',
  },
  title: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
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
  optionsContainer: {
    width: '100%',
    gap: SpacingScale.md,
    marginBottom: SpacingScale.xl,
  },
  tradeSection: {
    width: '100%',
    backgroundColor: Surface.tint,
    borderRadius: Radii.lg,
    padding: SpacingScale.base,
    marginBottom: SpacingScale.xl,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    gap: SpacingScale.xs,
  },
  tradeTitle: {
    ...Typography.labelL,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  tradeSubtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginBottom: SpacingScale.sm,
  },
  tradeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
  },
  tradeChip: {
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    backgroundColor: Surface.card,
    borderRadius: Radii.pill,
    paddingHorizontal: SpacingScale.base,
    paddingVertical: SpacingScale.sm,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
  },
  tradeChipSelected: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  tradeChipText: {
    ...Typography.labelM,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  tradeChipTextSelected: {
    color: Palette.neutrals.white,
    fontFamily: 'P600',
  },
  continueButton: {
    marginBottom: SpacingScale.lg,
  },
  footerContainer: {
    paddingHorizontal: SpacingScale.md,
    alignItems: 'center',
  },
  footerText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  footerHighlight: {
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    textDecorationLine: 'underline',
  },
});
