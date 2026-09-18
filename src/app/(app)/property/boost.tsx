import { BoostBannerCard } from '@/components/property/boost/BoostBannerCard';
import { BoostPackageCard } from '@/components/property/boost/BoostPackageCard';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useBoostListing } from '@/hooks/useBoostListing';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BoostListingScreen() {
  const {
    router,
    toast,
    boostPackages,
    selectedPackage,
    setSelectedPackage,
    handleApplyBoost,
  } = useBoostListing();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Boost Property Listing</Text>
        <TouchableOpacity
          onPress={() => toast.info('Boosted listings get up to 10x more tenant inquiries.')}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="sparkles-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <BoostBannerCard />

        {/* Package Selector */}
        <Text style={styles.sectionHeader}>Choose a Boost Package</Text>

        {boostPackages.map((pkg) => (
          <BoostPackageCard
            key={pkg.id}
            pkg={pkg}
            isSelected={selectedPackage === pkg.id}
            onSelect={setSelectedPackage}
          />
        ))}

        {/* Action Button */}
        <TouchableOpacity
          style={styles.boostBtn}
          activeOpacity={0.85}
          onPress={handleApplyBoost}
        >
          <Ionicons name="rocket-outline" size={20} color={Palette.neutrals.white} />
          <Text style={styles.boostBtnText}>Activate Boost Package</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  sectionHeader: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  boostBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: SpacingScale.sm,
    marginBottom: SpacingScale.lg,
  },
  boostBtnText: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.white,
  },
});
