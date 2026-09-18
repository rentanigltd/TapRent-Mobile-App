import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface TenantInviteFormCardProps {
  inviteInput: string;
  onInviteInputChange: (text: string) => void;
  onSendInvite: () => void;
}

export function TenantInviteFormCard({
  inviteInput,
  onInviteInputChange,
  onSendInvite,
}: TenantInviteFormCardProps) {
  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>Invite Prospective Tenant</Text>
      <Text style={styles.sectionSub}>
        Send an invitation link to onboard your tenant, verify identity, and sign lease agreements digitally.
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Tenant Phone Number or Email</Text>
        <TextInput
          style={styles.textInput}
          placeholder="e.g. tenant@example.com or 08012345678"
          placeholderTextColor={Palette.neutrals.silver}
          value={inviteInput}
          onChangeText={onInviteInputChange}
        />
      </View>

      <TouchableOpacity style={styles.sendBtn} activeOpacity={0.85} onPress={onSendInvite}>
        <Ionicons name="paper-plane-outline" size={18} color={Palette.neutrals.white} />
        <Text style={styles.sendBtnText}>Send Invitation Link</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.sm,
  },
  sectionTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  sectionSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    lineHeight: 18,
  },
  inputGroup: {
    gap: 6,
    marginTop: 4,
  },
  inputLabel: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
  },
  textInput: {
    backgroundColor: Palette.neutrals.lightGrey,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 12,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  sendBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  sendBtnText: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
});
