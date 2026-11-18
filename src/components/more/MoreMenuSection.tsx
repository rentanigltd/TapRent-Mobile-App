import { Palette, SpacingScale } from '@/constants/theme';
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
    gap: 6,
  },
  sectionHeading: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
    letterSpacing: 0.5,
    marginLeft: 4,
    marginBottom: 2,
  },
  menuList: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    paddingVertical: SpacingScale.xs,
    paddingHorizontal: SpacingScale.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
});

