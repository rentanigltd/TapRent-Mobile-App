import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { MaintenanceTicket } from '@/types/porter';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface PorterTicketsListProps {
  tickets: MaintenanceTicket[];
  onNewRequest?: () => void;
  landlordId?: string;
  propertyAddress?: string;
  accountType?: string;
}

export function PorterTicketsList({ tickets, onNewRequest, landlordId, propertyAddress, accountType }: PorterTicketsListProps) {
  const router = useRouter();
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);
  const canCreate = accountType === 'Tenant';

  const handleCreateRequest = () => {
    if (onNewRequest) {
      onNewRequest();
    } else {
      router.push({
        pathname: '/(app)/profile/service-request',
        params: {
          recipientId: landlordId,
          propertyAddress: propertyAddress,
        },
      });
    }
  };

  const handleOpenChat = (convId?: string, label?: string) => {
    if (convId) {
      router.push({
        pathname: '/(app)/message/details',
        params: {
          id: convId,
          userName: label || 'Maintenance Issue',
        },
      });
    } else {
      router.push('/(app)/(tabs)/message');
    }
  };

  const getUrgencyBadge = (urgency: MaintenanceTicket['urgency']) => {
    switch (urgency) {
      case 'emergency':
        return { label: 'Emergency', bg: Palette.semantic.errorBg, text: Palette.semantic.error };
      case 'urgent':
        return { label: 'Urgent', bg: Palette.semantic.warningBg, text: Palette.semantic.warning };
      default:
        return { label: 'Normal', bg: Surface.subtle, text: Palette.neutrals.charcoal };
    }
  };

  const getStatusBadge = (status: MaintenanceTicket['status']) => {
    switch (status) {
      case 'resolved':
        return { label: 'Resolved', bg: Palette.semantic.successBg, text: Palette.semantic.successGreen };
      case 'in_progress':
        return { label: 'In Progress', bg: Surface.tint, text: Palette.primary.darkGreen };
      default:
        return { label: 'Submitted', bg: Palette.semantic.infoLight, text: Palette.semantic.info };
    }
  };

  return (
    <View style={styles.container}>
      {/* Header with New Request CTA */}
      <View style={styles.headerRow}>
        <View style={styles.headerTextCol}>
          <Text style={styles.title}>Maintenance Requests</Text>
          <Text style={styles.subtitle}>Track and manage your repair requests</Text>
        </View>

        {canCreate && (
          <TouchableOpacity
            style={styles.newBtn}
            activeOpacity={0.8}
            onPress={handleCreateRequest}
            accessibilityRole="button"
            accessibilityLabel="New Issue"
          >
            <Ionicons name="add" size={16} color={Palette.neutrals.white} />
            <Text style={styles.newBtnText}>New Issue</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Tickets List */}
      {tickets.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="checkmark-done-circle-outline" size={36} color={Palette.primary.darkGreen} />
          </View>
          <Text style={styles.emptyTitle}>No Open Requests</Text>
          <Text style={styles.emptySubtitle}>
            Your TAPRENT property has no ongoing repair or service tickets at this time.
          </Text>
          {canCreate && (
            <TouchableOpacity
              style={styles.emptyCta}
              activeOpacity={0.8}
              onPress={handleCreateRequest}
              accessibilityRole="button"
              accessibilityLabel="Report a Maintenance Issue"
            >
              <Ionicons name="construct-outline" size={16} color={Palette.primary.darkGreen} />
              <Text style={styles.emptyCtaText}>Report a Maintenance Issue</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <View style={styles.list}>
          {tickets.map((ticket) => {
            const urgency = getUrgencyBadge(ticket.urgency);
            const status = getStatusBadge(ticket.status);

            return (
              <View key={ticket.id} style={styles.ticketCard}>
                {/* Top Badge Row */}
                <View style={styles.cardHeader}>
                  <View style={styles.tradeFlex}>
                    <Text style={styles.tradeName}>{ticket.tradeLabel || ticket.trade}</Text>
                    <Text style={styles.ticketDate}>
                      {new Date(ticket.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                  </View>

                  <View style={styles.badgesGroup}>
                    <View style={[styles.badgePill, { backgroundColor: urgency.bg }]}>
                      <Text style={[styles.badgeText, { color: urgency.text }]}>
                        {urgency.label}
                      </Text>
                    </View>

                    <View style={[styles.badgePill, { backgroundColor: status.bg }]}>
                      <Text style={[styles.badgeText, { color: status.text }]}>
                        {status.label}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Description (tap to expand full ticket details for review) */}
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() =>
                    setExpandedTicketId((prev) => (prev === ticket.id ? null : ticket.id))
                  }
                >
                  <Text
                    style={styles.description}
                    numberOfLines={expandedTicketId === ticket.id ? undefined : 2}
                  >
                    {ticket.description}
                  </Text>
                  <Text
                    style={{
                      fontSize: 11,
                      fontFamily: 'P500',
                      color: Palette.primary.forestGreen,
                      marginTop: 4,
                    }}
                  >
                    {expandedTicketId === ticket.id ? 'Show less' : 'Tap to review full ticket'}
                  </Text>
                </TouchableOpacity>

                {/* Ticket Footer Action (Always allow Landlord/Agent/Tenant to review & open chat) */}
                {!ticket.assignedArtisan && (ticket.conversationId || ticket.id) && (
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'flex-end',
                      marginTop: SpacingScale.sm,
                      paddingTop: SpacingScale.xs,
                      borderTopWidth: 1,
                      borderTopColor: Surface.hairline,
                    }}
                  >
                    <TouchableOpacity
                      style={styles.contactBtn}
                      activeOpacity={0.8}
                      onPress={() =>
                        handleOpenChat(
                          ticket.conversationId || ticket.id,
                          ticket.tradeLabel || ticket.trade || 'Maintenance Ticket',
                        )
                      }
                      accessibilityRole="button"
                      accessibilityLabel="Open ticket chat"
                    >
                      <Ionicons
                        name="chatbubble-ellipses-outline"
                        size={14}
                        color={Palette.primary.darkGreen}
                      />
                      <Text style={styles.contactBtnText}>Review &amp; Chat</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Photo Gallery Thumbnails */}
                {ticket.photos && ticket.photos.length > 0 && (
                  <View style={styles.photosRow}>
                    {ticket.photos.map((photoUri, idx) => (
                      <Image
                        key={`${ticket.id}-p-${idx}`}
                        source={{ uri: photoUri }}
                        style={styles.photoThumb}
                        contentFit="cover"
                        transition={150}
                      />
                    ))}
                  </View>
                )}

                {/* Assigned Artisan Box if assigned */}
                {ticket.assignedArtisan && (
                  <View style={styles.artisanCard}>
                    <View style={styles.artisanIcon}>
                      <Ionicons name="person-circle-outline" size={24} color={Palette.primary.darkGreen} />
                    </View>
                    <View style={styles.artisanMeta}>
                      <Text style={styles.artisanName}>{ticket.assignedArtisan.name}</Text>
                      <Text style={styles.artisanTrade}>{ticket.assignedArtisan.trade}</Text>
                    </View>
                    <TouchableOpacity
                      style={styles.contactBtn}
                      activeOpacity={0.8}
                      onPress={() => handleOpenChat(ticket.conversationId || ticket.id, ticket.tradeLabel)}
                      accessibilityRole="button"
                      accessibilityLabel={`Chat with ${ticket.assignedArtisan.name}`}
                    >
                      <Ionicons name="chatbubble-outline" size={14} color={Palette.primary.darkGreen} />
                      <Text style={styles.contactBtnText}>Chat</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.base,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  headerTextCol: {
    flex: 1,
  },
  title: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  subtitle: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
    marginTop: 1,
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 5,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
  },
  newBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  list: {
    gap: SpacingScale.sm,
  },
  ticketCard: {
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SpacingScale.sm,
  },
  tradeFlex: {
    flex: 1,
    gap: 2,
  },
  tradeName: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  ticketDate: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
  },
  badgesGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  badgePill: {
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  badgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
  },
  description: {
    ...Typography.bodyS,
    color: Palette.neutrals.charcoal,
    lineHeight: 19,
  },
  photosRow: {
    flexDirection: 'row',
    gap: 8,
  },
  photoThumb: {
    width: 52,
    height: 52,
    borderRadius: Radii.sm,
    backgroundColor: Surface.muted,
  },
  artisanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.card,
    padding: SpacingScale.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.sm,
    marginTop: 2,
  },
  artisanIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  artisanMeta: {
    flex: 1,
  },
  artisanName: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  artisanTrade: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 5,
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  contactBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.sm,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  emptySubtitle: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: SpacingScale.md,
  },
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.md,
    marginTop: SpacingScale.xs,
  },
  emptyCtaText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
});
