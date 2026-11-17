import { Palette, SpacingScale, Typography } from '@/constants/theme';
import {
  NoticeOfOwnersIntentionDocumentContent,
  NoticeToQuitDocumentContent,
  VaultDocument,
} from '@/types/documents';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface NoticeSuccessViewProps {
  /**
   * The generated vault document. Generic enough to handle both NTQ and NOI.
   * Type-erased to `Record<string, unknown>` since success view only reads top-level fields.
   */
  document: VaultDocument<
    NoticeToQuitDocumentContent | NoticeOfOwnersIntentionDocumentContent
  >;
  /** Display title shown in the success card, e.g. "Notice to Quit Generated". */
  title: string;
  /** Descriptive body text. */
  description: string;
  onDone: () => void;
}

export const NoticeSuccessView: React.FC<NoticeSuccessViewProps> = React.memo(
  ({ document, title, description, onDone }) => {
    const router = useRouter();
    const documentRef = document.document_number || document.id;

    const handleViewVault = React.useCallback(() => {
      onDone();
      router.push('/(app)/profile/legal-doc/vault' as never);
    }, [onDone, router]);

    return (
      <View style={styles.container}>
        <View style={styles.card}>
          {/* Success icon */}
          <View style={styles.iconCircle}>
            <Ionicons name="checkmark-circle" size={54} color="#15803D" />
          </View>

          <Text style={styles.title}>{title}</Text>

          {/* Pending Legal Review badge */}
          <View
            style={styles.statusBadge}
            accessibilityRole="text"
            accessibilityLabel="Status: Pending Legal Review"
          >
            <Ionicons name="time-outline" size={14} color="#B45309" />
            <Text style={styles.statusBadgeText}>Pending Legal Review</Text>
          </View>

          <Text style={styles.docRef}>Doc Ref: {documentRef}</Text>

          <Text style={styles.description}>{description}</Text>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleViewVault}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="View in Document Vault"
            >
              <Ionicons
                name="folder-open-outline"
                size={18}
                color={Palette.neutrals.white}
              />
              <Text style={styles.primaryBtnText}>View in Document Vault</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={onDone}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Done"
            >
              <Text style={styles.secondaryBtnText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }
);

NoticeSuccessView.displayName = 'NoticeSuccessView';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFBF9',
    padding: SpacingScale.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.xl,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SpacingScale.md,
  },
  title: {
    ...Typography.h3,
    color: '#0F172A',
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    marginBottom: 8,
  },
  statusBadgeText: {
    ...Typography.caption,
    color: '#B45309',
    fontWeight: '600',
  },
  docRef: {
    ...Typography.labelM,
    color: '#64748B',
    marginBottom: SpacingScale.md,
  },
  description: {
    ...Typography.bodyS,
    color: '#475569',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: SpacingScale.xl,
  },
  actions: {
    width: '100%',
    gap: SpacingScale.sm,
  },
  primaryBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: {
    ...Typography.labelL,
    color: Palette.neutrals.white,
    fontWeight: '700',
  },
  secondaryBtn: {
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  secondaryBtnText: {
    ...Typography.labelL,
    color: '#475569',
    fontWeight: '600',
  },
});

