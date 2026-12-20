import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
import { UserAvatar } from '@/utils/avatar';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface HomeHeaderProps {
  userName?: string;
  greeting?: string;
  avatarUrl?: string;
  isServiceProvider?: boolean;
  isLandlordOrAgent?: boolean;
  onCreateListingPress?: () => void;
  searchValue?: string;
  onSearchChange?: (text: string) => void;
  onClearSearch?: () => void;
  isSearching?: boolean;
  onFilterPress?: () => void;
  onNotificationPress?: () => void;
  hasUnreadNotifications?: boolean;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({
  userName = 'User',
  greeting = 'Welcome',
  avatarUrl = '',
  isServiceProvider = false,
  isLandlordOrAgent = false,
  onCreateListingPress,
  searchValue = '',
  onSearchChange,
  onClearSearch,
  isSearching = false,
  onNotificationPress,
  hasUnreadNotifications = false,
}) => {
  const router = useRouter();

  const handleProfilePress = () => {
    router.push('/(app)/profile');
  };

  if (isServiceProvider) {
    return (
      <View style={styles.spHeaderContainer}>
        <TouchableOpacity
          style={styles.spProfileRow}
          activeOpacity={0.75}
          onPress={handleProfilePress}
          accessibilityRole="button"
          accessibilityLabel={`Open profile for ${userName}`}
        >
          <UserAvatar name={userName} avatarUrl={avatarUrl} size={38} />
          <View style={styles.greetingTextContainer}>
            <Text style={styles.greetingSub}>{greeting}</Text>
            <Text style={styles.spUserName} numberOfLines={1}>
              {userName}
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.iconActionButton}
          activeOpacity={0.75}
          onPress={onNotificationPress}
          accessibilityRole="button"
          accessibilityLabel={
            hasUnreadNotifications ? 'Notifications, unread items' : 'Notifications'
          }
        >
          <Ionicons name="notifications-outline" size={21} color={Palette.neutrals.white} />
          {hasUnreadNotifications && <View style={styles.notificationBadge} />}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Row: Profile Avatar + Purposeful Greeting + Role Actions */}
      <View style={styles.topRow}>
        <TouchableOpacity
          style={styles.profileSection}
          activeOpacity={0.75}
          onPress={handleProfilePress}
          accessibilityRole="button"
          accessibilityLabel={`Open profile for ${userName}`}
        >
          <UserAvatar
            name={userName}
            avatarUrl={avatarUrl}
            size={38}
            containerStyle={styles.avatarContainer}
          />
          <View style={styles.greetingTextContainer}>
            <Text style={styles.greetingSub}>{greeting}</Text>
            <Text style={styles.userNameText} numberOfLines={1} accessibilityRole="header">
              {userName}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.topActionsRow}>
          {isLandlordOrAgent && (
            <TouchableOpacity
              style={styles.addListingButton}
              activeOpacity={0.75}
              onPress={onCreateListingPress}
              accessibilityRole="button"
              accessibilityLabel="Create new listing"
            >
              <Ionicons name="add" size={22} color={Palette.neutrals.white} />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.iconActionButton}
            activeOpacity={0.75}
            onPress={onNotificationPress}
            accessibilityRole="button"
            accessibilityLabel={
              hasUnreadNotifications ? 'Notifications, unread items' : 'Notifications'
            }
          >
            <Ionicons name="notifications-outline" size={21} color={Palette.neutrals.white} />
            {hasUnreadNotifications && <View style={styles.notificationBadge} />}
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Row: Dedicated Search Input (filter controls live in FilterChips below) */}
      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Ionicons
            name="search-outline"
            size={18}
            color={Palette.neutrals.ash}
            style={styles.searchLeadingIcon}
          />
          <TextInput
            placeholder="Search by city, area, or property..."
            placeholderTextColor={Palette.neutrals.silver}
            style={styles.searchInput}
            value={searchValue}
            onChangeText={onSearchChange}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            accessibilityLabel="Search properties"
          />
          {isSearching && (
            <ActivityIndicator
              size="small"
              color={Palette.primary.forestGreen}
              style={styles.searchSpinner}
            />
          )}
          {Boolean(searchValue && searchValue.length > 0 && onClearSearch) && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onClearSearch}
              style={styles.clearIconButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
            >
              <Ionicons name="close-circle" size={18} color={Palette.neutrals.ash} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.sm,
    paddingBottom: SpacingScale.md,
    backgroundColor: Palette.primary.darkGreen,
    gap: SpacingScale.sm,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: TouchTarget.min,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SpacingScale.sm,
  },
  avatarContainer: {
    marginRight: SpacingScale.sm,
  },
  greetingTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  greetingSub: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.primary.lightGreen,
    fontSize: 12,
    lineHeight: 16,
  },
  userNameText: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 17,
    color: Palette.neutrals.white,
    lineHeight: 22,
    textTransform: 'capitalize',
  },
  topActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  addListingButton: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(232, 245, 237, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(232, 245, 237, 0.3)',
  },
  iconActionButton: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(232, 245, 237, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(232, 245, 237, 0.22)',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.semantic.error,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
  },
  searchRow: {
    width: '100%',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    borderRadius: Radii.md,
    paddingHorizontal: SpacingScale.md,
    minHeight: TouchTarget.min,
    width: '100%',
  },
  searchLeadingIcon: {
    marginRight: SpacingScale.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
    paddingVertical: SpacingScale.xs,
  },
  searchSpinner: {
    marginLeft: SpacingScale.xs,
  },
  clearIconButton: {
    padding: SpacingScale.xs,
    marginLeft: SpacingScale.xs,
  },
  spHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    minHeight: 56,
    backgroundColor: Palette.primary.darkGreen,
    borderBottomWidth: 1,
    borderBottomColor: Palette.primary.forestGreen,
    gap: SpacingScale.sm,
  },
  spProfileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    flex: 1,
  },
  spUserName: {
    fontSize: 16,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    textTransform: 'capitalize',
    lineHeight: 20,
  },
});
