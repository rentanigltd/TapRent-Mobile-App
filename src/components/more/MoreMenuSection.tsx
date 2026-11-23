import { Palette, Radii, SpacingScale, Surface } from '@/constants/theme';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { MenuItem, MoreMenuItemRow } from './MoreMenuItemRow';

export interface MenuSection {
  id: string;
  title: string;
  items: MenuItem[];
}

export interface MoreMenuSectionProps {
  section: MenuSection;
}

export const MoreMenuSection: React.FC<MoreMenuSectionProps> = React.memo(({ section }) => {
  const seenIds = new Set<string>();
  const validItems = (section?.items || []).filter((item) => {
    if (!item || !item.id || seenIds.has(item.id)) return false;
    seenIds.add(item.id);
    return true;
  });
  if (validItems.length === 0) return null;

  return (
    <View style={styles.sectionGroup}>
      <Text style={styles.sectionHeading}>
        {section?.title ? section.title.toUpperCase() : ''}
      </Text>
      <View style={styles.menuList}>
        {validItems.map((item, idx) => (
          <MoreMenuItemRow
            key={item.id}
            item={item}
            isLast={idx === validItems.length - 1}
          />
        ))}
      </View>
    </View>
  );
});

MoreMenuSection.displayName = 'MoreMenuSection';

const styles = StyleSheet.create({
  sectionGroup: {
    gap: 8,
  },
  sectionHeading: {
    fontFamily: 'P600',
    fontSize: 11.5,
    color: Palette.neutrals.ash,
    letterSpacing: 0.7,
    marginLeft: 4,
  },
  menuList: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    paddingVertical: 2,
    paddingHorizontal: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
});

