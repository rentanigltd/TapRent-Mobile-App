import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { VaultDocument } from '@/types/documents';
import {
  formatDocumentVaultDate,
  getDocumentStatusMeta,
  getDocumentTypeMeta,
} from '@/utils/documentVault';
import { DocumentStatusBadge } from './DocumentStatusBadge';

export interface DocumentVaultCardProps {
  document: VaultDocument;
  onPress: (documentId: string) => void;
}

export const DocumentVaultCard = React.memo(function DocumentVaultCard({
  document,
  onPress,
}: DocumentVaultCardProps) {
  const typeMeta = getDocumentTypeMeta(document.document_type);
  const statusMeta = getDocumentStatusMeta(document.status);
  const createdDate = formatDocumentVaultDate(document.created_at);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(document.id)}
      activeOpacity={0.78}
    >
      <View style={styles.topRow}>
        <View style={styles.iconBox}>
          <Ionicons
            name={typeMeta.icon as any}
            size={21}
            color={Palette.primary.darkGreen}
          />
        </View>

        <View style={styles.metaFlex}>
          <View style={styles.titleRow}>
            <Text style={styles.docTitle} numberOfLines={2}>
              {document.title || typeMeta.label}
            </Text>
          </View>

          <Text style={styles.docType} numberOfLines={1}>
            {typeMeta.label}
          </Text>

          <View style={styles.subMetaRow}>
            {document.document_number ? (
              <View style={styles.docNumberPill}>
                <Ionicons name="barcode-outline" size={12} color={Palette.neutrals.charcoal} />
                <Text style={styles.docNumberText} numberOfLines={1}>
                  {document.document_number}
                </Text>
              </View>
            ) : null}

            <View style={styles.dateItem}>
              <Ionicons name="calendar-outline" size={12} color={Palette.neutrals.ash} />
              <Text style={styles.dateText}>{createdDate}</Text>
            </View>
          </View>
        </View>

        <Ionicons
          name="chevron-forward"
          size={18}
          color={Palette.neutrals.ash}
        />
      </View>

      <View style={styles.footerRow}>
        <DocumentStatusBadge status={document.status} />

        {statusMeta.isPendingReview && (
          <Text style={styles.statusHintWarning} numberOfLines={1}>
            Awaiting lawyer review • Not yet issued
          </Text>
        )}

        {statusMeta.requiresChanges && (
          <Text style={styles.statusHintDanger} numberOfLines={1}>
            Revisions requested before approval
          </Text>
        )}

        {statusMeta.isOfficial && (
          <View style={styles.actionHint}>
            <Text style={styles.actionHintText}>View & Download</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#F9FAFB',
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaFlex: {
    flex: 1,
    gap: 3,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  docTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    lineHeight: 19,
  },
  docType: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  subMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 2,
  },
  docNumberPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFEFEF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  docNumberText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 10,
    color: Palette.neutrals.charcoal,
  },
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 8,
  },
  statusHintWarning: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 10,
    color: '#B45309',
    flex: 1,
    textAlign: 'right',
  },
  statusHintDanger: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 10,
    color: '#B91C1C',
    flex: 1,
    textAlign: 'right',
  },
  actionHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionHintText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
});

