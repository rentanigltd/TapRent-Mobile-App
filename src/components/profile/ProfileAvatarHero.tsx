import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface ProfileAvatarHeroProps {
  userAvatar: string;
  userName: string;
  isEditing: boolean;
  isUploadingAvatar: boolean;
  editName: string;
  onNameChange: (val: string) => void;
  onPickAvatar: () => void;
}

export const ProfileAvatarHero: React.FC<ProfileAvatarHeroProps> = ({
  userAvatar,
  userName,
  isEditing,
  isUploadingAvatar,
  editName,
  onNameChange,
  onPickAvatar,
}) => {
  return (
    <View style={styles.avatarSection}>
      <TouchableOpacity
        style={styles.avatarWrapper}
        activeOpacity={isEditing ? 0.8 : 1}
        onPress={isEditing ? onPickAvatar : undefined}
      >
        {userAvatar ? (
          <Image source={{ uri: userAvatar }} style={styles.avatarImage} />
        ) : (
          <View style={[styles.avatarImage, styles.avatarPlaceholder]}>
            <Ionicons name="person" size={40} color={Palette.primary.darkGreen} />
          </View>
        )}

        {isUploadingAvatar ? (
          <View style={styles.avatarOverlay}>
            <ActivityIndicator size="small" color="#FFF" />
          </View>
        ) : isEditing ? (
          <View style={styles.cameraBadge}>
            <Ionicons name="camera" size={14} color="#FFF" />
          </View>
        ) : (
          <View style={styles.verifiedBadge}>
            <Ionicons name="checkmark-circle" size={16} color={Palette.primary.forestGreen} />
          </View>
        )}
      </TouchableOpacity>

      {isEditing ? (
        <TextInput
          style={styles.editNameInput}
          value={editName}
          onChangeText={onNameChange}
          placeholder="Full Name"
          placeholderTextColor="#9CA3AF"
        />
      ) : (
        <Text style={styles.userName}>{userName}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  avatarSection: {
    alignItems: 'center',
    marginBottom: SpacingScale.sm,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 8,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: Palette.primary.darkGreen,
  },
  avatarPlaceholder: {
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Palette.primary.darkGreen,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  userName: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: 4,
    textTransform: 'capitalize',
  },
  editNameInput: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    borderBottomWidth: 1,
    borderBottomColor: Palette.primary.darkGreen,
    textAlign: 'center',
    minWidth: 160,
    paddingVertical: 2,
  },
});
