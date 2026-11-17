import { MoreHeader, MoreMenuSection, MoreProfileCard } from '@/components/more';
import { Palette, SpacingScale } from '@/constants/theme';
import { useMoreMenu } from '@/hooks/useMoreMenu';
import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const More = () => {
  const {
    userName,
    userEmail,
    userPhone,
    userAvatar,
    accountType,
    isServiceProvider,
    tradeCategoryLabel,
    renderPlanStatusText,
    handleSupportPress,
    handleProfilePress,
    handleWalletPress,
    menuSections,
  } = useMoreMenu();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <MoreHeader onSupportPress={handleSupportPress} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <MoreProfileCard
          userName={userName}
          userEmail={userEmail}
          userPhone={userPhone}
          userAvatar={userAvatar}
          accountType={accountType}
          isServiceProvider={isServiceProvider}
          tradeCategoryLabel={tradeCategoryLabel}
          planStatusContent={renderPlanStatusText()}
          onPressProfile={handleProfilePress}
          onPressWallet={handleWalletPress}
        />

        {menuSections.map((section) => (
          <MoreMenuSection key={section.id} section={section} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default More;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.lg,
  },
});
