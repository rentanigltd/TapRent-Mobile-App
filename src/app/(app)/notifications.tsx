import { NotificationList } from "@/components/notifications/NotificationList";
import { EmptyState } from "@/components/ui/empty-state";
import { NotificationListSkeleton } from "@/components/ui/notification-skeleton";
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsReadMutation,
  useMarkNotificationReadMutation,
} from "@/services/notificationApi";
import { AppNotification } from "@/types/notification";
import {
  extractNotificationItems,
  toAppNotifications,
} from "@/utils/notificationNormalizer";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const NotificationScreen = () => {
  const router = useRouter();
  const { toast } = useToast();
  const {
    data: notificationRes,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetNotificationsQuery();
  const [markRead] = useMarkNotificationReadMutation();
  const [markAllRead, { isLoading: isMarkingAllRead }] =
    useMarkAllNotificationsReadMutation();

  const [isManualRefreshing, setIsManualRefreshing] = useState(false);
  const isRefreshingRef = useRef(false);
  const isMarkingAllRef = useRef(false);

  const notifications: AppNotification[] = useMemo(() => {
    const items = extractNotificationItems(notificationRes);
    return toAppNotifications(items);
  }, [notificationRes]);

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications],
  );

  const handleRefresh = useCallback(async () => {
    if (isRefreshingRef.current || isFetching) return;
    isRefreshingRef.current = true;
    setIsManualRefreshing(true);
    try {
      await refetch();
    } finally {
      isRefreshingRef.current = false;
      setIsManualRefreshing(false);
    }
  }, [isFetching, refetch]);

  const handleMarkAllRead = useCallback(async () => {
    if (isMarkingAllRef.current || isMarkingAllRead || unreadCount === 0) {
      return;
    }
    isMarkingAllRef.current = true;
    try {
      const response = await markAllRead().unwrap();
      if (response?.success === false) {
        toast.error(
          response?.error ||
            response?.message ||
            "Could not mark notifications as read. Please try again.",
        );
        return;
      }
      toast.success(response?.message || "All notifications marked as read.");
    } catch (err: any) {
      const errorMessage =
        err?.data?.error ||
        err?.data?.message ||
        err?.message ||
        "Could not mark notifications as read. Please try again.";
      toast.error(errorMessage);
    } finally {
      isMarkingAllRef.current = false;
    }
  }, [isMarkingAllRead, markAllRead, toast, unreadCount]);

  const handleNotificationPress = useCallback(
    (item: AppNotification) => {
      if (!item.isRead && item.id) {
        markRead(item.id).unwrap().catch(() => {});
      }

      const entityId =
        item.data?.entity_id ||
        item.data?.property_id ||
        (item as any)?.entity_id ||
        "";
      const entityType =
        item.data?.entity_type || (item as any)?.entity_type || item.type || "";
      const propertyId =
        item.data?.property_id || (entityType === "property" ? entityId : "");
      const inspectionId =
        item.data?.inspection_id ||
        item.data?.booking_id ||
        (entityType === "inspection" || entityType === "inspection_booking"
          ? entityId
          : "");
      const reference =
        item.data?.payment_reference || item.data?.reference || "";

      router.push({
        pathname: "/(app)/notification/[id]",
        params: {
          id: item.id,
          title: item.title,
          description: item.description,
          time: item.time,
          type: item.type || "",
          entityId,
          entityType,
          propertyId,
          inspectionId,
          reference,
          isRead: "true",
        },
      });
    },
    [markRead, router],
  );

  const handleSupportPress = () => {
    router.push('/(app)/support' as any);
  };

  const listHeader = useMemo(() => {
    if (!isError && unreadCount === 0) {
      return null;
    }

    return (
      <View style={styles.listHeaderStack}>
        {isError && notifications.length > 0 ? (
          <View style={styles.staleErrorBanner}>
            <View style={styles.staleErrorTextWrap}>
              <Ionicons
                name="cloud-offline-outline"
                size={18}
                color={Palette.semantic.error}
              />
              <Text style={styles.staleErrorText}>
                Unable to refresh notifications. Showing last loaded items.
              </Text>
            </View>
            <TouchableOpacity
              style={styles.inlineRetryBtn}
              onPress={handleRefresh}
              disabled={isFetching}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="Retry loading notifications"
              accessibilityState={{ disabled: isFetching, busy: isFetching }}
            >
              <Text style={styles.inlineRetryText}>
                {isFetching ? "Retrying..." : "Retry"}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {unreadCount > 0 ? (
          <View style={styles.summaryBar}>
            <Text style={styles.unreadSummaryText}>
              {unreadCount} unread {unreadCount === 1 ? "notification" : "notifications"}
            </Text>
            <TouchableOpacity
              style={[
                styles.markAllBtn,
                isMarkingAllRead && styles.markAllBtnDisabled,
              ]}
              onPress={handleMarkAllRead}
              disabled={isMarkingAllRead}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel="Mark all notifications as read"
              accessibilityState={{
                disabled: isMarkingAllRead,
                busy: isMarkingAllRead,
              }}
            >
              {isMarkingAllRead ? (
                <ActivityIndicator
                  size="small"
                  color={Palette.primary.darkGreen}
                />
              ) : (
                <Text style={styles.markAllBtnText}>Mark all read</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    );
  }, [
    handleMarkAllRead,
    handleRefresh,
    isError,
    isFetching,
    isMarkingAllRead,
    notifications.length,
    unreadCount,
  ]);

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <StatusBar style="dark" />

      {/* Architectural Calm Route-Local Light Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.headerIconBtn}
          onPress={() => router.back()}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>

        <Text style={styles.headerTitle} numberOfLines={1}>
          Notifications
        </Text>

        <TouchableOpacity
          style={styles.headerIconBtn}
          onPress={handleSupportPress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Contact Support"
        >
          <Ionicons
            name="headset-outline"
            size={22}
            color={Palette.neutrals.ink}
          />
        </TouchableOpacity>
      </View>

      {/* Notifications Body */}
      <View style={styles.contentWrapper}>
        {isLoading ? (
          <NotificationListSkeleton count={6} />
        ) : isError && notifications.length === 0 ? (
          <EmptyState
            variant="error"
            iconName="cloud-offline-outline"
            title="Unable to Load Notifications"
            subtitle="We couldn't load your notifications right now. Check your connection and try again."
            actionLabel={isFetching ? "Retrying..." : "Retry"}
            onAction={handleRefresh}
          />
        ) : (
          <NotificationList
            notifications={notifications}
            onNotificationPress={handleNotificationPress}
            refreshing={isManualRefreshing || (isFetching && !isLoading)}
            onRefresh={handleRefresh}
            listHeaderComponent={listHeader}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default NotificationScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SpacingScale.md,
  },
  headerIconBtn: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: "center",
  },
  contentWrapper: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  listHeaderStack: {
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.md,
  },
  staleErrorBanner: {
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    borderRadius: Radii.md,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SpacingScale.sm,
  },
  staleErrorTextWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: SpacingScale.sm,
  },
  staleErrorText: {
    ...Typography.bodyS,
    fontFamily: "P500",
    color: Palette.semantic.error,
    flex: 1,
  },
  inlineRetryBtn: {
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    paddingHorizontal: SpacingScale.md,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: Radii.sm,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
  },
  inlineRetryText: {
    ...Typography.labelM,
    fontFamily: "P600",
    color: Palette.semantic.error,
  },
  summaryBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: SpacingScale.sm,
    paddingHorizontal: SpacingScale.xs,
  },
  unreadSummaryText: {
    ...Typography.bodyS,
    fontFamily: "P600",
    color: Palette.neutrals.ash,
    flexShrink: 1,
  },
  markAllBtn: {
    minHeight: TouchTarget.min,
    paddingHorizontal: SpacingScale.md,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: Radii.md,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  markAllBtnDisabled: {
    opacity: 0.6,
  },
  markAllBtnText: {
    ...Typography.labelM,
    fontFamily: "P600",
    color: Palette.primary.darkGreen,
  },
});
