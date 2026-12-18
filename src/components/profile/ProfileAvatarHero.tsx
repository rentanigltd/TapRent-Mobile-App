import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { UserAvatar } from '@/utils/avatar';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  ActivityIndicator,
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
  isPrimeUser?: boolean;
  isNameLocked?: boolean;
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
  ratingStars = 0,
  isPrimeUser = false,
  isNameLocked = false,
}) => {
  return (
    <View style={styles.avatarSection}>
      <TouchableOpacity
        style={styles.avatarWrapper}
        activeOpacity={isEditing ? 0.8 : 1}
        onPress={isEditing ? onPickAvatar : undefined}
      >
        <UserAvatar name={userName} avatarUrl={userAvatar} size={80} />

        {isUploadingAvatar ? (
          <View style={styles.avatarOverlay}>
            <ActivityIndicator size="small" color={Palette.neutrals.white} />
          </View>
        ) : isEditing ? (
          <View style={styles.cameraBadge}>
            <Ionicons name="camera" size={14} color={Palette.neutrals.white} />
          </View>
        ) : (
          <View style={styles.cameraBadge}>
            <Ionicons name="pencil" size={12} color={Palette.neutrals.white} />
          </View>
        )}
      </TouchableOpacity>

      {isEditing ? (
        <TextInput
          style={[styles.editNameInput, isNameLocked && { opacity: 0.7, color: '#6B7280' }]}
          value={editName}
          onChangeText={isNameLocked ? undefined : onNameChange}
          editable={!isNameLocked}
          placeholder="Full Name"
          placeholderTextColor="#9CA3AF"
        />
      ) : (
        <Text style={styles.userName}>{userName}</Text>
      )}

      {/* Prime Member Badge */}
      {isPrimeUser && (
        <View style={styles.primeBadge}>
          <Ionicons name="shield-checkmark" size={12} color="#B45309" />
          <Text style={styles.primeBadgeText}>PRIME MEMBER</Text>
        </View>
      )}

      {/* Joined Date */}
      {joinedDate && <Text style={styles.joinedDateText}>{joinedDate}</Text>}

      {/* Star Rating */}
      <View style={styles.starsRow}>
        {[1, 2, 3, 4, 5].map((starIndex) => {
          const iconName =
            ratingStars >= starIndex
              ? 'star'
              : ratingStars >= starIndex - 0.5
                ? 'star-half'
                : 'star-outline';
          return (
            <Ionicons
              key={starIndex}
              name={iconName}
              size={14}
              color={ratingStars > 0 ? '#F59E0B' : '#D1D5DB'}
            />
          );
        })}
        <Text
          style={{
            marginLeft: 6,
            fontSize: 12,
            fontFamily: 'P600',
            color: ratingStars > 0 ? Palette.neutrals.ink : Palette.neutrals.ash,
          }}
        >
          {ratingStars > 0 ? ratingStars.toFixed(1) : 'No ratings yet'}
        </Text>
      </View>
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
    borderColor: Palette.neutrals.white,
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
    borderColor: Palette.neutrals.white,
  },
  userName: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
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
    color: Palette.neutrals.white,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.white,
    textAlign: 'center',
    minWidth: 160,
    paddingVertical: 2,
  },
  primeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    marginBottom: 4,
  },
  primeBadgeText: {
    fontFamily: 'P700',
    fontSize: 10,
    color: '#B45309',
    letterSpacing: 0.5,
  },
});
