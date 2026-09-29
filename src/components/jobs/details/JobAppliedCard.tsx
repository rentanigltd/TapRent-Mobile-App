import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface JobAppliedCardProps {
  appliedDate: string;
  proposedQuote: string;
  proposedNote?: string;
  isWithdrawing: boolean;
  onChatWithClient: () => void;
  onRevokeApplication: () => void;
}

export function JobAppliedCard({
  appliedDate,
  proposedQuote,
  proposedNote,
  isWithdrawing,
  onChatWithClient,
  onRevokeApplication,
}: JobAppliedCardProps) {
  return (
    <View style={styles.appliedCard}>
      <View style={styles.appliedHeaderRow}>
        <View style={styles.appliedBadge}>
          <Ionicons name="checkmark-circle" size={18} color={Palette.primary.darkGreen} />
          <Text style={styles.appliedBadgeText}>Proposal Submitted</Text>
        </View>

        <TouchableOpacity
          style={styles.chatIconBtn}
          onPress={onChatWithClient}
          activeOpacity={0.8}
        >
          <Ionicons name="chatbubbles" size={18} color={Palette.primary.darkGreen} />
          <Text style={styles.chatIconBtnText}>Chat</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.appliedMetaBox}>
        <Text style={styles.appliedDateText}>📅 Submitted on: {appliedDate}</Text>
        <Text style={styles.appliedQuoteText}>
          Your Proposed Fee: <Text style={styles.appliedQuoteVal}>₦{proposedQuote}</Text>
        </Text>
        {proposedNote ? (
          <Text style={styles.appliedNoteText}>"{proposedNote}"</Text>
        ) : null}
      </View>

      {/* Action CTAs */}
      <TouchableOpacity
        style={styles.chatMainBtn}
        activeOpacity={0.85}
        onPress={onChatWithClient}
      >
        <Ionicons name="chatbubbles-outline" size={20} color={Palette.neutrals.white} />
        <Text style={styles.chatMainBtnText}>Chat with Client</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.revokeBtn, isWithdrawing && { opacity: 0.6 }]}
        activeOpacity={0.85}
        disabled={isWithdrawing}
        onPress={onRevokeApplication}
      >
        {isWithdrawing ? (
          <ActivityIndicator color={Palette.semantic.error} size="small" />
        ) : (
          <>
            <Ionicons name="trash-outline" size={18} color={Palette.semantic.error} />
            <Text style={styles.revokeBtnText}>Withdraw Proposal</Text>
          </>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  appliedCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    gap: SpacingScale.md,
  },
  appliedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  appliedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  appliedBadgeText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  chatIconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  chatIconBtnText: {
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  appliedMetaBox: {
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 12,
    padding: SpacingScale.md,
    gap: 4,
  },
  appliedDateText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  appliedQuoteText: {
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  appliedQuoteVal: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  appliedNoteText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    fontStyle: 'italic',
    marginTop: 2,
  },
  chatMainBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  chatMainBtnText: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
  revokeBtn: {
    backgroundColor: Palette.semantic.errorBg,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  revokeBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.semantic.error,
  },
});
