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
  joinedDate?: string;
  ratingStars?: number;
}

export const ProfileAvatarHero: React.FC<ProfileAvatarHeroProps> = ({
  userAvatar,
  userName,
  isEditing,
  isUploadingAvatar,
  editName,
  onNameChange,
  onPickAvatar,
  joinedDate = 'Joined since July 2026',
  ratingStars = 5,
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
          <View style={styles.cameraBadge}>
            <Ionicons name="pencil" size={12} color="#FFF" />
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

      {/* Joined Date */}
      {joinedDate && <Text style={styles.joinedDateText}>{joinedDate}</Text>}

      {/* Star Rating */}
      {ratingStars > 0 && (
        <View style={styles.starsRow}>
          {Array.from({ length: ratingStars }).map((_, idx) => (
            <Ionicons key={idx} name="star" size={14} color="#F59E0B" />
          ))}
        </View>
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
    marginBottom: 6,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: '#FFFFFF',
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
  userName: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: '#FFFFFF',
    marginBottom: 2,
    textTransform: 'capitalize',
  },
  joinedDateText: {
    fontFamily: 'P400',
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  editNameInput: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#FFFFFF',
    textAlign: 'center',
    minWidth: 160,
    paddingVertical: 2,
  },
});
