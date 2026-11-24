import { BorderRadius, Palette, SpacingScale } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface SettingsProfileCardProps {
  name?: string;
  email?: string;
  role: string;
}

export function SettingsProfileCard({ name, email, role }: SettingsProfileCardProps) {
  const initial = (name || 'R')[0].toUpperCase();

  return (
    <View style={styles.profileCard}>
      <View style={styles.avatarCircle}>
        <Text style={styles.avatarInitials}>{initial}</Text>
      </View>
      <View style={styles.profileMeta}>
        <Text style={styles.userName} numberOfLines={1}>
          {name || 'TAPRENT User'}
        </Text>
        <Text style={styles.userEmail} numberOfLines={1}>
          {email || 'user@renta.ng'}
        </Text>
      </View>
      <View style={styles.roleBadge}>
        <Text style={styles.roleBadgeText}>{role}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    shadowColor: Palette.neutrals.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
    gap: SpacingScale.sm,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.primary.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.primary.darkGreen,
  },
  profileMeta: {
    flex: 1,
  },
  userName: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  userEmail: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  roleBadge: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  roleBadgeText: {
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
});
