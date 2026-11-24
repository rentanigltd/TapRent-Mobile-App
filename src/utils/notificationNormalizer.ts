import { AppNotification, UserNotificationItem } from '@/types/notification';

function isValidNotificationRecord(value: unknown): value is UserNotificationItem {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const record = value as Record<string, unknown>;
  return typeof record.id === 'string' && record.id.trim().length > 0;
}

/**
 * Unwraps the three backend-supported GET /notifications response shapes:
 *  1. Direct array
 *  2. { data: UserNotificationItem[] }
 *  3. { data: { notifications: UserNotificationItem[] } }
 *
 * Preserves original notification objects, IDs, metadata, read state, and order.
 * Never fabricates IDs or placeholder records. Callers must check query `isError`
 * before treating an empty result as an authoritative empty state.
 */
export function extractNotificationItems(response: unknown): UserNotificationItem[] {
  let rawList: unknown[] = [];

  if (Array.isArray(response)) {
    rawList = response;
  } else if (response && typeof response === 'object') {
    const data = (response as { data?: unknown }).data;
    if (Array.isArray(data)) {
      rawList = data;
    } else if (data && typeof data === 'object') {
      const nested = (data as { notifications?: unknown }).notifications;
      if (Array.isArray(nested)) {
        rawList = nested;
      }
    }
  }

  return rawList.filter(isValidNotificationRecord);
}

/**
 * Maps backend UserNotificationItem records to UI AppNotification view models
 * without mutating server order, IDs, read flags, or entity metadata.
 */
export function toAppNotifications(
  items: readonly UserNotificationItem[],
): AppNotification[] {
  return items.map((item) => ({
    id: item.id,
    title: item.title || 'Notification',
    description: item.message || '',
    time: item.created_at || 'Recently',
    isRead: item.is_read ?? false,
    type: item.type,
    data: item.data,
  }));
}

/**
 * Looks up a notification by its exact server ID across any supported response shape.
 */
export function findNotificationById(
  response: unknown,
  notificationId?: string,
): UserNotificationItem | undefined {
  const trimmedId = typeof notificationId === 'string' ? notificationId.trim() : '';
  if (!trimmedId) {
    return undefined;
  }
  return extractNotificationItems(response).find((item) => item.id === trimmedId);
}

