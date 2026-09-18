import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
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

const BOOST_PACKAGES = [
  {
    id: 'featured_7',
    title: '7-Day Featured Badge',
    price: '₦5,000',
    duration: '7 Days',
    badge: 'POPULAR',
    icon: 'star-outline',
    features: [
      'Gold verified badge on listing card',
      'Highlighted top position in search results',
      '3x more tenant views on average',
    ],
  },
  {
    id: 'super_30',
    title: '30-Day Super Boost + Home Banner',
    price: '₦15,000',
    duration: '30 Days',
    badge: 'BEST VALUE',
    icon: 'rocket-outline',
    features: [
      'Featured placement on app homepage carousel',
      'Priority rank in search & category filters',
      '10x higher inspection booking requests',
      'Dedicated social media feature',
    ],
  },
  {
    id: 'match_alert_push',
    title: 'Match Alert Instant Push',
    price: '₦10,000',
    duration: 'One-time Push',
    badge: 'INSTANT LEADS',
    icon: 'notifications-outline',
    features: [
      'Instant push notification sent to matching tenants',
      'Direct SMS alert to active home seekers in your LGA',
      'Guaranteed high-intent inquiry leads',
    ],
  },
];

export default function BoostListingScreen() {
  const router = useRouter();
  const { toast, modal } = useToast();

  const [selectedPackage, setSelectedPackage] = useState('featured_7');

  const handleApplyBoost = () => {
    const activePkg = BOOST_PACKAGES.find((p) => p.id === selectedPackage);
    modal.info({
      title: `Confirm ${activePkg?.title}`,
      message: `You will be charged ${activePkg?.price} from your Renta Wallet for ${activePkg?.duration} boost duration.`,
      confirmLabel: 'Pay & Boost Now',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        toast.success(`Boost activated successfully for ${activePkg?.title}!`);
        router.back();
      },
    });
  };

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
          {/* <Ionicons name="sparkles-outline" size={22} color={Palette.neutrals.white} /> */}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <View style={styles.bannerCard}>
          {/* <Ionicons name="trending-up-outline" size={28} color={Palette.primary.darkGreen} /> */}
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerTitle}>Accelerate Property Deals</Text>
            <Text style={styles.bannerSub}>
              Promote your listing to thousands of active verified tenants & buyers looking for properties.
            </Text>
          </View>
        </View>

        {/* Package Selector */}
        <Text style={styles.sectionHeader}>Choose a Boost Package</Text>

        {BOOST_PACKAGES.map((pkg) => {
          const isSelected = selectedPackage === pkg.id;
          return (
            <TouchableOpacity
              key={pkg.id}
              style={[styles.pkgCard, isSelected && styles.pkgCardSelected]}
              activeOpacity={0.85}
              onPress={() => setSelectedPackage(pkg.id)}
            >
              <View style={styles.pkgHeader}>
                <View style={styles.pkgTitleRow}>
                  <View style={styles.pkgIconBox}>
                    <Ionicons
                      name={pkg.icon as any}
                      size={20}
                      color={Palette.primary.darkGreen}
                    />
                  </View>
                  <View style={styles.pkgMeta}>
                    <Text style={styles.pkgTitle}>{pkg.title}</Text>
                    <Text style={styles.pkgDuration}>{pkg.duration}</Text>
                  </View>
                </View>

                <View style={styles.pkgPriceContainer}>
                  <Text style={styles.pkgPrice}>{pkg.price}</Text>
                  <View style={styles.badgeTag}>
                    <Text style={styles.badgeTagText}>{pkg.badge}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.pkgDivider} />

              <View style={styles.featuresList}>
                {pkg.features.map((feat, idx) => (
                  <View key={idx} style={styles.featureItem}>
                    <Ionicons name="checkmark-circle" size={16} color={Palette.primary.darkGreen} />
                    <Text style={styles.featureText}>{feat}</Text>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
          );
        })}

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
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  bannerCard: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 18,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  bannerTextContainer: {
    flex: 1,
  },
  bannerTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.primary.darkGreen,
  },
  bannerSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  sectionHeader: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  pkgCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    gap: SpacingScale.md,
  },
  pkgCardSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: '#FFFFFF',
    shadowColor: Palette.primary.darkGreen,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  pkgHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  pkgTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  pkgIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pkgMeta: {
    flex: 1,
  },
  pkgTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  pkgDuration: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  pkgPriceContainer: {
    alignItems: 'flex-end',
    gap: 4,
  },
  pkgPrice: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
  },
  badgeTag: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  badgeTagText: {
    fontFamily: 'P700',
    fontSize: 9,
    color: '#D97706',
  },
  pkgDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  featuresList: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ink,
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
