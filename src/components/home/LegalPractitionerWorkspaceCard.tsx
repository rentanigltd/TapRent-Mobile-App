// import { Palette, SpacingScale, Typography } from '@/constants/theme';
// import Ionicons from '@react-native-vector-icons/ionicons';
// import { useRouter } from 'expo-router';
// import React from 'react';
// import {
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';

// export interface LegalPractitionerWorkspaceCardProps {
//   userName?: string;
//   userEmail?: string;
// }

// export const LegalPractitionerWorkspaceCard = React.memo(
//   function LegalPractitionerWorkspaceCard({
//     userName,
//     userEmail,
//   }: LegalPractitionerWorkspaceCardProps) {
//     const router = useRouter();

//     return (
//       <ScrollView
//         style={styles.scroll}
//         contentContainerStyle={styles.scrollContent}
//         showsVerticalScrollIndicator={false}
//       >

//         <View style={styles.noticeCard}>
//           <View style={styles.noticeHeaderRow}>
//             <View style={styles.noticeIconCircle}>
//               <Ionicons
//                 name="information-circle-outline"
//                 size={20}
//                 color={Palette.primary.darkGreen}
//               />
//             </View>
//             <View style={styles.noticeTextCol}>
//               <Text style={styles.noticeTitle}>
//                 Practitioner Onboarding & Review Suite
//               </Text>
//               <Text style={styles.noticeBody}>
//                 NBA Bar Number onboarding, firm credentials, digital stamp/seal
//                 configuration, and the Legal Review Queue will be enabled in
//                 upcoming updates. No review queue items or approval actions are
//                 active yet.
//               </Text>
//             </View>
//           </View>
//         </View>

//         <View style={styles.actionsSection}>
//           <Text style={styles.sectionTitle}>Available Actions</Text>

//           <TouchableOpacity
//             style={styles.actionCard}
//             activeOpacity={0.8}
//             onPress={() => router.push('/(app)/profile/legal-doc/vault' as any)}
//           >
//             <View style={styles.actionIconBox}>
//               <Ionicons
//                 name="folder-open-outline"
//                 size={22}
//                 color={Palette.primary.darkGreen}
//               />
//             </View>
//             <View style={styles.actionMeta}>
//               <Text style={styles.actionTitle}>Document Vault</Text>
//               <Text style={styles.actionSub}>
//                 View vaulted documents, HTML previews, and official PDFs scoped
//                 to your account.
//               </Text>
//             </View>
//             <Ionicons
//               name="chevron-forward"
//               size={18}
//               color={Palette.neutrals.ash}
//             />
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={styles.actionCard}
//             activeOpacity={0.8}
//             onPress={() => router.push('/(app)/profile' as any)}
//           >
//             <View style={styles.actionIconBox}>
//               <Ionicons
//                 name="person-outline"
//                 size={22}
//                 color={Palette.primary.darkGreen}
//               />
//             </View>
//             <View style={styles.actionMeta}>
//               <Text style={styles.actionTitle}>My Profile</Text>
//               <Text style={styles.actionSub}>
//                 View and update your basic contact details and account profile.
//               </Text>
//             </View>
//             <Ionicons
//               name="chevron-forward"
//               size={18}
//               color={Palette.neutrals.ash}
//             />
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={styles.actionCard}
//             activeOpacity={0.8}
//             onPress={() => router.push('/(app)/verification' as any)}
//           >
//             <View style={styles.actionIconBox}>
//               <Ionicons
//                 name="checkmark-done-circle-outline"
//                 size={22}
//                 color={Palette.primary.darkGreen}
//               />
//             </View>
//             <View style={styles.actionMeta}>
//               <Text style={styles.actionTitle}>Account Verification</Text>
//               <Text style={styles.actionSub}>
//                 Verify your email address, phone number, and general KYC details.
//               </Text>
//             </View>
//             <Ionicons
//               name="chevron-forward"
//               size={18}
//               color={Palette.neutrals.ash}
//             />
//           </TouchableOpacity>
//         </View>
//       </ScrollView>
//     );
//   }
// );

// const styles = StyleSheet.create({
//   scroll: {
//     flex: 1,
//   },
//   scrollContent: {
//     paddingHorizontal: SpacingScale.md,
//     paddingTop: SpacingScale.md,
//     paddingBottom: SpacingScale['2xl'],
//     gap: SpacingScale.md,
//   },
//   heroCard: {
//     backgroundColor: Palette.neutrals.white,
//     borderRadius: 20,
//     padding: SpacingScale.lg,
//     borderWidth: 1,
//     borderColor: Palette.neutrals.border,
//     gap: 10,
//   },
//   badgeRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   rolePill: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 6,
//     backgroundColor: Palette.primary.paleGreen,
//     paddingHorizontal: 10,
//     paddingVertical: 5,
//     borderRadius: 999,
//   },
//   rolePillText: {
//     ...Typography.caption,
//     fontFamily: 'P700',
//     fontSize: 11,
//     color: Palette.primary.darkGreen,
//   },
//   heroTitle: {
//     ...Typography.h3,
//     fontFamily: 'P700',
//     fontSize: 19,
//     color: Palette.neutrals.ink,
//   },
//   heroSubtitle: {
//     ...Typography.bodyS,
//     fontSize: 13,
//     color: Palette.neutrals.ash,
//     lineHeight: 19,
//   },
//   noticeCard: {
//     backgroundColor: Palette.primary.paleGreen,
//     borderRadius: 16,
//     padding: SpacingScale.md,
//     borderWidth: 1,
//     borderColor: Palette.primary.lightGreen,
//   },
//   noticeHeaderRow: {
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     gap: 10,
//   },
//   noticeIconCircle: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: Palette.neutrals.white,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   noticeTextCol: {
//     flex: 1,
//     gap: 4,
//   },
//   noticeTitle: {
//     ...Typography.bodyS,
//     fontFamily: 'P700',
//     fontSize: 13,
//     color: Palette.primary.darkGreen,
//   },
//   noticeBody: {
//     ...Typography.caption,
//     fontSize: 12,
//     color: Palette.neutrals.charcoal,
//     lineHeight: 18,
//   },
//   actionsSection: {
//     gap: SpacingScale.sm,
//   },
//   sectionTitle: {
//     ...Typography.bodyM,
//     fontFamily: 'P700',
//     fontSize: 15,
//     color: Palette.neutrals.ink,
//     marginBottom: 2,
//   },
//   actionCard: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: Palette.neutrals.white,
//     borderRadius: 16,
//     padding: SpacingScale.md,
//     borderWidth: 1,
//     borderColor: Palette.neutrals.border,
//     gap: 12,
//   },
//   actionIconBox: {
//     width: 44,
//     height: 44,
//     borderRadius: 12,
//     backgroundColor: Palette.primary.paleGreen,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   actionMeta: {
//     flex: 1,
//     gap: 2,
//   },
//   actionTitle: {
//     ...Typography.bodyS,
//     fontFamily: 'P700',
//     fontSize: 14,
//     color: Palette.neutrals.ink,
//   },
//   actionSub: {
//     ...Typography.caption,
//     fontSize: 11,
//     color: Palette.neutrals.ash,
//     lineHeight: 16,
//   },
// });


import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectIsLegalPractitioner, selectUser } from '@/features/auth/authSelectors';
import { useGetLegalProfileQuery } from '@/services/legalProfileApi';
import { RootState } from '@/store';
import { deriveLegalProfileStatusSummary } from '@/utils/legalProfileForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSelector } from 'react-redux';

export interface LegalPractitionerWorkspaceCardProps {
  userName?: string;
  userEmail?: string;
}

interface WorkspaceLinkProps {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  title: string;
  description: string;
  badgeText?: string;
  onPress: () => void;
  isLast?: boolean;
}

const WorkspaceLink = React.memo(function WorkspaceLink({
  icon,
  title,
  description,
  badgeText,
  onPress,
  isLast = false,
}: WorkspaceLinkProps) {
  return (
    <TouchableOpacity
      style={[styles.linkRow, !isLast && styles.linkDivider]}
      activeOpacity={0.65}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={description}
    >
      <View style={styles.linkIcon}>
        <Ionicons name={icon} size={21} color={Palette.primary.darkGreen} />
      </View>
      <View style={styles.linkCopy}>
        <View style={styles.linkTitleRow}>
          <Text style={styles.linkTitle}>{title}</Text>
          {badgeText ? (
            <View style={styles.linkBadge}>
              <Text style={styles.linkBadgeText}>{badgeText}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.linkDescription}>{description}</Text>
      </View>
      <Ionicons
        name="chevron-forward"
        size={17}
        color={Palette.neutrals.ash}
      />
    </TouchableOpacity>
  );
});

export const LegalPractitionerWorkspaceCard = React.memo(
  function LegalPractitionerWorkspaceCard({
    userName,
    userEmail,
  }: LegalPractitionerWorkspaceCardProps) {
    const router = useRouter();
    const isAuthenticated = useSelector(
      (state: RootState) => state.auth.isAuthenticated
    );
    const token = useSelector((state: RootState) => state.auth.token);
    const user = useSelector(selectUser);
    const isLegalPractitioner = useSelector(selectIsLegalPractitioner);

    const canQueryLegalProfile = Boolean(
      isAuthenticated && token && isLegalPractitioner
    );

    const { data: legalProfileRes } = useGetLegalProfileQuery(undefined, {
      skip: !canQueryLegalProfile,
    });

    const rawProfile = legalProfileRes?.data ?? null;
    const legalProfile =
      canQueryLegalProfile &&
      rawProfile &&
      (!user?.id || !rawProfile.user_id || rawProfile.user_id === user.id)
        ? rawProfile
        : null;

    const statusSummary = deriveLegalProfileStatusSummary(legalProfile);
    const displayName = userName?.trim();
    const displayEmail = userEmail?.trim();

    const legalProfileTitle = statusSummary.isProfileSaved
      ? 'Professional profile'
      : 'Complete legal profile';

    const legalProfileDescription = statusSummary.isProfileSaved
      ? `${legalProfile?.bar_number || 'NBA Bar No.'} • ${legalProfile?.jurisdiction_state || 'Jurisdiction'}${legalProfile?.law_firm ? ` • ${legalProfile.law_firm}` : ''}`
      : 'Set up your NBA Bar Number, firm details, jurisdiction, and signature/stamp URLs';

    return (
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.intro}>
          <View style={styles.eyebrowRow}>
            <View style={styles.eyebrowLine} />
            <Text style={styles.eyebrow}>LEGAL PRACTITIONER</Text>
          </View>
          <Text style={styles.title}>Legal Practitioner Workspace</Text>
          <Text style={styles.subtitle}>
            {displayName ? `Signed in as ${displayName}. ` : ''}
            Access your professional credentials, vaulted documents, and account
            settings in one place.
          </Text>
          {displayEmail ? (
            <Text style={styles.email}>{displayEmail}</Text>
          ) : null}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Workspace</Text>
          <View style={styles.linkGroup}>
            <WorkspaceLink
              icon="document-text-outline"
              title="Legal review queue"
              description="Vet pending statutory notices and tenancy agreements"
              onPress={() =>
                router.push('/(app)/profile/legal/review-queue' as any)
              }
            />
            <WorkspaceLink
              icon="briefcase-outline"
              title={legalProfileTitle}
              description={legalProfileDescription}
              badgeText={statusSummary.statusLabel}
              onPress={() => router.push('/(app)/profile/legal/profile' as any)}
            />
            <WorkspaceLink
              icon="folder-open-outline"
              title="Document vault"
              description="Access saved documents, previews and PDFs"
              onPress={() => router.push('/(app)/profile/legal-doc/vault' as any)}
            />
            <WorkspaceLink
              icon="person-outline"
              title="My profile"
              description="Manage your contact and account details"
              onPress={() => router.push('/(app)/profile' as any)}
            />
            <WorkspaceLink
              icon="shield-checkmark-outline"
              title="Account verification"
              description="Review your verification and KYC details"
              onPress={() => router.push('/(app)/verification' as any)}
              isLast
            />
          </View>
        </View>

        <View style={styles.availabilitySection}>
          <View style={styles.availabilityHeadingRow}>
            <Text style={styles.sectionHeading}>Compliance & Stamping</Text>
          </View>
          <View style={styles.availabilityFootnote}>
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={Palette.neutrals.ash}
            />
            <Text style={styles.availabilityFootnoteText}>
              Complete your Professional Profile before endorsing pending statutory
              instruments. Approval and disapproval actions are recorded directly in the
              backend review audit trail.
            </Text>
          </View>
        </View>
      </ScrollView>
    );
  }
);

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: Palette.neutrals.offWhite,
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: 28,
    paddingBottom: SpacingScale['2xl'],
  },
  intro: {
    marginBottom: 34,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginBottom: 13,
  },
  eyebrowLine: {
    width: 17,
    height: 2,
    borderRadius: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  eyebrow: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 10,
    letterSpacing: 1.2,
    color: Palette.primary.darkGreen,
  },
  title: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 25,
    lineHeight: 32,
    color: Palette.neutrals.ink,
    marginBottom: 8,
  },
  subtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    fontSize: 13,
    lineHeight: 21,
    color: Palette.neutrals.charcoal,
  },
  email: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    marginTop: 8,
    color: Palette.neutrals.ash,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeading: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ink,
    marginBottom: 14,
  },
  linkGroup: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.neutrals.border,
    paddingHorizontal: 15,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    minHeight: 82,
    gap: 12,
  },
  linkDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.neutrals.border,
  },
  linkIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: Palette.primary.paleGreen,
  },
  linkCopy: {
    flex: 1,
    gap: 4,
  },
  linkTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  linkTitle: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  linkBadge: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  linkBadgeText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 10,
    color: Palette.primary.darkGreen,
  },
  linkDescription: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    lineHeight: 17,
    color: Palette.neutrals.ash,
  },
  availabilitySection: {
    paddingTop: 4,
  },
  availabilityHeadingRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 12,
  },
  comingSoon: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 10,
    letterSpacing: 0.7,
    color: Palette.neutrals.ash,
  },
  availabilityBody: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    fontSize: 13,
    lineHeight: 21,
  },
  availabilityFootnote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginTop: 15,
    paddingTop: 14,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.neutrals.border,
  },
  availabilityFootnoteText: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    lineHeight: 18,
    color: Palette.neutrals.ash,
    flex: 1,
  },
});
