import { ConversationFilterType } from '@/components/messages/ConversationList';
import { Palette, Radii, SpacingScale, Surface } from '@/constants/theme';
import { CONVERSATION_FILTER_TABS, UnreadFilterCounts } from '@/hooks/useConversations';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface ConversationFilterTabsProps {
  activeFilter: ConversationFilterType;
  onSelectFilter: (filter: ConversationFilterType) => void;
  unreadCounts: UnreadFilterCounts;
}

export const ConversationFilterTabs: React.FC<ConversationFilterTabsProps> = React.memo(
  ({ activeFilter, onSelectFilter, unreadCounts }) => {
    return (
      <View style={styles.filterTabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTabsScrollContent}
        >
          {CONVERSATION_FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.key;
            const unread = unreadCounts[tab.key];
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.filterPill,
                  isActive ? styles.filterPillActive : styles.filterPillInactive,
                ]}
                onPress={() => onSelectFilter(tab.key)}
                activeOpacity={0.7}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                accessibilityLabel={`${tab.label} conversations${unread > 0 ? `, ${unread} unread` : ''}`}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    isActive ? styles.filterPillTextActive : styles.filterPillTextInactive,
                  ]}
                >
                  {tab.label}
                </Text>

                {unread > 0 && (
                  <View
                    style={[
                      styles.filterBadge,
                      isActive ? styles.filterBadgeActive : styles.filterBadgeInactive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterBadgeText,
                        isActive ? styles.filterBadgeTextActive : styles.filterBadgeTextInactive,
                      ]}
                    >
                      {unread > 99 ? '99+' : unread}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  }
);

ConversationFilterTabs.displayName = 'ConversationFilterTabs';

const styles = StyleSheet.create({
  filterTabsContainer: {
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    paddingVertical: 10,
  },
  filterTabsScrollContent: {
    paddingLeft: SpacingScale.md,
    paddingRight: SpacingScale.lg,
    gap: SpacingScale.sm,
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    gap: 6,
  },
  filterPillActive: {
    backgroundColor: Palette.primary.forestGreen,
    borderWidth: 1,
    borderColor: Palette.primary.forestGreen,
  },
  filterPillInactive: {
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
  },
  filterPillText: {
    fontSize: 13,
    fontFamily: 'P500',
  },
  filterPillTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P600',
  },
  filterPillTextInactive: {
    color: Palette.neutrals.ink,
  },
  filterBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: Radii.pill,
    minWidth: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
  filterBadgeInactive: {
    backgroundColor: Surface.tint,
  },
  filterBadgeText: {
    fontSize: 11,
    fontFamily: 'P700',
  },
  filterBadgeTextActive: {
    color: Palette.neutrals.white,
  },
  filterBadgeTextInactive: {
    color: Palette.primary.forestGreen,
  },
});

