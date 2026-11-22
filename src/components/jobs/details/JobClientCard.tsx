import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface JobClientCardProps {
  clientName: string;
  clientAvatar?: string;
  clientRating: string;
  clientReviewsCount: number;
  onChat?: () => void;
  isRedacted?: boolean;
}

export function JobClientCard({
  clientName,
  clientAvatar,
  clientRating,
  clientReviewsCount,
  onChat,
  isRedacted = false,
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
          <View style={{ flex: 1 }}>
            <Text style={styles.clientName}>{clientName}</Text>
            <Text style={styles.clientSub}>
              Client • {clientReviewsCount} reviews • Verified
            </Text>
          </View>

          {/* Right Action Column: Rating Badge with Message button right underneath */}
          <View style={styles.ratingAndMessageColumn}>
            <View style={styles.ratingBadge}>
              <Ionicons name="star" size={12} color={Palette.accent.gold} />
              <Text style={styles.ratingText}>{clientRating}</Text>
            </View>

            {onChat && (
              <TouchableOpacity
                style={[
                  styles.messageActionBtn,
                  isRedacted && styles.messageActionBtnDisabled,
                ]}
                onPress={onChat}
                disabled={isRedacted}
                activeOpacity={0.8}
              >
                <Ionicons
                  name="chatbubble-ellipses"
                  size={12}
                  color={isRedacted ? '#9CA3AF' : Palette.primary.darkGreen}
                />
                <Text
                  style={[
                    styles.messageActionText,
                    isRedacted && { color: '#9CA3AF' },
                  ]}
                >
                  Message
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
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
  },
  clientNameRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  clientName: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    flexShrink: 1,
  },
  clientSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
    flexShrink: 1,
  },
  ratingAndMessageColumn: {
    alignItems: 'flex-end',
    flexShrink: 0,
    gap: 6,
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
  messageActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  messageActionBtnDisabled: {
    backgroundColor: '#F3F4F6',
  },
  messageActionText: {
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
});
