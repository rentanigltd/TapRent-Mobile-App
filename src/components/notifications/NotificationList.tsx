import { NotificationCard } from '@/components/notifications/NotificationCard';
import { SpacingScale } from '@/constants/theme';
import { AppNotification } from '@/types/notification';
import React from 'react';
import { FlatList, ListRenderItem, StyleSheet } from 'react-native';

interface NotificationListProps {
  notifications: AppNotification[];
  onNotificationPress?: (notification: AppNotification) => void;
}

export const NotificationList: React.FC<NotificationListProps> = ({
  notifications,
  onNotificationPress,
}) => {
  const renderItem: ListRenderItem<AppNotification> = ({ item }) => (
    <NotificationCard
      notification={item}
      onPress={onNotificationPress}
    />
  );

  return (
    <FlatList
      data={notifications}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    paddingBottom: SpacingScale['3xl'],
  },
});
