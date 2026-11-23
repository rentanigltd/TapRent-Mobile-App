import { ConversationFilterType } from '@/components/messages/ConversationList';
import { Palette, Radii, SpacingScale, Surface, TouchTarget } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export interface MessageSearchBarProps {
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onClose: () => void;
  totalCount: number;
  filteredCount: number;
  activeFilter: ConversationFilterType;
}

export const MessageSearchBar: React.FC<MessageSearchBarProps> = React.memo(
  ({
    searchQuery,
    onSearchChange,
    onClose,
    totalCount,
    filteredCount,
    activeFilter,
  }) => {
    const filterLabel =
      activeFilter === 'all'
        ? 'loaded'
        : activeFilter === 'property'
          ? 'property'
          : 'service ticket';

    return (
      <View style={styles.searchBarWrapper}>
        <View style={styles.searchBarContainer}>
          <Ionicons name="search" size={18} color={Palette.neutrals.ash} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search loaded conversations..."
            placeholderTextColor={Palette.neutrals.ash}
            value={searchQuery}
            onChangeText={onSearchChange}
            autoFocus
            accessibilityLabel="Search loaded conversations"
            accessibilityRole="search"
          />
          <TouchableOpacity
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Clear and close search"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="close-circle" size={18} color={Palette.neutrals.ash} />
          </TouchableOpacity>
        </View>

        {totalCount > 0 && (
          <Text style={styles.searchScopeHint}>
            {searchQuery.trim()
              ? `Showing ${filteredCount} of ${totalCount} ${filterLabel} conversations`
              : `Searching within ${totalCount} ${filterLabel} conversations`}
          </Text>
        )}
      </View>
    );
  }
);

MessageSearchBar.displayName = 'MessageSearchBar';

const styles = StyleSheet.create({
  searchBarWrapper: {
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.subtle,
    paddingHorizontal: SpacingScale.md,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    paddingVertical: 8,
  },
  searchScopeHint: {
    fontSize: 11.5,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 5,
    paddingHorizontal: 2,
  },
});

