import { NotificationList } from "@/components/notifications/NotificationList";
import { NotificationListSkeleton } from "@/components/ui/notification-skeleton";
import { Palette, SpacingScale, Typography } from "@/constants/theme";
import {
  UserNotificationItem,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
} from "@/services/notificationApi";
import { AppNotification } from "@/types/notification";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const NotificationScreen = () => {
  const router = useRouter();
  const { toast } = useToast();
  const { data: notificationRes, isLoading } = useGetNotificationsQuery();
  const [markRead] = useMarkNotificationReadMutation();

  let apiNotifications: UserNotificationItem[] = [];
  if (Array.isArray(notificationRes)) {
    apiNotifications = notificationRes;
  } else if (Array.isArray(notificationRes?.data)) {
    apiNotifications = notificationRes.data;
  } else if (
    notificationRes?.data &&
    Array.isArray((notificationRes.data as any).notifications)
  ) {
    apiNotifications = (notificationRes.data as any).notifications;
  }

  const notifications: AppNotification[] = apiNotifications.map((n) => ({
    id: n.id || Math.random().toString(),
    title: n.title || 'Notification',
    description: n.message || '',
    time: n.created_at || 'Recently',
    isRead: n.is_read ?? false,
    type: n.type,
    data: n.data,
  }));

  const handleNotificationPress = (item: AppNotification) => {
    if (!item.isRead) {
      markRead(item.id).unwrap().catch(() => {});
    }

    router.push({
      pathname: '/(app)/notification/[id]',
      params: {
        id: item.id,
        title: item.title,
        description: item.description,
        time: item.time,
        type: item.type || '',
        isRead: 'true',
      },
    });
  };

  const handleSupportPress = () => {
    toast.info("Contact Support");
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Dark Green Top Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={Palette.neutrals.white}
          />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Notifications</Text>

        <TouchableOpacity
          style={styles.supportButton}
          onPress={handleSupportPress}
          activeOpacity={0.7}
        >
          <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      {/* Notifications List */}
      <View style={styles.contentWrapper}>
        {isLoading ? (
          <NotificationListSkeleton count={6} />
        ) : (
          <NotificationList
            notifications={notifications}
            onNotificationPress={handleNotificationPress}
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
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 54,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SpacingScale.md,
  },
  backButton: {
    padding: SpacingScale.xs,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: "P700",
    fontSize: 18,
    color: Palette.neutrals.white,
  },
  supportButton: {
    padding: SpacingScale.xs,
  },
  contentWrapper: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
