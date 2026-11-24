import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  Typography,
} from '@/constants/theme';
import type { DirectoryTab } from '@/hooks/useDirectories';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface DirectoryTabsProps {
  activeTab: DirectoryTab;
  onSelectTab: (tab: DirectoryTab) => void;
}

export const DirectoryTabs: React.FC<DirectoryTabsProps> = React.memo(({
  activeTab,
  onSelectTab,
}) => {
  return (
    <View style={styles.tabContainer}>
      <TouchableOpacity
        style={[
          styles.tabBtn,
          activeTab === 'agents' && styles.activeTabBtn,
        ]}
        activeOpacity={0.8}
        onPress={() => onSelectTab('agents')}
        accessibilityRole="tab"
        accessibilityState={{ selected: activeTab === 'agents' }}
      >
        <Ionicons
          name="people"
          size={16}
          color={
            activeTab === 'agents'
              ? Palette.primary.darkGreen
              : Palette.neutrals.ash
          }
        />
        <Text
          style={[
            styles.tabText,
            activeTab === 'agents' && styles.activeTabText,
          ]}
        >
          Agents
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.tabBtn,
          activeTab === 'landlords' && styles.activeTabBtn,
        ]}
        activeOpacity={0.8}
        onPress={() => onSelectTab('landlords')}
        accessibilityRole="tab"
        accessibilityState={{ selected: activeTab === 'landlords' }}
      >
        <Ionicons
          name="home"
          size={16}
          color={
            activeTab === 'landlords'
              ? Palette.primary.darkGreen
              : Palette.neutrals.ash
          }
        />
        <Text
          style={[
            styles.tabText,
            activeTab === 'landlords' && styles.activeTabText,
          ]}
        >
          Landlords
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.tabBtn,
          activeTab === 'service_providers' && styles.activeTabBtn,
        ]}
        activeOpacity={0.8}
        onPress={() => onSelectTab('service_providers')}
        accessibilityRole="tab"
        accessibilityState={{ selected: activeTab === 'service_providers' }}
      >
        <Ionicons
          name="construct"
          size={16}
          color={
            activeTab === 'service_providers'
              ? Palette.primary.darkGreen
              : Palette.neutrals.ash
          }
        />
        <Text
          style={[
            styles.tabText,
            activeTab === 'service_providers' && styles.activeTabText,
          ]}
        >
          Artisans
        </Text>
      </TouchableOpacity>
    </View>
  );
});

DirectoryTabs.displayName = 'DirectoryTabs';

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: Surface.card,
    marginHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
    padding: 4,
    borderWidth: 1,
    borderColor: Surface.hairline,
    marginBottom: SpacingScale.sm,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  activeTabBtn: {
    backgroundColor: Palette.primary.paleGreen,
  },
  tabText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  activeTabText: {
    color: Palette.primary.darkGreen,
  },
});

