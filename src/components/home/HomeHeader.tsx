import { Palette, SpacingScale, Typography } from '@/constants/theme';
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
  isLegalPractitioner?: boolean;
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
  userName = 'Mark',
  greeting = 'Good Evening',
  avatarUrl = '',
  isServiceProvider = false,
  isLegalPractitioner = false,
  isLandlordOrAgent = false,
  onCreateListingPress,
  searchValue = '',
  onSearchChange,
  onClearSearch,
  isSearching = false,
  onFilterPress,
  onNotificationPress,
  hasUnreadNotifications = true,
}) => {
  const router = useRouter();

  const handleProfilePress = () => {
    router.push('/(app)/profile');
  };

  if (isServiceProvider || isLegalPractitioner) {
    return (
      <View style={styles.spHeaderContainer}>
        {/* Avatar + Welcome Text */}
        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}
          activeOpacity={0.75}
          onPress={handleProfilePress}
        >
          <UserAvatar name={userName} avatarUrl={avatarUrl} size={36} />
          <View>
            <Text style={{ fontSize: 11, fontFamily: 'P500', color: Palette.neutrals.ash }}>{greeting}</Text>
            <Text style={{
              fontSize: 15,
              fontFamily: 'P700',
              color: Palette.neutrals.ink,
              textTransform: 'capitalize'
            }}>
              {userName}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Bell Button */}
        <TouchableOpacity
          style={styles.spNotificationBtn}
          activeOpacity={0.75}
          onPress={onNotificationPress}
        >
          <Ionicons name="notifications-outline" size={22} color={Palette.neutrals.ink} />
          {hasUnreadNotifications && <View style={styles.spNotificationBadge} />}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Top Row: Profile Avatar + Greeting + Action Buttons (+ and Notification Bell) */}
      <View style={styles.topRow}>
        <TouchableOpacity
          style={styles.profileSection}
          activeOpacity={0.75}
          onPress={handleProfilePress}
        >
          <UserAvatar name={userName} avatarUrl={avatarUrl} size={40} containerStyle={{ marginRight: SpacingScale.sm }} />
          <View style={styles.greetingTextContainer}>
            <Text style={styles.greetingSub}>{greeting},</Text>
            <Text style={styles.userNameText} numberOfLines={1}>
              {userName}
            </Text>
          </View>
        </TouchableOpacity>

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
            value={searchValue}
            onChangeText={onSearchChange}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {isSearching && (
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} style={{ marginRight: 4 }} />
          )}
          {Boolean(searchValue && searchValue.length > 0 && onClearSearch) && (
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onClearSearch}
              style={styles.clearIconButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons name="close-circle" size={16} color={Palette.neutrals.ash} />
            </TouchableOpacity>
          )}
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
    textTransform: "capitalize"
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
  clearIconButton: {
    padding: 4,
    marginRight: 2,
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
