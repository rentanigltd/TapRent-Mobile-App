import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType } from '@/features/auth/authSelectors';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

export default function PremiumScreen() {
  const router = useRouter();
  const { toast, modal } = useToast();
  const accountType = useSelector(selectAccountType);

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('annual');

  const getPlanDetails = () => {
    switch (accountType) {
      case 'Landlord':
        return {
          title: 'Landlord Unlimited',
          monthlyPrice: '₦9,999',
          annualPrice: '₦7,999',
          features: [
            'Post unlimited direct property listings',
            'No agency commission fees charged',
            'Automated SMS rent due reminders to tenants',
            'Full access to Legal Vault contract generator',
            'Tenant background credit check tools',
          ],
        };
      case 'Agent':
        return {
          title: 'Agent Pro Plan',
          monthlyPrice: '₦14,999',
          annualPrice: '₦11,999',
          features: [
            'Post unlimited property listings across states',
            'Top search ranking boost for all active listings',
            'Lead phone call analytics & inquiry tracking',
            'Verified Agent badge on public directory',
            'Direct tenant application management portal',
          ],
        };
      case 'Service Provider':
        return {
          title: 'Artisan Job Plug Pro',
          monthlyPrice: '₦4,999',
          annualPrice: '₦3,999',
          features: [
            'Top listing placement in trade directory',
            'Direct phone call & WhatsApp client connection',
            '0% platform commission on completed jobs',
            'Job request push notifications in real-time',
            'Verified Service Provider badge',
          ],
        };
      default:
        return {
          title: 'Tenant Pro VIP',
          monthlyPrice: '₦2,999',
          annualPrice: '₦1,999',
          features: [
            'Verified Tenant badge on application submissions',
            'Priority inspection booking with landlords',
            'Instant Match Alert notifications for new listings',
            '0% processing fee on rent wallet transfers',
            'Free tenancy agreement downloads in Vault',
          ],
        };
    }
  };

  const plan = getPlanDetails();

  const handleSubscribe = () => {
    const price = billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice;
    modal.info({
      title: `Subscribe to ${plan.title}`,
      message: `Total charge: ${price}/month (billed ${billingCycle}). Cancel anytime from app settings.`,
      confirmLabel: 'Pay & Activate',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        toast.success(`Welcome to ${plan.title}! Your premium perks are now active.`);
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
        <Text style={styles.headerTitle}>Renta Premium</Text>
        <TouchableOpacity
          onPress={() => toast.info('Unlock maximum reach & role privileges.')}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="diamond-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Diamond Hero Card */}
        <View style={styles.heroCard}>
          <View style={styles.diamondIconBox}>
            <Ionicons name="diamond" size={36} color={Palette.primary.darkGreen} />
          </View>

          <Text style={styles.heroTitle}>{plan.title}</Text>
          <Text style={styles.heroSub}>Designed specifically to supercharge your {accountType} workspace.</Text>

          {/* Billing Toggle */}
          <View style={styles.toggleRow}>
            <TouchableOpacity
              style={[styles.toggleBtn, billingCycle === 'monthly' && styles.toggleBtnActive]}
              onPress={() => setBillingCycle('monthly')}
            >
              <Text style={[styles.toggleText, billingCycle === 'monthly' && styles.toggleTextActive]}>
                Monthly
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.toggleBtn, billingCycle === 'annual' && styles.toggleBtnActive]}
              onPress={() => setBillingCycle('annual')}
            >
              <Text style={[styles.toggleText, billingCycle === 'annual' && styles.toggleTextActive]}>
                Annual (Save 20%)
              </Text>
            </TouchableOpacity>
          </View>

          {/* Pricing Box */}
          <View style={styles.priceBox}>
            <Text style={styles.priceAmount}>
              {billingCycle === 'annual' ? plan.annualPrice : plan.monthlyPrice}
            </Text>
            <Text style={styles.priceSub}>/ month</Text>
          </View>
        </View>

        {/* Feature List */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>What's Included in {plan.title}</Text>

          <View style={styles.featureList}>
            {plan.features.map((feat, idx) => (
              <View key={idx} style={styles.featureRow}>
                <View style={styles.checkIconBox}>
                  <Ionicons name="checkmark" size={16} color={Palette.primary.darkGreen} />
                </View>
                <Text style={styles.featureText}>{feat}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Guarantee Note */}
        <View style={styles.guaranteeCard}>
          <Ionicons name="shield-checkmark-outline" size={24} color={Palette.primary.darkGreen} />
          <View style={styles.guaranteeTextFlex}>
            <Text style={styles.guaranteeTitle}>30-Day Satisfaction Guarantee</Text>
            <Text style={styles.guaranteeSub}>Cancel anytime without lock-in contracts or hidden fees.</Text>
          </View>
        </View>

        {/* Subscribe CTA */}
        <TouchableOpacity style={styles.subscribeBtn} activeOpacity={0.85} onPress={handleSubscribe}>
          <Ionicons name="flash-outline" size={20} color={Palette.neutrals.white} />
          <Text style={styles.subscribeBtnText}>Upgrade Now - {plan.title}</Text>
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
  heroCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.sm,
  },
  diamondIconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  heroTitle: {
    fontFamily: 'P700',
    fontSize: 20,
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  heroSub: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    padding: 4,
    marginTop: 8,
    width: '100%',
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  toggleBtnActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  toggleText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  toggleTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: 6,
  },
  priceAmount: {
    fontFamily: 'P700',
    fontSize: 28,
    color: Palette.primary.darkGreen,
  },
  priceSub: {
    fontFamily: 'P500',
    fontSize: 14,
    color: Palette.neutrals.ash,
    marginLeft: 4,
  },
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.md,
  },
  sectionTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  featureList: {
    gap: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  checkIconBox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ink,
    flex: 1,
  },
  guaranteeCard: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  guaranteeTextFlex: {
    flex: 1,
  },
  guaranteeTitle: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  guaranteeSub: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  subscribeBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 52,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: SpacingScale.lg,
  },
  subscribeBtnText: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.white,
  },
});
