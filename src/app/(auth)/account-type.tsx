import RENTALOGO from '@/assets/renta-log';
import { RoleOptionCard } from '@/components/auth/RoleOptionCard';
import { ACCOUNT_TYPES, TRADE_CATEGORY_OPTIONS } from '@/components/mock/onboarding/account-type';
import { AppButton } from '@/components/ui/app-button';
import { normalizeServiceProviderCategory } from '@/constants/serviceProviderTaxonomy';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useAccountType } from '@/hooks/useAccountType';
import React from 'react';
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
    selectedType,
    setSelectedType,
    selectedTrade,
    setSelectedTrade,
    isRegistering,
    handleContinue,
  } = useAccountType();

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
          Choose how you want to use TapRent.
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
    backgroundColor: Palette.neutrals.white,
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
    color: Palette.neutrals.silver,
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
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: Palette.neutrals.fog,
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
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.xl,
  },
  footerContainer: {
    paddingHorizontal: SpacingScale.lg,
    alignItems: 'center',
  },
  footerText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.silver,
    textAlign: 'center',
    lineHeight: 18,
  },
  footerHighlight: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
});
