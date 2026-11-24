import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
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
      accessibilityRole="button"
      accessibilityLabel={`${isUnread ? "Unread notification" : "Read notification"}: ${notification.title}. ${formattedTime}`}
      accessibilityHint="Opens notification details"
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          {isUnread ? (
            <View
              style={styles.unreadDot}
              accessible={false}
              importantForAccessibility="no"
            />
          ) : null}
          <Text
            style={[
              styles.title,
              isUnread ? styles.titleUnread : styles.titleRead,
            ]}
            numberOfLines={2}
          >
            {notification.title}
          </Text>
        </View>

        <View style={styles.metaCol}>
          {isUnread ? (
            <View style={styles.newPill}>
              <Text style={styles.newPillText}>New</Text>
            </View>
          ) : (
            <Ionicons
              name="checkmark-done"
              size={15}
              color={Palette.neutrals.silver}
              accessible={false}
            />
          )}
        </View>
      </View>

      {Boolean(notification.description) && (
        <Text
          style={[
            styles.description,
            isUnread ? styles.descriptionUnread : styles.descriptionRead,
          ]}
          numberOfLines={3}
        >
          {notification.description}
        </Text>
      )}

      <View style={styles.footerRow}>
        <Text style={[styles.timeText, isUnread && styles.timeTextUnread]}>
          {formattedTime}
        </Text>
        <Text style={styles.statusLabel}>
          {isUnread ? "Unread" : "Read"}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    minHeight: TouchTarget.min,
    borderRadius: Radii.lg,
    padding: SpacingScale.base,
    marginBottom: SpacingScale.sm,
    borderWidth: 1,
    gap: SpacingScale.xs,
  },
  cardUnread: {
    backgroundColor: Surface.card,
    borderColor: Surface.hairline,
    borderLeftWidth: 3,
    borderLeftColor: Palette.primary.forestGreen,
  },
  cardRead: {
    backgroundColor: Surface.subtle,
    borderColor: Surface.hairline,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: SpacingScale.sm,
  },
  titleRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: SpacingScale.sm,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: Radii.pill,
    backgroundColor: Palette.primary.forestGreen,
    flexShrink: 0,
  },
  title: {
    ...Typography.bodyM,
    flex: 1,
    flexShrink: 1,
  },
  titleUnread: {
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  titleRead: {
    fontFamily: "P600",
    color: Palette.neutrals.charcoal,
  },
  metaCol: {
    alignItems: "flex-end",
    justifyContent: "center",
    flexShrink: 0,
  },
  newPill: {
    backgroundColor: Surface.tint,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  newPillText: {
    ...Typography.labelM,
    fontFamily: "P600",
    color: Palette.primary.darkGreen,
  },
  description: {
    ...Typography.bodyS,
    lineHeight: 19,
  },
  descriptionUnread: {
    fontFamily: "P500",
    color: Palette.neutrals.charcoal,
  },
  descriptionRead: {
    fontFamily: "P400",
    color: Palette.neutrals.ash,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: SpacingScale["2xs"],
    gap: SpacingScale.sm,
  },
  timeText: {
    ...Typography.bodyS,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
  },
  timeTextUnread: {
    color: Palette.primary.forestGreen,
    fontFamily: "P600",
  },
  statusLabel: {
    ...Typography.bodyS,
    fontFamily: "P500",
    color: Palette.neutrals.ash,
  },
});
