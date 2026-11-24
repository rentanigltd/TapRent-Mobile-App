import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface PorterQuickActionsProps {
  accountType: string;
  onOpenVaultTab: () => void;
}

export function PorterQuickActions({ accountType, onOpenVaultTab }: PorterQuickActionsProps) {
  const router = useRouter();
  const { toast } = useToast();

  return (
    <View style={styles.container}>
      <Text style={styles.cardHeaderTitle}>Quick Actions</Text>

      <View style={styles.actionGrid}>
        {accountType === 'Tenant' && (
          <>
            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/profile/service-request')}
              accessibilityRole="button"
              accessibilityLabel="Report Issue"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="construct-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>Report Issue</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={onOpenVaultTab}
              accessibilityRole="button"
              accessibilityLabel="Agreements"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="document-text-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>Agreements</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={onOpenVaultTab}
              accessibilityRole="button"
              accessibilityLabel="Rent Receipts"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="receipt-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>Rent Receipts</Text>
            </TouchableOpacity>
          </>
        )}

        {accountType === 'Landlord' && (
          <>
            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/property/create-listing')}
              accessibilityRole="button"
              accessibilityLabel="Add Property"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="add-circle-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>Add Property</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/profile/tenant-invitations')}
              accessibilityRole="button"
              accessibilityLabel="Invite Tenant"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="person-add-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>Invite Tenant</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/property/boost')}
              accessibilityRole="button"
              accessibilityLabel="Boost Property"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="rocket-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>Boost Property</Text>
            </TouchableOpacity>
          </>
        )}

        {accountType === 'Agent' && (
          <>
            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/property/create-listing')}
              accessibilityRole="button"
              accessibilityLabel="Post Listing"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="home-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>Post Listing</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/profile/tenant-invitations')}
              accessibilityRole="button"
              accessibilityLabel="Invite Tenant"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="person-add-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>Invite Tenant</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/profile/calendar')}
              accessibilityRole="button"
              accessibilityLabel="Inspections"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="calendar-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>Inspections</Text>
            </TouchableOpacity>
          </>
        )}

        {accountType === 'Service Provider' && (
          <>
            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => toast.info('Status updated: Available for hire.')}
              accessibilityRole="button"
              accessibilityLabel="Availability"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="briefcase-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>Availability</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/profile/calendar')}
              accessibilityRole="button"
              accessibilityLabel="My Schedule"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="time-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>My Schedule</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.8}
              onPress={() => router.push('/(app)/profile/premium')}
              accessibilityRole="button"
              accessibilityLabel="Job Plug Pro"
            >
              <View style={styles.actionIconBox}>
                <Ionicons name="star-outline" size={20} color={Palette.primary.darkGreen} />
              </View>
              <Text style={styles.actionText}>Job Plug Pro</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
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
  cardHeaderTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: SpacingScale.sm,
  },
  actionCard: {
    flex: 1,
    minHeight: TouchTarget.min,
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpacingScale.sm,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  actionIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
});
