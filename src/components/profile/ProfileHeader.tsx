import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ProfileHeaderProps {
  isEditing: boolean;
  isSavingProfile: boolean;
  onBack: () => void;
  onSave: () => void;
  onEditToggle: () => void;
  accountType?: string;
  tradeCategory?: string;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  isEditing,
  isSavingProfile,
  onBack,
  onSave,
  onEditToggle,
  accountType,
  tradeCategory = 'Plumber',
}) => {
  const isServiceProvider = accountType === 'Service Provider';

  return (
    <View style={styles.headerBar}>
      <TouchableOpacity
        onPress={onBack}
        style={styles.iconBtn}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Go back"
      >
        <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
      </TouchableOpacity>
      <Text style={styles.headerTitle} numberOfLines={1}>
        {isEditing ? 'Edit Profile' : 'My Profile'}
      </Text>

      {isServiceProvider && !isEditing ? (
        <View style={styles.tradeBadge}>
          <Ionicons name="checkmark-circle" size={14} color={Palette.semantic.successGreen} />
          <Text style={styles.tradeBadgeText}>{tradeCategory}</Text>
        </View>
      ) : (
        <TouchableOpacity
          onPress={isEditing ? onSave : onEditToggle}
          style={styles.iconBtn}
          activeOpacity={0.7}
          disabled={isSavingProfile}
          accessibilityRole="button"
          accessibilityLabel={isEditing ? 'Save profile changes' : 'Edit profile'}
        >
          {isSavingProfile ? (
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
          ) : (
            <Ionicons
              name={isEditing ? 'checkmark-sharp' : 'create-outline'}
              size={22}
              color={Palette.primary.darkGreen}
            />
          )}
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  tradeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  tradeBadgeText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
});
