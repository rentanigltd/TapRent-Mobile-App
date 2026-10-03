import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { PorterLeaseSummary } from '@/types/porter';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

export interface DocumentItem {
  id: string;
  title: string;
  type: string;
  icon?: string;
  category?: 'legal' | 'receipt' | 'checklist' | string;
  description?: string;
  url?: string;
  createdAt?: string;
}

interface DocumentVaultListProps {
  leaseSummary?: PorterLeaseSummary;
  documents?: DocumentItem[];
}

export function DocumentVaultList({ leaseSummary, documents = [] }: DocumentVaultListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDocs = documents.filter(
    (doc) =>
      doc.title.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      (doc.description && doc.description.toLowerCase().includes(searchQuery.toLowerCase().trim()))
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Document Vault</Text>
        <Text style={styles.subtitle}>Verified digital agreements, files, and payment records</Text>
      </View>

      {documents.length > 0 && (
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={18} color={Palette.neutrals.ash} />
          <TextInput
            placeholder="Search files & documents in vault..."
            placeholderTextColor="#9CA3AF"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')} activeOpacity={0.7}>
              <Ionicons name="close-circle" size={16} color={Palette.neutrals.ash} />
            </TouchableOpacity>
          )}
        </View>
      )}

      {documents.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="folder-open-outline" size={36} color={Palette.neutrals.ash} />
          </View>
          <Text style={styles.emptyTitle}>No Documents Available</Text>
          <Text style={styles.emptySubtitle}>
            Verified tenancy agreements, rent receipts, and condition reports will be listed here once issued and synchronized with the backend.
          </Text>
          <View style={styles.pendingBadge}>
            <Ionicons name="time-outline" size={14} color="#6B7280" />
            <Text style={styles.pendingBadgeText}>
              Document Vault persistence pending backend synchronization
            </Text>
          </View>
        </View>
      ) : filteredDocs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No Matching Documents</Text>
          <Text style={styles.emptySubtitle}>No records match "{searchQuery}"</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {filteredDocs.map((doc) => (
            <View key={doc.id} style={styles.card}>
              <View style={styles.iconBox}>
                <Ionicons
                  name={(doc.icon as any) || 'document-text-outline'}
                  size={22}
                  color={Palette.primary.darkGreen}
                />
              </View>
              <View style={styles.metaFlex}>
                <Text style={styles.docTitle}>{doc.title}</Text>
                <Text style={styles.docType}>{doc.type}</Text>
                {doc.description ? (
                  <Text style={styles.docDesc} numberOfLines={1}>
                    {doc.description}
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  header: {
    gap: 2,
  },
  title: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  subtitle: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
    fontSize: 11,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ink,
    paddingVertical: 0,
  },
  list: {
    gap: SpacingScale.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 14,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaFlex: {
    flex: 1,
    gap: 2,
  },
  docTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  docType: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 10,
    color: Palette.primary.darkGreen,
  },
  docDesc: {
    ...Typography.caption,
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SpacingScale.xl,
    paddingHorizontal: SpacingScale.md,
    gap: 8,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: '#374151',
  },
  emptySubtitle: {
    ...Typography.bodyS,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
    fontSize: 12,
  },
  pendingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 8,
  },
  pendingBadgeText: {
    ...Typography.caption,
    color: '#6B7280',
    fontSize: 11,
  },
});
