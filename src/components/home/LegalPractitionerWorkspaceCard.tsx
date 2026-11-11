import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';

export interface LegalPractitionerWorkspaceCardProps {
  userName?: string;
  userEmail?: string;
}

export const LegalPractitionerWorkspaceCard = React.memo(
  function LegalPractitionerWorkspaceCard({
    userName,
    userEmail,
  }: LegalPractitionerWorkspaceCardProps) {
    const router = useRouter();

    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.badgeRow}>
            <View style={styles.rolePill}>
              <Ionicons
                name="shield-checkmark"
                size={14}
                color={Palette.primary.darkGreen}
              />
              <Text style={styles.rolePillText}>Legal Practitioner</Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>
            Legal Practitioner Workspace
          </Text>
          <Text style={styles.heroSubtitle}>
            Authenticated as {userName || 'Legal Practitioner'}
            {userEmail ? ` (${userEmail})` : ''}. Manage your account identity,
            contact verification, and vaulted legal records.
          </Text>
        </View>

        <View style={styles.noticeCard}>
          <View style={styles.noticeHeaderRow}>
            <View style={styles.noticeIconCircle}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color={Palette.primary.darkGreen}
              />
            </View>
            <View style={styles.noticeTextCol}>
              <Text style={styles.noticeTitle}>
                Practitioner Onboarding & Review Suite
              </Text>
              <Text style={styles.noticeBody}>
                NBA Bar Number onboarding, firm credentials, digital stamp/seal
                configuration, and the Legal Review Queue will be enabled in
                upcoming updates. No review queue items or approval actions are
                active yet.
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Available Actions</Text>

          <TouchableOpacity
            style={styles.actionCard}
            activeOpacity={0.8}
            onPress={() => router.push('/(app)/profile/legal-doc/vault' as any)}
          >
            <View style={styles.actionIconBox}>
              <Ionicons
                name="folder-open-outline"
                size={22}
                color={Palette.primary.darkGreen}
              />
            </View>
            <View style={styles.actionMeta}>
              <Text style={styles.actionTitle}>Document Vault</Text>
              <Text style={styles.actionSub}>
                View vaulted documents, HTML previews, and official PDFs scoped
                to your account.
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={Palette.neutrals.ash}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            activeOpacity={0.8}
            onPress={() => router.push('/(app)/profile' as any)}
          >
            <View style={styles.actionIconBox}>
              <Ionicons
                name="person-outline"
                size={22}
                color={Palette.primary.darkGreen}
              />
            </View>
            <View style={styles.actionMeta}>
              <Text style={styles.actionTitle}>My Profile</Text>
              <Text style={styles.actionSub}>
                View and update your basic contact details and account profile.
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={Palette.neutrals.ash}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            activeOpacity={0.8}
            onPress={() => router.push('/(app)/verification' as any)}
          >
            <View style={styles.actionIconBox}>
              <Ionicons
                name="checkmark-done-circle-outline"
                size={22}
                color={Palette.primary.darkGreen}
              />
            </View>
            <View style={styles.actionMeta}>
              <Text style={styles.actionTitle}>Account Verification</Text>
              <Text style={styles.actionSub}>
                Verify your email address, phone number, and general KYC details.
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={Palette.neutrals.ash}
            />
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }
);

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    paddingBottom: SpacingScale['2xl'],
    gap: SpacingScale.md,
  },
  heroCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  rolePillText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  heroTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 19,
    color: Palette.neutrals.ink,
  },
  heroSubtitle: {
    ...Typography.bodyS,
    fontSize: 13,
    color: Palette.neutrals.ash,
    lineHeight: 19,
  },
  noticeCard: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  noticeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  noticeIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeTextCol: {
    flex: 1,
    gap: 4,
  },
  noticeTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.primary.darkGreen,
  },
  noticeBody: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  actionsSection: {
    gap: SpacingScale.sm,
  },
  sectionTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
    marginBottom: 2,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 12,
  },
  actionIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionMeta: {
    flex: 1,
    gap: 2,
  },
  actionTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  actionSub: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
    lineHeight: 16,
  },
});

