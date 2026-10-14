import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ReferralHeroCardProps {
  referralCode: string;
  onCopyCode: () => void;
  onShareLink: () => void;
  isLoading?: boolean;
}

export const ReferralHeroCard: React.FC<ReferralHeroCardProps> = ({
  referralCode,
  onCopyCode,
  onShareLink,
  isLoading = false,
}) => {
  const displayCode = referralCode || (isLoading ? 'Loading...' : 'Unavailable');
  const isActionDisabled = !referralCode;

  return (
    <View style={styles.heroCard}>
      <View style={styles.giftIconBox}>
        <Ionicons name="gift" size={32} color={Palette.primary.darkGreen} />
      </View>
      <Text style={styles.heroTitle}>Earn Rewards Per Friend Invited!</Text>
      <Text style={styles.heroSub}>
        Share your unique referral code. When your friend signs up and completes free identity verification, both of you earn rewards!
      </Text>

      {/* Code Box */}
      <View style={styles.codeBox}>
        <View style={styles.codeTextContainer}>
          <Text style={styles.codeLabel}>YOUR REFERRAL CODE</Text>
          <Text style={styles.codeValue}>{displayCode}</Text>
        </View>

        <TouchableOpacity
          style={[styles.copyBtn, isActionDisabled && { opacity: 0.5 }]}
          onPress={onCopyCode}
          activeOpacity={0.8}
          disabled={isActionDisabled}
        >
          <Ionicons name="copy-outline" size={18} color={Palette.primary.darkGreen} />
          <Text style={styles.copyBtnText}>Copy</Text>
        </TouchableOpacity>
      </View>

      {/* Share Action */}
      <TouchableOpacity
        style={[styles.shareBtn, isActionDisabled && { opacity: 0.6 }]}
        onPress={onShareLink}
        activeOpacity={0.85}
        disabled={isActionDisabled}
      >
        <Ionicons name="share-social-outline" size={20} color={Palette.neutrals.white} />
        <Text style={styles.shareBtnText}>Share Invite Link</Text>
      </TouchableOpacity>
    </View>
  );
};


const styles = StyleSheet.create({
  heroCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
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
    backgroundColor: Palette.neutrals.lightGrey,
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
});
