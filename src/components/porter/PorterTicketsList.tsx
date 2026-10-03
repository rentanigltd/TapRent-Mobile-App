import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { MaintenanceTicket } from '@/types/porter';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React from 'react';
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
  const isLandlordOrAgent = accountType === 'Landlord' || accountType === 'Agent';
  const canCreate = !isLandlordOrAgent;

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
        return { label: 'Emergency', bg: '#FEE2E2', text: Palette.semantic.error };
      case 'urgent':
        return { label: 'Urgent', bg: '#FEF3C7', text: '#B45309' };
      default:
        return { label: 'Normal', bg: '#F3F4F6', text: Palette.neutrals.charcoal };
    }
  };

  const getStatusBadge = (status: MaintenanceTicket['status']) => {
    switch (status) {
      case 'resolved':
        return { label: 'Resolved', bg: '#DCFCE7', text: Palette.semantic.successGreen };
      case 'in_progress':
        return { label: 'In Progress', bg: Palette.primary.paleGreen, text: Palette.primary.darkGreen };
      default:
        return { label: 'Submitted', bg: '#E0F2FE', text: '#0284C7' };
    }
  };

  return (
    <View style={styles.container}>
      {/* Header with New Request CTA */}
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Maintenance Requests</Text>
          <Text style={styles.subtitle}>Track and manage your repair requests</Text>
        </View>

        {canCreate && (
          <TouchableOpacity
            style={styles.newBtn}
            activeOpacity={0.8}
            onPress={handleCreateRequest}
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
            <Ionicons name="checkmark-done-circle-outline" size={40} color={Palette.primary.darkGreen} />
          </View>
          <Text style={styles.emptyTitle}>No Open Requests</Text>
          <Text style={styles.emptySubtitle}>
            Your rental property has no ongoing repair or service tickets at this time.
          </Text>
          {canCreate && (
            <TouchableOpacity
              style={styles.emptyCta}
              activeOpacity={0.8}
              onPress={handleCreateRequest}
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

                {/* Description */}
                <Text style={styles.description} numberOfLines={2}>
                  {ticket.description}
                </Text>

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
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  subtitle: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginTop: 1,
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  newBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  list: {
    gap: SpacingScale.sm,
  },
  ticketCard: {
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tradeFlex: {
    gap: 2,
  },
  tradeName: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  ticketDate: {
    ...Typography.caption,
    fontSize: 10,
    color: Palette.neutrals.ash,
  },
  badgesGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badgePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    fontFamily: 'P600',
    fontSize: 10,
  },
  description: {
    ...Typography.bodyS,
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  photosRow: {
    flexDirection: 'row',
    gap: 8,
  },
  photoThumb: {
    width: 52,
    height: 52,
    borderRadius: 8,
    backgroundColor: Palette.neutrals.border,
  },
  artisanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 8,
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
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  artisanTrade: {
    ...Typography.caption,
    fontSize: 10,
    color: Palette.neutrals.ash,
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: Palette.primary.paleGreen,
  },
  contactBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    fontSize: 11,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: SpacingScale.lg,
    gap: 8,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Palette.primary.paleGreen,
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
    ...Typography.caption,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 16,
    paddingHorizontal: SpacingScale.md,
  },
  emptyCta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 6,
  },
  emptyCtaText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
});
