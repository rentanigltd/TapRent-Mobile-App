import { NotificationCard } from "@/components/notifications/NotificationCard";
import { EmptyState } from "@/components/ui/empty-state";
import { SpacingScale } from "@/constants/theme";
import { AppNotification } from "@/types/notification";
import React from "react";
import { FlatList, ListRenderItem, StyleSheet } from "react-native";

interface NotificationListProps {
  notifications: AppNotification[];
  onNotificationPress?: (notification: AppNotification) => void;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onNotificationPress,
}) => {
  const renderItem: ListRenderItem<AppNotification> = ({ item }) => (
    <NotificationCard notification={item} onPress={onNotificationPress} />
  );

  return (
    <FlatList
      data={notifications}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={[
        styles.listContent,
        notifications.length === 0 && styles.emptyListContent,
      ]}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={() => (
        <EmptyState
          iconName="notifications-off-outline"
          iconSize={42}
          title="All Caught Up!"
          subtitle="You have no new notifications. We'll alert you when there are updates."
        />
      )}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    paddingBottom: SpacingScale["3xl"],
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
