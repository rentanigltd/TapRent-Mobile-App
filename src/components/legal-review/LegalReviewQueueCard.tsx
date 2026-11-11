import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { DocumentStatusBadge } from '@/components/portal/document-vault';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { VaultDocument } from '@/types/documents';
import {
  formatDocumentVaultDate,
  getDocumentTypeMeta,
} from '@/utils/documentVault';
import {
  extractLegalReviewPartyContext,
  isDocumentEligibleForLegalDecision,
} from '@/utils/legalReview';

export interface LegalReviewQueueCardProps {
  document: VaultDocument;
  onPress: (document: VaultDocument) => void;
}

export const LegalReviewQueueCard = React.memo(function LegalReviewQueueCard({
  document,
  onPress,
}: LegalReviewQueueCardProps) {
  const typeMeta = getDocumentTypeMeta(document.document_type);
  const context = extractLegalReviewPartyContext(document);
  const canActOnItem = isDocumentEligibleForLegalDecision(document);
  const formattedDate = formatDocumentVaultDate(document.updated_at || document.created_at);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(document)}
      activeOpacity={0.78}
    >
      <View style={styles.topRow}>
        <View style={styles.iconBox}>
          <Ionicons
            name={typeMeta.icon as any}
            size={20}
            color={Palette.primary.darkGreen}
          />
        </View>
        <View style={styles.headerMeta}>
          <Text style={styles.docType}>{typeMeta.label}</Text>
          {document.document_number ? (
            <Text style={styles.docNumber}>{document.document_number}</Text>
          ) : null}
        </View>
        <DocumentStatusBadge status={document.status} size="sm" />
      </View>

      <Text style={styles.title} numberOfLines={2}>
        {document.title || typeMeta.label}
      </Text>

      {(context.landlordName || context.tenantName || context.propertyAddress) && (
        <View style={styles.contextBox}>
          {context.landlordName ? (
            <Text style={styles.contextLine} numberOfLines={1}>
              <Text style={styles.contextLabel}>Landlord: </Text>
              {context.landlordName}
            </Text>
          ) : null}
          {context.tenantName ? (
            <Text style={styles.contextLine} numberOfLines={1}>
              <Text style={styles.contextLabel}>Tenant: </Text>
              {context.tenantName}
            </Text>
          ) : null}
          {context.propertyAddress ? (
            <Text style={styles.contextLine} numberOfLines={1}>
              <Text style={styles.contextLabel}>Premises: </Text>
              {context.propertyAddress}
            </Text>
          ) : null}
        </View>
      )}

      <View style={styles.footerRow}>
        <Text style={styles.dateText}>Submitted {formattedDate}</Text>
        <View style={styles.ctaRow}>
          <Text style={styles.ctaText}>
            {canActOnItem ? 'Review Document' : 'View Audit'}
          </Text>
          <Ionicons
            name="chevron-forward"
            size={15}
            color={Palette.primary.darkGreen}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMeta: {
    flex: 1,
    gap: 1,
  },
  docType: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  docNumber: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  title: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
    lineHeight: 20,
  },
  contextBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 3,
  },
  contextLine: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  contextLabel: {
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.neutrals.border,
  },
  dateText: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  ctaText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
});
