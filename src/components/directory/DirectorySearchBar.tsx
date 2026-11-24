import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
} from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

export interface DirectorySearchBarProps {
  searchQuery: string;
  placeholder: string;
  onChangeSearchQuery: (text: string) => void;
  onClearSearchQuery: () => void;
}

export const DirectorySearchBar: React.FC<DirectorySearchBarProps> = React.memo(({
  searchQuery,
  placeholder,
  onChangeSearchQuery,
  onClearSearchQuery,
}) => {
  return (
    <View style={styles.searchBar}>
      <Ionicons name="search" size={20} color={Palette.neutrals.ash} />
      <TextInput
        style={styles.searchInput}
        placeholder={placeholder}
        placeholderTextColor={Palette.neutrals.ash}
        value={searchQuery}
        onChangeText={onChangeSearchQuery}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {searchQuery.length > 0 && (
        <TouchableOpacity
          onPress={onClearSearchQuery}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Clear search"
        >
          <Ionicons
            name="close-circle"
            size={18}
            color={Palette.neutrals.ash}
          />
        </TouchableOpacity>
      )}
    </View>
  );
});

DirectorySearchBar.displayName = 'DirectorySearchBar';

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.card,
    marginHorizontal: SpacingScale.md,
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.sm,
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    minHeight: TouchTarget.min,
    gap: SpacingScale.sm,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
});
