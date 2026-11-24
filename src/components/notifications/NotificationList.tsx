import { NotificationCard } from "@/components/notifications/NotificationCard";
import { EmptyState } from "@/components/ui/empty-state";
import { Palette, SpacingScale } from "@/constants/theme";
import { AppNotification } from "@/types/notification";
import React from "react";
import { FlatList, ListRenderItem, RefreshControl, StyleSheet } from "react-native";

interface NotificationListProps {
  notifications: AppNotification[];
  onNotificationPress?: (notification: AppNotification) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
  listHeaderComponent?: React.ReactElement | null;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onNotificationPress,
  refreshing = false,
  onRefresh,
  listHeaderComponent = null,
}) => {
  const renderItem: ListRenderItem<AppNotification> = ({ item }) => (
    <NotificationCard notification={item} onPress={onNotificationPress} />
  );

  return (
    <FlatList
      data={notifications}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={listHeaderComponent}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Palette.primary.darkGreen}
            colors={[Palette.primary.darkGreen]}
          />
        ) : undefined
      }
      contentContainerStyle={[
        styles.listContent,
        notifications.length === 0 && styles.emptyListContent,
      ]}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={
        <EmptyState
          iconName="notifications-off-outline"
          iconSize={34}
          title="You're all caught up."
          subtitle="You have no notifications right now. We'll alert you when there are updates."
        />
      }
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SpacingScale.base,
    paddingTop: SpacingScale.base,
    paddingBottom: SpacingScale["3xl"],
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
