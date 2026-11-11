import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { LegalReviewAuditEntry } from '@/types/legalReview';
import { formatDocumentVaultDate } from '@/utils/documentVault';
import { formatLegalReviewAuditActionLabel } from '@/utils/legalReview';

export interface LegalReviewHistoryCardProps {
  reviews: LegalReviewAuditEntry[];
}

export const LegalReviewHistoryCard = React.memo(function LegalReviewHistoryCard({
  reviews,
}: LegalReviewHistoryCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Ionicons
          name="time-outline"
          size={18}
          color={Palette.primary.darkGreen}
        />
        <Text style={styles.title}>Legal Review Audit History</Text>
      </View>

      {reviews.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            No review decisions have been recorded for this document yet.
          </Text>
        </View>
      ) : (
        <View style={styles.entriesCol}>
          {reviews.map((entry, idx) => {
            const isApproved =
              String(entry.action || '').toLowerCase() === 'approved';
            const isDisapproved =
              String(entry.action || '').toLowerCase() === 'disapproved';
            const dateDisplay = formatDocumentVaultDate(entry.created_at, true);

            return (
              <View
                key={entry.id || `review-${idx}`}
                style={[
                  styles.entryCard,
                  idx < reviews.length - 1 && styles.entryDivider,
                ]}
              >
                <View style={styles.entryHeaderRow}>
                  <View
                    style={[
                      styles.actionPill,
                      isApproved
                        ? styles.pillApproved
                        : isDisapproved
                        ? styles.pillDisapproved
                        : styles.pillNeutral,
                    ]}
                  >
                    <Text
                      style={[
                        styles.actionPillText,
                        isApproved
                          ? styles.pillTextApproved
                          : isDisapproved
                          ? styles.pillTextDisapproved
                          : styles.pillTextNeutral,
                      ]}
                    >
                      {formatLegalReviewAuditActionLabel(entry.action)}
                    </Text>
                  </View>
                  <Text style={styles.dateText}>{dateDisplay}</Text>
                </View>

                {entry.practitioner_name ? (
                  <Text style={styles.metaLine}>
                    <Text style={styles.metaLabel}>Practitioner: </Text>
                    {entry.practitioner_name}
                    {entry.bar_number ? ` (${entry.bar_number})` : ''}
                  </Text>
                ) : null}

                {entry.law_firm ? (
                  <Text style={styles.metaLine}>
                    <Text style={styles.metaLabel}>Firm: </Text>
                    {entry.law_firm}
                  </Text>
                ) : null}

                {entry.notes ? (
                  <View style={styles.notesBox}>
                    <Text style={styles.notesLabel}>Review Notes</Text>
                    <Text style={styles.notesText}>{entry.notes}</Text>
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  emptyBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 12,
  },
  emptyText: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ash,
    lineHeight: 17,
  },
  entriesCol: {
    gap: 12,
  },
  entryCard: {
    gap: 6,
    paddingBottom: 10,
  },
  entryDivider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.neutrals.border,
  },
  entryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  pillApproved: {
    backgroundColor: '#ECFDF5',
  },
  pillDisapproved: {
    backgroundColor: '#FEF2F2',
  },
  pillNeutral: {
    backgroundColor: '#F3F4F6',
  },
  actionPillText: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
  },
  pillTextApproved: {
    color: '#047857',
  },
  pillTextDisapproved: {
    color: '#B91C1C',
  },
  pillTextNeutral: {
    color: Palette.neutrals.charcoal,
  },
  dateText: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  metaLine: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.charcoal,
  },
  metaLabel: {
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  notesBox: {
    marginTop: 4,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 10,
    gap: 3,
  },
  notesLabel: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  notesText: {
    ...Typography.bodyS,
    fontSize: 12,
    color: Palette.neutrals.ink,
    lineHeight: 18,
  },
});
