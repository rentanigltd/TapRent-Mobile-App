import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { VaultDocument } from '@/types/documents';
import {
  DocumentStatusMeta,
  DocumentTypeMeta,
  formatDocumentVaultDate,
} from '@/utils/documentVault';
import { DocumentStatusBadge } from './DocumentStatusBadge';

export interface DocumentDetailOverviewCardProps {
  document: VaultDocument;
  typeMeta: DocumentTypeMeta;
  statusMeta: DocumentStatusMeta;
}

export const DocumentDetailOverviewCard = React.memo(
  function DocumentDetailOverviewCard({
    document,
    typeMeta,
    statusMeta,
  }: DocumentDetailOverviewCardProps) {
    const createdFormatted = formatDocumentVaultDate(document.created_at, true);
    const updatedFormatted = document.updated_at
      ? formatDocumentVaultDate(document.updated_at, true)
      : null;

    return (
      <View style={styles.card}>
        <View style={styles.topHeader}>
          <View style={styles.typePill}>
            <Ionicons
              name={typeMeta.icon as any}
              size={15}
              color={Palette.primary.darkGreen}
            />
            <Text style={styles.typePillText}>{typeMeta.label}</Text>
          </View>
          <DocumentStatusBadge status={document.status} size="md" />
        </View>

        <Text style={styles.title}>{document.title || typeMeta.label}</Text>

        {document.document_number ? (
          <View style={styles.docNumberBox}>
            <Text style={styles.docNumberLabel}>Document Reference Number</Text>
            <Text style={styles.docNumberValue} selectable>
              {document.document_number}
            </Text>
          </View>
        ) : null}

        {/* Status notice banner so pending/changes-requested are never mistaken for issued */}
        <View
          style={[
            styles.statusNoticeBox,
            {
              backgroundColor: statusMeta.badgeBg,
              borderColor: statusMeta.badgeBorder,
            },
          ]}
        >
          <Ionicons
            name={statusMeta.icon as any}
            size={18}
            color={statusMeta.badgeText}
          />
          <View style={styles.statusNoticeTextCol}>
            <Text
              style={[styles.statusNoticeTitle, { color: statusMeta.badgeText }]}
            >
              Status: {statusMeta.label}
            </Text>
            <Text
              style={[styles.statusNoticeSub, { color: statusMeta.badgeText }]}
            >
              {statusMeta.summary}
            </Text>
          </View>
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Vault Document ID</Text>
            <Text style={styles.metaValueMono} selectable numberOfLines={1}>
              {document.id}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.metaLabel}>Created At</Text>
            <Text style={styles.metaValue}>{createdFormatted}</Text>
          </View>

          {updatedFormatted ? (
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Last Updated</Text>
              <Text style={styles.metaValue}>{updatedFormatted}</Text>
            </View>
          ) : null}

          {document.verification_hash ? (
            <View style={styles.hashBox}>
              <View style={styles.hashHeaderRow}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={14}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.hashLabel}>Cryptographic Verification Hash</Text>
              </View>
              <Text style={styles.hashValue} selectable>
                {document.verification_hash}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 14,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  typePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  typePillText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  title: {
    ...Typography.h4,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
    lineHeight: 25,
  },
  docNumberBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 2,
  },
  docNumberLabel: {
    ...Typography.caption,
    fontSize: 10,
    color: Palette.neutrals.ash,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  docNumberValue: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  statusNoticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusNoticeTextCol: {
    flex: 1,
    gap: 2,
  },
  statusNoticeTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 12,
  },
  statusNoticeSub: {
    ...Typography.caption,
    fontSize: 11,
    lineHeight: 16,
  },
  metaGrid: {
    gap: 10,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  metaLabel: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  metaValue: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
    textAlign: 'right',
    flex: 1,
  },
  metaValueMono: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.neutrals.charcoal,
    textAlign: 'right',
    flex: 1,
  },
  hashBox: {
    marginTop: 4,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 6,
  },
  hashHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hashLabel: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  hashValue: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.charcoal,
    lineHeight: 16,
  },
});

