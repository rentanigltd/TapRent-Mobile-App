import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { AppNotification } from "@/types/notification";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface NotificationCardProps {
  notification: AppNotification;
  onPress?: (notification: AppNotification) => void;
}

export const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onPress,
}) => {
  console.log("NotificationCard", notification);
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      style={styles.card}
      onPress={() => onPress && onPress(notification)}
    >
      <View style={styles.headerRow}>
        <Text style={styles.title} numberOfLines={1}>
          {notification.title}
        </Text>
        <Text style={styles.timeText}>{notification.time}</Text>
      </View>
      <Text style={styles.description} numberOfLines={4}>
        {notification.description}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.primary.lightGreen,
    borderRadius: 12,
    padding: SpacingScale.md,
    marginBottom: SpacingScale.md,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SpacingScale.xs,
  },
  title: {
    ...Typography.bodyM,
    fontFamily: "P700",
    color: Palette.primary.darkGreen,
    flex: 1,
    marginRight: SpacingScale.sm,
  },
  timeText: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  description: {
    ...Typography.bodyS,
    fontFamily: "P400",
    color: Palette.primary.darkGreen,
    lineHeight: 16,
    fontSize: 11,
    opacity: 0.85,
  },
});
