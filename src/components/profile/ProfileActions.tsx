import { Palette, SpacingScale, Typography } from '@/constants/theme';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ProfileActionsProps {
  isEditing: boolean;
  isSavingProfile: boolean;
  onCancel: () => void;
  onSave: () => void;
  onLogout: () => void;
}

export const ProfileActions: React.FC<ProfileActionsProps> = ({
  isEditing,
  isSavingProfile,
  onCancel,
  onSave,
  onLogout,
}) => {
  if (isEditing) {
    return (
      <View style={styles.editActionRow}>
        <TouchableOpacity
          style={styles.cancelBtn}
          activeOpacity={0.8}
          onPress={onCancel}
        >
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.saveBtn, isSavingProfile && { opacity: 0.7 }]}
          activeOpacity={0.85}
          onPress={onSave}
          disabled={isSavingProfile}
        >
          {isSavingProfile ? (
            <ActivityIndicator color={Palette.neutrals.white} />
          ) : (
            <Text style={styles.saveBtnText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.bottomButtonsRow}>
      <TouchableOpacity
        style={styles.logoutBtn}
        activeOpacity={0.85}
        onPress={onLogout}
      >
        <Text style={styles.logoutBtnText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  editActionRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    marginTop: SpacingScale.sm,
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  saveBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  bottomButtonsRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.xl,
  },
  logoutBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
