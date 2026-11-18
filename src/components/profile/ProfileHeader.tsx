import { Palette, SpacingScale, Typography } from '@/constants/theme';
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
      <TouchableOpacity onPress={onBack} style={styles.iconBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>{isEditing ? 'Edit Profile' : 'My Profile'}</Text>

      {isServiceProvider && !isEditing ? (
        <View style={styles.tradeBadge}>
          <Ionicons name="checkmark-circle" size={14} color="#059669" />
          <Text style={styles.tradeBadgeText}>{tradeCategory}</Text>
        </View>
      ) : (
        <TouchableOpacity
          onPress={isEditing ? onSave : onEditToggle}
          style={styles.iconBtn}
          activeOpacity={0.7}
          disabled={isSavingProfile}
        >
          {isSavingProfile ? (
            <ActivityIndicator size="small" color={Palette.neutrals.white} />
          ) : (
            <Ionicons
              name={isEditing ? 'checkmark-sharp' : 'create-outline'}
              size={22}
              color={Palette.neutrals.white}
            />
          )}
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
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
  tradeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.neutrals.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tradeBadgeText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
});
