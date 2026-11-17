import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { TenancyAgreementDocumentContent, VaultDocument } from '@/types/documents';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface TenancyAgreementSuccessViewProps {
  document: VaultDocument<TenancyAgreementDocumentContent>;
  onDone: () => void;
}

export const TenancyAgreementSuccessView: React.FC<
  TenancyAgreementSuccessViewProps
> = ({ document, onDone }) => {
  const router = useRouter();
  const documentNumber = document.document_number || document.id;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconCircle}>
          <Ionicons name="checkmark-circle" size={54} color="#15803D" />
        </View>

        <Text style={styles.title}>Tenancy Agreement Generated</Text>

        <View style={styles.statusBadge}>
          <Ionicons name="time-outline" size={14} color="#B45309" />
          <Text style={styles.statusBadgeText}>Pending Legal Review</Text>
        </View>

        <Text style={styles.docNumber}>Doc Ref: {documentNumber}</Text>

        <Text style={styles.description}>
          Your residential tenancy agreement has been created and submitted for
          legal practitioner review and NBA vetting. You can track its status
          and view HTML/PDF copies anytime in your Document Vault.
        </Text>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => {
              onDone();
              router.push('/(app)/profile/legal-doc/vault' as any);
            }}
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
            accessibilityLabel="Done and return"
          >
            <Text style={styles.secondaryBtnText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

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
  docNumber: {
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

