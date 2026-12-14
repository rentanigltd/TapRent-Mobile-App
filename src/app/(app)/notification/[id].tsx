import { AppButton } from '@/components/ui/app-button';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
} from '@/services/notificationApi';
import { findNotificationById } from '@/utils/notificationNormalizer';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function NotificationDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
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

  const {
    data: notificationRes,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetNotificationsQuery();
  const [markRead] = useMarkNotificationReadMutation();
  const markedReadIdRef = useRef<string | null>(null);

  const notificationId = typeof params.id === 'string' ? params.id.trim() : '';
  const matched = findNotificationById(notificationRes, notificationId);

  const hasRouteContent = Boolean(
    (typeof params.title === 'string' && params.title.trim().length > 0) ||
    (typeof params.description === 'string' && params.description.trim().length > 0),
  );
  const hasRenderableNotification = Boolean(matched || hasRouteContent);

  const title = matched?.title || params.title || 'Notification';
  const description = matched?.message || params.description || '';
  const rawTime = matched?.created_at || params.time || '';
  const type = matched?.type || params.type || '';
  const isRead = matched ? Boolean(matched.is_read) : params.isRead === 'true';

  const resolvedEntityType = (
    params.entityType ||
    matched?.data?.entity_type ||
    (matched as any)?.entity_type ||
    ''
  ).toLowerCase();

  // Resolve property ID ONLY for property / match-alert entities (never hijack jobs/tenancies/reports)
  const targetPropertyId =
    params.propertyId ||
    matched?.data?.property_id ||
    (resolvedEntityType === 'property' || resolvedEntityType === 'match_alert'
      ? params.entityId || matched?.data?.entity_id || (matched as any)?.entity_id
      : undefined);

  // Resolve inspection ID and payment reference for inspection payment touchpoint 3
  const targetInspectionId =
    params.inspectionId ||
    matched?.data?.inspection_id ||
    matched?.data?.booking_id ||
    (params.entityType === 'inspection' || params.entityType === 'inspection_booking'
      ? params.entityId
      : undefined) ||
    (matched?.data?.entity_type === 'inspection' ||
      matched?.data?.entity_type === 'inspection_booking'
      ? matched.data.entity_id
      : undefined);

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

  // Mark notification as read once on direct/deep-link open (avoids duplicate mutation when already marked from list)
  useEffect(() => {
    if (!notificationId) return;
    if (!hasRenderableNotification) return;
    if (params.isRead === 'true' || matched?.is_read) return;
    if (markedReadIdRef.current === notificationId) return;

    markedReadIdRef.current = notificationId;
    markRead(notificationId).unwrap().catch(() => { });
  }, [hasRenderableNotification, markRead, matched?.is_read, notificationId, params.isRead]);

  // Determine category icon and branding
  const getCategoryMeta = () => {
    const lower = `${title} ${description} ${type}`.toLowerCase();
    if (isPropertyMatchAlert || lower.includes('matching property') || lower.includes('match alert')) {
      return {
        icon: 'home-outline' as const,
        label: 'Property Match Alert',
        color: Palette.primary.forestGreen,
        bg: Surface.tint,
      };
    }
    if (lower.includes('boost')) {
      return {
        icon: 'rocket-outline' as const,
        label: 'Listing Boost',
        color: Palette.accent.darkGold,
        bg: Palette.accent.paleGold,
      };
    }
    if (lower.includes('message') || lower.includes('chat') || lower.includes('photo')) {
      return {
        icon: 'chatbubbles-outline' as const,
        label: 'Direct Message',
        color: Palette.primary.forestGreen,
        bg: Surface.tint,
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
      bg: Surface.tint,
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

    // 1. Route by authoritative entity_type first
    if (resolvedEntityType === 'support_ticket' || resolvedEntityType === 'support') {
      const ticketId =
        (matched as any)?.entity_id ||
        (matched as any)?.data?.ticket_id ||
        (matched as any)?.data?.entity_id;
      if (ticketId) {
        router.push({ pathname: '/(app)/support/[id]', params: { id: String(ticketId) } } as any);
      } else {
        router.push('/(app)/support' as any);
      }
      return;
    }
    if (
      resolvedEntityType === 'job' ||
      resolvedEntityType === 'job_application' ||
      resolvedEntityType === 'proposal'
    ) {
      router.push('/(app)/profile/jobs' as any);
      return;
    }
    if (
      resolvedEntityType === 'tenancy' ||
      resolvedEntityType === 'tenancy_application' ||
      resolvedEntityType === 'rent_application' ||
      resolvedEntityType === 'application' ||
      resolvedEntityType === 'lease' ||
      resolvedEntityType === 'invitation'
    ) {
      router.push('/(app)/profile/porter' as any);
      return;
    }
    if (
      resolvedEntityType === 'service_request' ||
      resolvedEntityType === 'service_ticket' ||
      resolvedEntityType === 'maintenance' ||
      resolvedEntityType === 'ticket'
    ) {
      const convId =
        (matched as any)?.data?.conversation_id ||
        (matched as any)?.entity_id;
      if (convId) {
        router.push({ pathname: '/(app)/message/details', params: { id: String(convId) } } as any);
      } else {
        router.push('/(app)/profile/porter' as any);
      }
      return;
    }
    if (resolvedEntityType === 'document' || resolvedEntityType === 'legal_document') {
      router.push('/(app)/profile/legal-doc/vault' as any);
      return;
    }
    if (resolvedEntityType === 'wallet' || resolvedEntityType === 'payout' || resolvedEntityType === 'withdrawal') {
      router.push('/(app)/wallet' as any);
      return;
    }
    if (resolvedEntityType === 'conversation' || resolvedEntityType === 'message' || resolvedEntityType === 'chat') {
      const convId =
        (matched as any)?.data?.conversation_id ||
        (matched as any)?.entity_id;
      if (convId) {
        router.push({ pathname: '/(app)/message/details', params: { id: String(convId) } } as any);
      } else {
        router.push('/(app)/(tabs)/message' as any);
      }
      return;
    }

    const isInspectionEvent =
      Boolean(targetInspectionId) ||
      resolvedEntityType === 'inspection' ||
      resolvedEntityType === 'inspection_booking' ||
      lower.includes('inspection') ||
      lower.includes('calendar');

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

  const actionLabel = getActionLabel();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar style="dark" />

      {/* Architectural Calm Route-Local Light Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Notification
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Content Surface */}
      <View style={styles.contentSurface}>
        {!hasRenderableNotification && (isLoading || isFetching) ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Loading notification...</Text>
          </View>
        ) : !hasRenderableNotification && isError ? (
          <EmptyState
            variant="error"
            iconName="cloud-offline-outline"
            title="Unable to Load Notification"
            subtitle="We couldn't load this notification right now. Check your connection and try again."
            actionLabel="Retry"
            onAction={() => refetch()}
          />
        ) : !hasRenderableNotification ? (
          <EmptyState
            iconName="notifications-off-outline"
            title="Notification Unavailable"
            subtitle="This notification is no longer available."
            actionLabel="Back to Notifications"
            onAction={() => router.back()}
          />
        ) : (
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Main Card */}
            <View style={styles.mainCard}>
              <View style={styles.cardHeaderRow}>
                <View style={[styles.iconCircle, { backgroundColor: meta.bg }]}>
                  <Ionicons name={meta.icon} size={24} color={meta.color} />
                </View>
                <View style={styles.headerMeta}>
                  <View style={styles.badgeRow}>
                    <View style={[styles.categoryBadge, { backgroundColor: meta.bg }]}>
                      <Text style={[styles.categoryBadgeText, { color: meta.color }]}>
                        {meta.label}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.readBadge,
                        !isRead && styles.unreadBadge,
                      ]}
                    >
                      <Ionicons
                        name={isRead ? 'checkmark-circle' : 'ellipse'}
                        size={isRead ? 14 : 8}
                        color={isRead ? Palette.semantic.successGreen : Palette.primary.forestGreen}
                      />
                      <Text
                        style={[
                          styles.readBadgeText,
                          !isRead && styles.unreadBadgeText,
                        ]}
                      >
                        {isRead ? 'Read' : 'Unread'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.timeText}>{formattedDate}</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <Text style={styles.notificationTitle}>{title}</Text>

              <View style={styles.messageBox}>
                <Text style={styles.messageText}>
                  {description || 'No additional details.'}
                </Text>
              </View>
            </View>

            {/* Primary Context Action */}
            <AppButton
              title={actionLabel}
              onPress={handleActionPress}
              accessibilityLabel={actionLabel}
            />

            {/* Secondary Back Action */}
            {actionLabel !== 'Back to Notifications' ? (
              <TouchableOpacity
                style={styles.secondaryBtn}
                activeOpacity={0.7}
                onPress={() => router.back()}
                accessibilityRole="button"
                accessibilityLabel="Back to Notifications"
              >
                <Text style={styles.secondaryBtnText}>Back to Notifications</Text>
              </TouchableOpacity>
            ) : null}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  backButton: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: TouchTarget.min,
    height: TouchTarget.min,
  },
  contentSurface: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  loadingState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpacingScale.md,
    paddingHorizontal: SpacingScale.xl,
  },
  loadingText: {
    ...Typography.bodyM,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.base,
    paddingTop: SpacingScale.lg,
    paddingBottom: SpacingScale['2xl'],
    gap: SpacingScale.base,
  },
  mainCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SpacingScale.md,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  headerMeta: {
    flex: 1,
    gap: SpacingScale.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
  },
  categoryBadge: {
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  categoryBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
  },
  readBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.semantic.successLight,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    gap: 4,
  },
  unreadBadge: {
    backgroundColor: Surface.tint,
  },
  readBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.semantic.successGreen,
  },
  unreadBadgeText: {
    color: Palette.primary.darkGreen,
  },
  timeText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  divider: {
    height: 1,
    backgroundColor: Surface.hairline,
  },
  notificationTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  messageBox: {
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: SpacingScale.base,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  messageText: {
    ...Typography.bodyM,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
  },
  secondaryBtn: {
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.md,
  },
  secondaryBtnText: {
    ...Typography.labelL,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
});
