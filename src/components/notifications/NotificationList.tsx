import { NotificationCard } from "@/components/notifications/NotificationCard";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { AppNotification } from "@/types/notification";
import Ionicons from "@react-native-vector-icons/ionicons";
import React from "react";
import { FlatList, ListRenderItem, StyleSheet, Text, View } from "react-native";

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

  console.log("NotificationList", notifications);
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
        <View style={styles.emptyContainer}>
          <View style={styles.iconCircle}>
            <Ionicons
              name="notifications-off-outline"
              size={38}
              color={Palette.primary.darkGreen}
            />
          </View>
          <Text style={styles.emptyTitle}>All Caught Up!</Text>
          <Text style={styles.emptySubtitle}>
            You don't have any notifications right now. We'll alert you when
            there are updates on your listings, applications, or bookings.
          </Text>
        </View>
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
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SpacingScale.xl,
    paddingVertical: SpacingScale["2xl"],
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SpacingScale.md,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    marginBottom: SpacingScale.xs,
    textAlign: "center",
  },
  emptySubtitle: {
    ...Typography.bodyS,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 290,
  },
});
