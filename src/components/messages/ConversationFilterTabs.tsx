import { ConversationFilterType } from '@/components/messages/ConversationList';
import { Palette, SpacingScale } from '@/constants/theme';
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
    backgroundColor: Palette.neutrals.white,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingVertical: 10,
  },
  filterTabsScrollContent: {
    paddingHorizontal: SpacingScale.md,
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    gap: 6,
  },
  filterPillActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  filterPillInactive: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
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
    color: '#374151',
  },
  filterBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 10,
    minWidth: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  filterBadgeInactive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  filterBadgeText: {
    fontSize: 11,
    fontFamily: 'P600',
  },
  filterBadgeTextActive: {
    color: Palette.neutrals.white,
  },
  filterBadgeTextInactive: {
    color: Palette.neutrals.white,
  },
});

