import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { UserAvatar } from '@/utils/avatar';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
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
  onSearchChange?: (text: string) => void;
  onFilterPress?: () => void;
  onNotificationPress?: () => void;
  hasUnreadNotifications?: boolean;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({
  userName = 'Mark',
  greeting = 'Good Evening',
  avatarUrl = '',
  isServiceProvider = false,
  isLandlordOrAgent = false,
  onCreateListingPress,
  onSearchChange,
  onFilterPress,
  onNotificationPress,
  hasUnreadNotifications = true,
}) => {
  if (isServiceProvider) {
    return (
      <View style={styles.spHeaderContainer}>
        {/* Avatar Icon */}
        <UserAvatar name={userName} avatarUrl={avatarUrl} size={32} />

        {/* Compact Search Box with Filter Icon */}
        <View style={styles.spSearchBar}>
          <TextInput
            placeholder="Search"
            placeholderTextColor={Palette.neutrals.ash}
            style={styles.spSearchInput}
            onChangeText={onSearchChange}
          />
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onFilterPress}
            style={styles.spFilterBtn}
          >
            <Ionicons name="options-outline" size={16} color={Palette.neutrals.ink} />
          </TouchableOpacity>
        </View>

        {/* Bell Button */}
        <TouchableOpacity
          style={styles.spNotificationBtn}
          activeOpacity={0.75}
          onPress={onNotificationPress}
        >
          <Ionicons name="notifications-outline" size={20} color={Palette.neutrals.ink} />
          {hasUnreadNotifications && <View style={styles.spNotificationBadge} />}
        </TouchableOpacity>

        {/* Warning / Equalizer Icon */}
        <TouchableOpacity
          style={styles.spHeaderIconBtn}
          activeOpacity={0.75}
          onPress={onFilterPress}
        >
          <Ionicons name="options-outline" size={20} color={Palette.neutrals.ink} />
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Row: Profile Avatar + Greeting + Action Buttons (+ and Notification Bell) */}
      <View style={styles.topRow}>
        <View style={styles.profileSection}>
          <UserAvatar name={userName} avatarUrl={avatarUrl} size={40} containerStyle={{ marginRight: SpacingScale.sm }} />
          <View style={styles.greetingTextContainer}>
            <Text style={styles.greetingSub}>{greeting},</Text>
            <Text style={styles.userNameText} numberOfLines={1}>
              {userName}
            </Text>
          </View>
        </View>

        {/* Action Buttons: Quick Add Listing (+ for Landlords & Agents) + Notification Bell */}
        <View style={styles.topActionsRow}>
          {isLandlordOrAgent && (
            <TouchableOpacity
              style={styles.addListingButton}
              activeOpacity={0.75}
              onPress={onCreateListingPress}
            >
              <Ionicons name="add" size={24} color={Palette.primary.darkGreen} />
            </TouchableOpacity>
          )}

          {/* Notification Bell Button */}
          <TouchableOpacity
            style={styles.notificationButton}
            activeOpacity={0.75}
            onPress={onNotificationPress}
          >
            <Ionicons name="notifications-outline" size={22} color={Palette.primary.darkGreen} />
            {hasUnreadNotifications && <View style={styles.notificationBadge} />}
          </TouchableOpacity>
        </View>
      </View>

      {/* Second Row: Full Width Search Bar */}
      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Palette.neutrals.ash} style={styles.searchLeadingIcon} />
          <TextInput
            placeholder="Search properties, locations..."
            placeholderTextColor={Palette.neutrals.silver}
            style={styles.searchInput}
            onChangeText={onSearchChange}
          />
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={onFilterPress}
            style={styles.filterIconButton}
          >
            <Ionicons name="options-outline" size={18} color={Palette.primary.darkGreen} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.xs,
    paddingBottom: SpacingScale.xs,
    backgroundColor: Palette.neutrals.white,
    gap: SpacingScale.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: SpacingScale.sm,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SpacingScale.sm,
    backgroundColor: Palette.neutrals.mist,
    borderWidth: 1.5,
    borderColor: Palette.primary.paleGreen,
  },
  greetingTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  greetingSub: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    fontSize: 12,
    lineHeight: 14,
  },
  userNameText: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.primary.darkGreen,
    lineHeight: 22,
  },
  topActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  addListingButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  notificationButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.semantic.error,
    borderWidth: 1.5,
    borderColor: Palette.neutrals.white,
  },
  searchRow: {
    width: '100%',
    marginTop: 4,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 42,
    width: '100%',
  },
  searchLeadingIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ink,
    paddingVertical: 0,
  },
  filterIconButton: {
    padding: 6,
    marginLeft: 4,
  },

  // Service Provider Header Single Row Styling
  spHeaderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    gap: 8,
  },
  spAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  spSearchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 20,
    paddingHorizontal: 12,
    height: 36,
  },
  spSearchInput: {
    flex: 1,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ink,
    paddingVertical: 0,
  },
  spFilterBtn: {
    padding: 4,
  },
  spNotificationBtn: {
    padding: 6,
    position: 'relative',
  },
  spNotificationBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Palette.semantic.error,
  },
  spHeaderIconBtn: {
    padding: 6,
  },
});
