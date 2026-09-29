import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

interface JobClientCardProps {
  clientName: string;
  clientAvatar?: string;
  clientRating: string;
  clientReviewsCount: number;
}

export function JobClientCard({
  clientName,
  clientAvatar,
  clientRating,
  clientReviewsCount,
}: JobClientCardProps) {
  return (
    <View style={styles.clientCard}>
      {clientAvatar ? (
        <Image source={{ uri: clientAvatar }} style={styles.clientAvatar} />
      ) : (
        <View style={[styles.clientAvatar, styles.avatarPlaceholder]}>
          <Ionicons name="person" size={24} color={Palette.primary.darkGreen} />
        </View>
      )}
      <View style={styles.clientMetaFlex}>
        <View style={styles.clientNameRow}>
          <Text style={styles.clientName}>{clientName}</Text>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color={Palette.accent.gold} />
            <Text style={styles.ratingText}>{clientRating}</Text>
          </View>
        </View>
        <Text style={styles.clientSub}>
          Client • {clientReviewsCount} reviews • Verified
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  clientCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  clientAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarPlaceholder: {
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clientMetaFlex: {
    flex: 1,
    gap: 2,
  },
  clientNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clientName: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.accent.paleGold,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  ratingText: {
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.accent.darkGold,
  },
  clientSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
});
