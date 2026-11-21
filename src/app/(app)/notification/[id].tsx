import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
} from '@/services/notificationApi';
import { UserNotificationItem } from '@/types/notification';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import {
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NotificationDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string;
    title?: string;
    description?: string;
    time?: string;
    type?: string;
    entityId?: string;
    entityType?: string;
    propertyId?: string;
    inspectionId?: string;
    reference?: string;
    isRead?: string;
  }>();

  const { data: notificationRes } = useGetNotificationsQuery();
  const [markRead] = useMarkNotificationReadMutation();

  // Find exact notification from cached query if available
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

  const matched = apiNotifications.find((n) => n.id === params.id);

  const title = matched?.title || params.title || 'Notification';
  const description = matched?.message || params.description || '';
  const rawTime = matched?.created_at || params.time || '';
  const type = matched?.type || params.type || '';

  // Resolve property ID for match alerts and property events
  const targetPropertyId =
    params.propertyId ||
    matched?.data?.property_id ||
    matched?.data?.entity_id ||
    (matched as any)?.entity_id ||
    (params.entityType === 'property' ? params.entityId : undefined) ||
    (matched?.data?.entity_type === 'property' ? matched.data.entity_id : undefined);

  // Resolve inspection ID and payment reference for inspection payment touchpoint 3
  const targetInspectionId =
    params.inspectionId ||
    matched?.data?.inspection_id ||
    matched?.data?.booking_id ||
    (params.entityType === 'inspection' || params.entityType === 'inspection_booking' ? params.entityId : undefined) ||
    (matched?.data?.entity_type === 'inspection' || matched?.data?.entity_type === 'inspection_booking' ? matched.data.entity_id : undefined);

  const targetPaymentRef =
    params.reference ||
    matched?.data?.payment_reference ||
    matched?.data?.reference;

  const isPropertyMatchAlert =
    Boolean(targetPropertyId) ||
    params.entityType === 'property' ||
    (matched as any)?.entity_type === 'property' ||
    matched?.data?.entity_type === 'property' ||
    type === 'match_alert' ||
    title.toLowerCase().includes('matching property') ||
    description.toLowerCase().includes('matching your alert');

  // Mark notification as read immediately upon opening
  useEffect(() => {
    if (params.id) {
      markRead(params.id).catch(() => {});
    }
  }, [params.id, markRead]);

  // Determine category icon and branding
  const getCategoryMeta = () => {
    const lower = `${title} ${description} ${type}`.toLowerCase();
    if (isPropertyMatchAlert || lower.includes('matching property') || lower.includes('match alert')) {
      return {
        icon: 'home-outline' as const,
        label: 'Property Match Alert',
        color: Palette.primary.forestGreen,
        bg: Palette.primary.paleGreen,
      };
    }
    if (lower.includes('boost')) {
      return {
        icon: 'rocket-outline' as const,
        label: 'Listing Boost',
        color: Palette.accent.gold,
        bg: Palette.accent.paleGold,
      };
    }
    if (lower.includes('message') || lower.includes('chat') || lower.includes('photo')) {
      return {
        icon: 'chatbubbles-outline' as const,
        label: 'Direct Message',
        color: Palette.primary.forestGreen,
        bg: Palette.primary.paleGreen,
      };
    }
    if (lower.includes('inspection') || lower.includes('booked') || lower.includes('schedule')) {
      return {
        icon: 'calendar-outline' as const,
        label: 'Inspection Schedule',
        color: Palette.semantic.brandBlue,
        bg: Palette.semantic.infoLight,
      };
    }
    if (lower.includes('payment') || lower.includes('invoice') || lower.includes('wallet')) {
      return {
        icon: 'card-outline' as const,
        label: 'Billing & Payments',
        color: Palette.semantic.successGreen,
        bg: Palette.semantic.successLight,
      };
    }
    return {
      icon: 'notifications-outline' as const,
      label: 'System Alert',
      color: Palette.primary.forestGreen,
      bg: Palette.primary.paleGreen,
    };
  };

  const meta = getCategoryMeta();

  // Format date
  const formattedDate = (() => {
    if (!rawTime) return 'Recently';
    try {
      const d = new Date(rawTime);
      if (isNaN(d.getTime())) return rawTime;
      return d.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    } catch {
      return rawTime;
    }
  })();

  const handleActionPress = () => {
    const lower = `${title} ${description} ${type}`.toLowerCase();
    const isInspectionEvent =
      Boolean(targetInspectionId) ||
      params.entityType === 'inspection' ||
      params.entityType === 'inspection_booking' ||
      matched?.data?.entity_type === 'inspection' ||
      matched?.data?.entity_type === 'inspection_booking' ||
      lower.includes('inspection') ||
      lower.includes('calendar') ||
      lower.includes('booked') ||
      lower.includes('booking') ||
      lower.includes('schedule');

    if (isInspectionEvent) {
      router.push({
        pathname: '/(app)/profile/calendar',
        params: {
          initialTab: 'inspections',
          ...(targetInspectionId ? { verifyInspectionId: targetInspectionId } : {}),
          ...(targetPaymentRef ? { reference: targetPaymentRef } : {}),
        },
      } as any);
      return;
    }
    if (targetPropertyId) {
      router.push({
        pathname: '/(app)/property/details',
        params: { id: targetPropertyId },
      } as any);
      return;
    }
    if (isPropertyMatchAlert || lower.includes('match alert')) {
      router.push('/(app)/tenant/match-alerts');
      return;
    }
    if (lower.includes('job') || lower.includes('proposal') || lower.includes('quote')) {
      router.push('/(app)/profile/jobs' as any);
      return;
    }
    if (lower.includes('lease') || lower.includes('tenancy') || lower.includes('invitation')) {
      router.push('/(app)/profile/porter' as any);
      return;
    }
    if (lower.includes('document') || lower.includes('agreement') || lower.includes('vault')) {
      router.push('/(app)/profile/legal-doc/vault' as any);
      return;
    }
    if (lower.includes('wallet') || lower.includes('withdrawal') || lower.includes('payout')) {
      router.push('/(app)/wallet' as any);
      return;
    }
    if (lower.includes('message') || lower.includes('chat') || lower.includes('photo')) {
      router.push('/(app)/(tabs)/message' as any);
      return;
    }
    if (lower.includes('boost')) {
      router.push('/(app)/property/listings');
      return;
    }
    router.back();
  };

  const getActionLabel = () => {
    const lower = `${title} ${description} ${type}`.toLowerCase();
    if (targetInspectionId) {
      return targetPaymentRef ? 'Verify Inspection Payment' : 'View Inspection in Calendar';
    }
    if (
      lower.includes('inspection') ||
      lower.includes('calendar') ||
      lower.includes('booked') ||
      lower.includes('booking') ||
      lower.includes('schedule')
    ) {
      return 'View Inspection Calendar';
    }
    if (targetPropertyId) {
      return 'View Matched Property';
    }
    if (isPropertyMatchAlert || lower.includes('match alert')) {
      return 'Manage Match Alerts';
    }
    if (lower.includes('job') || lower.includes('proposal') || lower.includes('quote')) {
      return 'View Jobs & Proposals';
    }
    if (lower.includes('lease') || lower.includes('tenancy') || lower.includes('invitation')) {
      return 'Open My Portal';
    }
    if (lower.includes('document') || lower.includes('agreement') || lower.includes('vault')) {
      return 'Open Document Vault';
    }
    if (lower.includes('wallet') || lower.includes('withdrawal') || lower.includes('payout')) {
      return 'Open My Wallet';
    }
    if (lower.includes('message') || lower.includes('chat') || lower.includes('photo')) {
      return 'Open Chat Conversation';
    }
    if (lower.includes('boost')) {
      return 'View My Listings';
    }
    return 'Back to Notifications';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={Palette.primary.darkGreen}
        translucent={false}
      />

      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notification</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Content Surface */}
      <View style={styles.contentSurface}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Main Card */}
          <View style={styles.mainCard}>
            <View style={styles.cardHeaderRow}>
              <View style={[styles.iconCircle, { backgroundColor: meta.bg }]}>
                <Ionicons name={meta.icon} size={28} color={meta.color} />
              </View>
              <View style={styles.headerMeta}>
                <View style={styles.badgeRow}>
                  <View style={[styles.categoryBadge, { backgroundColor: meta.bg }]}>
                    <Text style={[styles.categoryBadgeText, { color: meta.color }]}>
                      {meta.label}
                    </Text>
                  </View>
                  <View style={styles.readBadge}>
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={Palette.semantic.successGreen}
                    />
                    <Text style={styles.readBadgeText}>Read</Text>
                  </View>
                </View>
                <Text style={styles.timeText}>{formattedDate}</Text>
              </View>
            </View>

            <View style={styles.divider} />

            <Text style={styles.notificationTitle}>{title}</Text>

            <View style={styles.messageBox}>
              <Text style={styles.messageText}>{description || 'No additional details.'}</Text>
            </View>
          </View>

          {/* Context Action Button */}
          <TouchableOpacity
            style={styles.actionBtn}
            activeOpacity={0.85}
            onPress={handleActionPress}
          >
            <Text style={styles.actionBtnText}>{getActionLabel()}</Text>
            <Ionicons name="arrow-forward" size={18} color={Palette.neutrals.white} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            activeOpacity={0.7}
            onPress={() => router.back()}
          >
            <Text style={styles.secondaryBtnText}>Back to Notifications</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  backButton: {
    padding: SpacingScale.xs,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.white,
  },
  contentSurface: {
    flex: 1,
    backgroundColor: Palette.neutrals.offWhite,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.lg,
    paddingBottom: SpacingScale['2xl'],
    gap: SpacingScale.lg,
  },
  mainCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    shadowColor: Palette.neutrals.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    gap: SpacingScale.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
  },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMeta: {
    flex: 1,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  categoryBadgeText: {
    fontFamily: 'P700',
    fontSize: 11,
  },
  readBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.semantic.successBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.full,
    gap: 4,
  },
  readBadgeText: {
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.semantic.successGreen,
  },
  timeText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.neutrals.mist,
  },
  notificationTitle: {
    ...Typography.h2,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
    lineHeight: 24,
  },
  messageBox: {
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.mist,
  },
  messageText: {
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
    lineHeight: 22,
  },
  actionBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 14,
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnText: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
  secondaryBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale.xs,
  },
  secondaryBtnText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
});
