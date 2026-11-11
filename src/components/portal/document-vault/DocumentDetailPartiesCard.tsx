import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { VaultDocument } from '@/types/documents';
import { DocumentContentSummaryRow } from '@/utils/documentVault';

export interface DocumentDetailPartiesCardProps {
  document: VaultDocument;
  recipientDisplay: {
    hasPlatformRecipientId: boolean;
    recipientIdText: string;
    recipientNameText: string | null;
    modeDescription: string;
  };
  contentRows: DocumentContentSummaryRow[];
}

export const DocumentDetailPartiesCard = React.memo(
  function DocumentDetailPartiesCard({
    document,
    recipientDisplay,
    contentRows,
  }: DocumentDetailPartiesCardProps) {
    return (
      <View style={styles.card}>
        <View style={styles.sectionHeader}>
          <Ionicons
            name="people-outline"
            size={18}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.sectionTitle}>Parties & Record Particulars</Text>
        </View>

        <View style={styles.partyGrid}>
          <View style={styles.partyBox}>
            <Text style={styles.partyLabel}>Issuer Account ID</Text>
            <Text style={styles.partyValueMono} selectable>
              {document.issuer_id || '—'}
            </Text>
          </View>

          <View style={styles.partyBox}>
            <Text style={styles.partyLabel}>Recipient</Text>
            {recipientDisplay.recipientNameText ? (
              <Text style={styles.partyValuePrimary}>
                {recipientDisplay.recipientNameText}
              </Text>
            ) : null}
            <Text style={styles.partyValueMono} selectable>
              {recipientDisplay.recipientIdText}
            </Text>
            <Text style={styles.partyHint}>{recipientDisplay.modeDescription}</Text>
          </View>

          {document.tenancy_id ? (
            <View style={styles.partyBox}>
              <Text style={styles.partyLabel}>Linked Tenancy ID</Text>
              <Text style={styles.partyValueMono} selectable>
                {document.tenancy_id}
              </Text>
            </View>
          ) : null}

          {document.property_id ? (
            <View style={styles.partyBox}>
              <Text style={styles.partyLabel}>Linked Property ID</Text>
              <Text style={styles.partyValueMono} selectable>
                {document.property_id}
              </Text>
            </View>
          ) : null}
        </View>

        {contentRows.length > 0 && (
          <View style={styles.contentSection}>
            <Text style={styles.subHeader}>Document Particulars</Text>
            <View style={styles.rowsContainer}>
              {contentRows.map((row) => (
                <View key={row.key} style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{row.label}</Text>
                  <Text style={styles.detailValue} selectable>
                    {row.value}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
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
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  partyGrid: {
    gap: 10,
  },
  partyBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 3,
  },
  partyLabel: {
    ...Typography.caption,
    fontSize: 10,
    color: Palette.neutrals.ash,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  partyValuePrimary: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  partyValueMono: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.neutrals.charcoal,
  },
  partyHint: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  contentSection: {
    marginTop: 4,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    gap: 10,
  },
  subHeader: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  rowsContainer: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F9FAFB',
  },
  detailLabel: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ash,
    flex: 0.45,
  },
  detailValue: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
    flex: 0.55,
    textAlign: 'right',
  },
});

