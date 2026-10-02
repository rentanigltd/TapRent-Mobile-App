import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { PorterLeaseSummary } from '@/types/porter';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface DocumentItem {
  id: string;
  title: string;
  type: string;
  icon: string;
  category: 'legal' | 'receipt' | 'checklist';
  description: string;
}

const VAULT_DOCS: DocumentItem[] = [
  {
    id: 'doc-tenancy',
    title: 'Standard Tenancy Agreement',
    type: 'Official Contract',
    icon: 'document-text-outline',
    category: 'legal',
    description: 'Enforceable residential lease agreement with verified digital signatures.',
  },
  {
    id: 'doc-receipt',
    title: 'Rent Payment Receipt',
    type: 'Financial Proof',
    icon: 'receipt-outline',
    category: 'receipt',
    description: 'Itemized rent receipt with transaction timestamp and verification ID.',
  },
  {
    id: 'doc-inspection',
    title: 'Property Condition & Move-In Checklist',
    type: 'Inspection Sign-Off',
    icon: 'clipboard-outline',
    category: 'checklist',
    description: 'Physical inspection record confirming state of fixtures, locks, and utility meters.',
  },
  {
    id: 'doc-notice',
    title: 'Notice to Quit',
    type: 'Statutory Notice',
    icon: 'warning-outline',
    category: 'legal',
    description: 'Standard 7-Day / 30-Day tenancy renewal and vacation notices.',
  },
];

interface DocumentVaultListProps {
  leaseSummary?: PorterLeaseSummary;
}

export function DocumentVaultList({ leaseSummary }: DocumentVaultListProps) {
  const { toast } = useToast();
  const [selectedDoc, setSelectedDoc] = useState<DocumentItem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleOpenDoc = (doc: DocumentItem) => {
    setSelectedDoc(doc);
  };

  const handleDownload = () => {
    toast.success(`Saved ${selectedDoc?.title || 'document'} to device.`);
    setSelectedDoc(null);
  };

  const todayStr = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const filteredDocs = VAULT_DOCS.filter(
    (doc) =>
      doc.title.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
      doc.description.toLowerCase().includes(searchQuery.toLowerCase().trim())
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Document Vault</Text>
        <Text style={styles.subtitle}>Verified digital agreements, files, and payment records</Text>
      </View>

      {/* Search Bar for Vault Documents */}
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

      <View style={styles.list}>
        {filteredDocs.map((doc) => (
          <TouchableOpacity
            key={doc.id}
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => handleOpenDoc(doc)}
          >
            <View style={styles.iconBox}>
              <Ionicons name={doc.icon as any} size={22} color={Palette.primary.darkGreen} />
            </View>

            <View style={styles.metaFlex}>
              <Text style={styles.docTitle}>{doc.title}</Text>
              <Text style={styles.docType}>{doc.type}</Text>
              <Text style={styles.docDesc} numberOfLines={1}>
                {doc.description}
              </Text>
            </View>

            <View style={styles.actionIcon}>
              <Ionicons name="eye-outline" size={18} color={Palette.neutrals.ash} />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* Document In-App Preview Modal */}
      <Modal
        visible={!!selectedDoc}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedDoc(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalHeaderInfo}>
                <Text style={styles.modalTitle}>{selectedDoc?.title}</Text>
                <Text style={styles.modalSubtitle}>{selectedDoc?.type}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setSelectedDoc(null)}
                style={styles.modalCloseBtn}
                activeOpacity={0.7}
              >
                <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            {/* Modal Body: Render Simulated Official Document */}
            <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
              {selectedDoc?.category === 'legal' && (
                <View style={styles.paperDoc}>
                  <View style={styles.docWatermark}>
                    <Text style={styles.watermarkText}>VERIFIED RENTA DOCUMENT</Text>
                  </View>
                  <Text style={styles.docHeading}>RESIDENTIAL TENANCY AGREEMENT</Text>
                  <Text style={styles.docDate}>Executed: {todayStr}</Text>

                  <View style={styles.clauseBox}>
                    <Text style={styles.clauseTitle}>1. Demised Premises</Text>
                    <Text style={styles.clauseText}>
                      Property: {leaseSummary?.propertyTitle || 'Flat 4B, Emerald Gardens'}{'\n'}
                      Location: {leaseSummary?.propertyAddress || 'Lekki Phase 1, Lagos, Nigeria'}
                    </Text>
                  </View>

                  <View style={styles.clauseBox}>
                    <Text style={styles.clauseTitle}>2. Parties to the Agreement</Text>
                    <Text style={styles.clauseText}>
                      Landlord: {leaseSummary?.landlordName || 'Registered Property Owner'}{'\n'}
                      Tenant: Verified Renta Tenant Account
                    </Text>
                  </View>

                  <View style={styles.clauseBox}>
                    <Text style={styles.clauseTitle}>3. Financial Consideration</Text>
                    <Text style={styles.clauseText}>
                      Annual Rent: {leaseSummary?.rentAmount || '₦3,500,000'}{'\n'}
                      Billing Cycle: {leaseSummary?.paymentFrequency || 'Annual'}{'\n'}
                      Tenancy Status: {leaseSummary?.paymentStatus || 'Paid & Active'}
                    </Text>
                  </View>

                  <View style={styles.signatureRow}>
                    <View style={styles.signBox}>
                      <Text style={styles.signLabel}>Landlord Signature</Text>
                      <Text style={styles.signValue}>[VERIFIED CRYPTO SIGNED]</Text>
                    </View>
                    <View style={styles.signBox}>
                      <Text style={styles.signLabel}>Tenant Signature</Text>
                      <Text style={styles.signValue}>[VERIFIED CRYPTO SIGNED]</Text>
                    </View>
                  </View>
                </View>
              )}

              {selectedDoc?.category === 'receipt' && (
                <View style={styles.paperDoc}>
                  <Text style={styles.docHeading}>OFFICIAL RENT RECEIPT</Text>
                  <Text style={styles.docDate}>Date of Issue: {todayStr}</Text>

                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptKey}>Transaction Ref:</Text>
                    <Text style={styles.receiptVal}>RNTA-TXN-8829401</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptKey}>Property Address:</Text>
                    <Text style={styles.receiptVal}>{leaseSummary?.propertyAddress || 'Lekki Phase 1, Lagos'}</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptKey}>Payment Purpose:</Text>
                    <Text style={styles.receiptVal}>Annual Rent Advance</Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptKey}>Amount Received:</Text>
                    <Text style={[styles.receiptVal, { color: Palette.primary.darkGreen, fontFamily: 'P700' }]}>
                      {leaseSummary?.rentAmount || '₦3,500,000'}
                    </Text>
                  </View>
                  <View style={styles.receiptRow}>
                    <Text style={styles.receiptKey}>Status:</Text>
                    <Text style={[styles.receiptVal, { color: Palette.semantic.successGreen }]}>PAID & SETTLED</Text>
                  </View>
                </View>
              )}

              {selectedDoc?.category === 'checklist' && (
                <View style={styles.paperDoc}>
                  <Text style={styles.docHeading}>MOVE-IN INSPECTION SIGN-OFF</Text>
                  <Text style={styles.docDate}>Inspection Date: {todayStr}</Text>

                  <View style={styles.checkItem}>
                    <Ionicons name="checkbox" size={18} color={Palette.primary.darkGreen} />
                    <Text style={styles.checkText}>Electrical fixtures and circuit breakers tested</Text>
                  </View>
                  <View style={styles.checkItem}>
                    <Ionicons name="checkbox" size={18} color={Palette.primary.darkGreen} />
                    <Text style={styles.checkText}>Water pressure and plumbing fittings checked</Text>
                  </View>
                  <View style={styles.checkItem}>
                    <Ionicons name="checkbox" size={18} color={Palette.primary.darkGreen} />
                    <Text style={styles.checkText}>Door locks, keys, and security passes verified</Text>
                  </View>
                  <View style={styles.checkItem}>
                    <Ionicons name="checkbox" size={18} color={Palette.primary.darkGreen} />
                    <Text style={styles.checkText}>Prepaid energy meter initial units recorded</Text>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Modal Actions */}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.downloadBtn}
                activeOpacity={0.85}
                onPress={handleDownload}
              >
                <Ionicons name="cloud-download-outline" size={18} color={Palette.neutrals.white} />
                <Text style={styles.downloadBtnText}>Export / Save PDF</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  actionIcon: {
    padding: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalHeaderInfo: {
    flex: 1,
  },
  modalTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  modalSubtitle: {
    ...Typography.caption,
    color: Palette.primary.darkGreen,
    fontFamily: 'P600',
    marginTop: 2,
  },
  modalCloseBtn: {
    padding: 6,
    borderRadius: 16,
    backgroundColor: Palette.neutrals.lightGrey,
  },
  modalScroll: {
    marginVertical: SpacingScale.sm,
  },
  paperDoc: {
    backgroundColor: '#FAFAF9',
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: 12,
  },
  docWatermark: {
    alignSelf: 'center',
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
  },
  watermarkText: {
    fontFamily: 'P700',
    fontSize: 9,
    color: Palette.primary.darkGreen,
    letterSpacing: 1,
  },
  docHeading: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    textAlign: 'center',
    color: Palette.neutrals.ink,
  },
  docDate: {
    ...Typography.caption,
    textAlign: 'center',
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginBottom: 6,
  },
  clauseBox: {
    gap: 2,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.border,
  },
  clauseTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  clauseText: {
    ...Typography.caption,
    color: Palette.neutrals.charcoal,
    lineHeight: 16,
    fontSize: 11,
  },
  signatureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
  },
  signBox: {
    flex: 1,
    gap: 2,
  },
  signLabel: {
    ...Typography.caption,
    fontSize: 10,
    color: Palette.neutrals.ash,
  },
  signValue: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 9,
    color: Palette.primary.darkGreen,
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.border,
  },
  receiptKey: {
    ...Typography.caption,
    color: Palette.neutrals.ash,
  },
  receiptVal: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  checkText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  modalActions: {
    paddingTop: SpacingScale.xs,
  },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.primary.darkGreen,
    paddingVertical: 14,
    borderRadius: 14,
  },
  downloadBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
