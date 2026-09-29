import {
  BorderRadius,
  Palette,
  SpacingScale,
  Typography,
} from "@/constants/theme";
import { AppNotification } from "@/types/notification";
import Ionicons from "@react-native-vector-icons/ionicons";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface NotificationCardProps {
  notification: AppNotification;
  onPress?: (notification: AppNotification) => void;
}

function formatNotificationTime(rawTime?: string): string {
  if (!rawTime) return "Recently";
  try {
    const date = new Date(rawTime);
    if (isNaN(date.getTime())) return rawTime;

    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return rawTime;
  }
}

export const NotificationCard: React.FC<NotificationCardProps> = ({
  notification,
  onPress,
}) => {
  const isUnread = !notification.isRead;
  const formattedTime = formatNotificationTime(notification.time);

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={[styles.card, isUnread ? styles.cardUnread : styles.cardRead]}
      onPress={() => onPress && onPress(notification)}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          {isUnread && <View style={styles.unreadDot} />}
          <Text
            style={[
              styles.title,
              isUnread ? styles.titleUnread : styles.titleRead,
            ]}
            numberOfLines={1}
          >
            {notification.title}
          </Text>
        </View>

        <View style={styles.timeBadgeRow}>
          <Text style={[styles.timeText, isUnread && styles.timeTextUnread]}>
            {formattedTime}
          </Text>
          {isUnread ? (
            <View style={styles.newPill}>
              <Text style={styles.newPillText}>NEW</Text>
            </View>
          ) : (
            <Ionicons
              name="checkmark-done"
              size={14}
              color={Palette.neutrals.silver}
              style={{ marginLeft: 2 }}
            />
          )}
        </View>
      </View>

      <Text
        style={[
          styles.description,
          isUnread ? styles.descriptionUnread : styles.descriptionRead,
        ]}
        numberOfLines={3}
      >
        {notification.description}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    padding: SpacingScale.md,
    marginBottom: SpacingScale.sm,
  },
  cardUnread: {
    backgroundColor: Palette.neutrals.white,
    // borderWidth: 1,
    // borderColor: Palette.neutrals.border,
    // borderLeftWidth: 4,
    // borderLeftColor: Palette.primary.forestGreen,
    shadowColor: Palette.neutrals.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardRead: {
    backgroundColor: Palette.neutrals.offWhite,
    borderWidth: 1,
    borderColor: Palette.neutrals.mist,
    opacity: 0.88,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SpacingScale.xs,
  },
  titleRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginRight: SpacingScale.sm,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.primary.forestGreen,
    marginRight: 6,
  },
  title: {
    ...Typography.bodyM,
    flex: 1,
  },
  titleUnread: {
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  titleRead: {
    fontFamily: "P600",
    color: Palette.neutrals.charcoal,
  },
  timeBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  timeText: {
    ...Typography.caption,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  timeTextUnread: {
    color: Palette.primary.forestGreen,
    fontFamily: "P600",
  },
  newPill: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
    borderWidth: 0.5,
    borderColor: Palette.primary.lightGreen,
  },
  newPillText: {
    fontFamily: "P700",
    fontSize: 9,
    color: Palette.primary.darkGreen,
  },
  description: {
    ...Typography.bodyS,
    lineHeight: 18,
    fontSize: 12,
  },
  descriptionUnread: {
    fontFamily: "P500",
    color: Palette.neutrals.charcoal,
  },
  descriptionRead: {
    fontFamily: "P400",
    color: Palette.neutrals.ash,
  },
});
