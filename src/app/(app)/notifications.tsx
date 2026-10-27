import { NotificationList } from "@/components/notifications/NotificationList";
import { NotificationListSkeleton } from "@/components/ui/notification-skeleton";
import { ScreenHeader } from "@/components/ui/screen-header";
import { Palette, SpacingScale } from "@/constants/theme";
import {
  UserNotificationItem,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
} from "@/services/notificationApi";
import { AppNotification } from "@/types/notification";
import { useToast } from "@omnitoast/native";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { StyleSheet, TouchableOpacity, View } from "react-native";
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

  const notifications: AppNotification[] = apiNotifications.map((n, index) => ({
    id: n.id || `notif-${index}`,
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

    const entityId = item.data?.entity_id || item.data?.property_id || (item as any)?.entity_id || '';
    const entityType = item.data?.entity_type || (item as any)?.entity_type || item.type || '';
    const propertyId = item.data?.property_id || (entityType === 'property' ? entityId : '');
    const inspectionId = item.data?.inspection_id || item.data?.booking_id || (entityType === 'inspection' || entityType === 'inspection_booking' ? entityId : '');
    const reference = item.data?.payment_reference || item.data?.reference || '';

    router.push({
      pathname: '/(app)/notification/[id]',
      params: {
        id: item.id,
        title: item.title,
        description: item.description,
        time: item.time,
        type: item.type || '',
        entityId,
        entityType,
        propertyId,
        inspectionId,
        reference,
        isRead: 'true',
      },
    });
  };

  const handleSupportPress = () => {
    toast.info("Contact Support");
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Top Header Bar */}
      <ScreenHeader
        title="Notifications"
        onBack={() => router.back()}
        rightAction={
          <TouchableOpacity
            style={styles.supportButton}
            onPress={handleSupportPress}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Contact Support"
          >
            <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
        }
      />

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
