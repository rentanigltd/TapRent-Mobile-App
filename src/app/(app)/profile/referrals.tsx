import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectUser } from '@/features/auth/authSelectors';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

export default function ReferralsScreen() {
  const router = useRouter();
  const { toast } = useToast();
  const user = useSelector(selectUser);

  const referralCode = `RENTA-${(user?.id || '9921').slice(-4).toUpperCase()}`;
  const shareUrl = `https://renta.app/invite?code=${referralCode}`;

  const handleCopyCode = () => {
    toast.success(`Referral Code ${referralCode} copied to clipboard!`);
  };

  const handleShareLink = async () => {
    try {
      await Share.share({
        message: `Join me on Renta App - Nigeria's premier real estate & housing platform! Use my code ${referralCode} when signing up: ${shareUrl}`,
      });
    } catch (error) {
      toast.info(`Share link: ${shareUrl}`);
    }
  };

  const handleRedeem = () => {
    toast.success('Reward points converted into ₦5,000 Wallet balance!');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Refer & Earn Rewards</Text>
        <TouchableOpacity
          onPress={() => toast.info('Earn ₦2,000 for every active referral!')}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="gift-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Banner Hero */}
        <View style={styles.heroCard}>
          <View style={styles.giftIconBox}>
            <Ionicons name="gift" size={32} color={Palette.primary.darkGreen} />
          </View>
          <Text style={styles.heroTitle}>Earn ₦2,000 Per Friend Invited!</Text>
          <Text style={styles.heroSub}>
            Share your unique referral code with friends, tenants, and landlords. Both of you get rewarded!
          </Text>

          {/* Code Box */}
          <View style={styles.codeBox}>
            <View style={styles.codeTextContainer}>
              <Text style={styles.codeLabel}>YOUR REFERRAL CODE</Text>
              <Text style={styles.codeValue}>{referralCode}</Text>
            </View>

            <TouchableOpacity style={styles.copyBtn} onPress={handleCopyCode} activeOpacity={0.8}>
              <Ionicons name="copy-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.copyBtnText}>Copy</Text>
            </TouchableOpacity>
          </View>

          {/* Share Action */}
          <TouchableOpacity style={styles.shareBtn} onPress={handleShareLink} activeOpacity={0.85}>
            <Ionicons name="share-social-outline" size={20} color={Palette.neutrals.white} />
            <Text style={styles.shareBtnText}>Share Invite Link</Text>
          </TouchableOpacity>
        </View>

        {/* Reward Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statVal}>3</Text>
            <Text style={styles.statLabel}>Invited Friends</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statVal, { color: '#059669' }]}>₦6,000</Text>
            <Text style={styles.statLabel}>Total Earned</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={[styles.statVal, { color: '#D97706' }]}>2,500</Text>
            <Text style={styles.statLabel}>Reward Points</Text>
          </View>
        </View>

        {/* How It Works */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>How Referrals Work</Text>

          <View style={styles.stepRow}>
            <View style={styles.stepNumBox}>
              <Text style={styles.stepNum}>1</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Share Your Code</Text>
              <Text style={styles.stepSub}>Send your code or invite link to friends via WhatsApp, SMS, or social media.</Text>
            </View>
          </View>

          <View style={styles.stepRow}>
            <View style={styles.stepNumBox}>
              <Text style={styles.stepNum}>2</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Friend Signs Up</Text>
              <Text style={styles.stepSub}>They register an account using your referral code during signup.</Text>
            </View>
          </View>

          <View style={styles.stepRow}>
            <View style={styles.stepNumBox}>
              <Text style={styles.stepNum}>3</Text>
            </View>
            <View style={styles.stepContent}>
              <Text style={styles.stepTitle}>Get Paid Instantly</Text>
              <Text style={styles.stepSub}>Receive ₦2,000 credit directly into your Renta Wallet on their first activity.</Text>
            </View>
          </View>
        </View>

        {/* Redeem Button */}
        <TouchableOpacity style={styles.redeemBtn} onPress={handleRedeem} activeOpacity={0.85}>
          <Ionicons name="wallet-outline" size={20} color={Palette.primary.darkGreen} />
          <Text style={styles.redeemBtnText}>Redeem Points to Wallet Balance</Text>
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
  giftIconBox: {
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
    fontSize: 18,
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
  codeBox: {
    width: '100%',
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  codeTextContainer: {},
  codeLabel: {
    fontFamily: 'P700',
    fontSize: 10,
    color: Palette.neutrals.ash,
    letterSpacing: 0.5,
  },
  codeValue: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.primary.darkGreen,
    letterSpacing: 1,
    marginTop: 2,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  copyBtnText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  shareBtn: {
    width: '100%',
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  shareBtnText: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statCard: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statVal: {
    fontFamily: 'P700',
    fontSize: 17,
    color: Palette.primary.darkGreen,
  },
  statLabel: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
    textAlign: 'center',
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
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SpacingScale.md,
  },
  stepNumBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNum: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.primary.darkGreen,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  stepSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
    lineHeight: 16,
  },
  redeemBtn: {
    backgroundColor: Palette.primary.paleGreen,
    height: 50,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: SpacingScale.lg,
  },
  redeemBtnText: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.primary.darkGreen,
  },
});
