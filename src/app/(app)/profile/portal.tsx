import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface LegalDocDef {
  id: string;
  title: string;
  type: string;
  icon: string;
  description: string;
}

const LEGAL_DOCUMENTS: LegalDocDef[] = [
  {
    id: '1',
    title: 'Standard Tenancy Agreement',
    type: 'Official Contract',
    icon: 'document-text-outline',
    description: 'Residential lease agreement with enforceable covenants, caution terms, and digital execution.',
  },
  {
    id: '2',
    title: 'Rent Payment Receipt',
    type: 'Financial Proof',
    icon: 'receipt-outline',
    description: 'Itemized rent receipt with caution deposit, service charges, and property identifier.',
  },
  {
    id: '3',
    title: '7-Day Notice to Quit',
    type: 'Statutory Notice',
    icon: 'warning-outline',
    description: 'Formal statutory notice served to tenant to quit and deliver up possession of premises.',
  },
  {
    id: '4',
    title: "30-Day Notice of Owner's Intention to Recover Possession",
    type: 'Statutory Notice',
    icon: 'business-outline',
    description: "Official legal notice of owner's intention to apply to court to recover possession.",
  },
  {
    id: '5',
    title: 'Property Condition & Inventory Form',
    type: 'Inspection Checklist',
    icon: 'clipboard-outline',
    description: 'Detailed move-in / move-out inventory documenting physical state of fixtures and utilities.',
  },
  {
    id: '6',
    title: 'Tenant Guarantor Form',
    type: 'Legal Guarantee',
    icon: 'shield-checkmark-outline',
    description: 'Guarantor undertaking form guaranteeing payment of rent and adherence to lease covenants.',
  },
  {
    id: '7',
    title: 'Demand Notice for Outstanding Rent',
    type: 'Payment Demand',
    icon: 'cash-outline',
    description: 'Formal written demand notice for default arrears with statutory payment deadline.',
  },
  {
    id: '8',
    title: 'Final Notice to Vacate Premises',
    type: 'Vacate Notice',
    icon: 'exit-outline',
    description: 'Final demand requiring tenant to deliver up keys and peaceful vacant possession.',
  },
];

export default function GenerateLegalDocumentScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ isExternal?: string }>();
  const isExternal = params.isExternal === 'true';
  const { toast, modal } = useToast();

  const [selectedDoc, setSelectedDoc] = useState<LegalDocDef | null>(null);
  const [formModalVisible, setFormModalVisible] = useState(false);

  // Form Fields per Client Requirement
  const [stateName, setStateName] = useState('Lagos');
  const [lga, setLga] = useState('Ikeja');
  const [city, setCity] = useState('GRA Ikeja');

  // Recipient info
  const [recipientName, setRecipientName] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');

  // Preparer info
  const [preparerName, setPreparerName] = useState('');
  const [preparerAddress, setPreparerAddress] = useState('');
  const [preparerPhone, setPreparerPhone] = useState('');

  // Date and notes
  const [effectiveDate, setEffectiveDate] = useState(() =>
    new Date().toISOString().split('T')[0]
  );
  const [notes, setNotes] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleOpenDocForm = (doc: LegalDocDef) => {
    setSelectedDoc(doc);
    setFormModalVisible(true);
  };

  const handleGenerate = () => {
    if (!recipientName.trim()) {
      toast.error("Please enter the recipient / tenant's full name");
      return;
    }
    if (!preparerName.trim()) {
      toast.error("Please enter the preparer / landlord's full name");
      return;
    }

    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setFormModalVisible(false);
      modal.success({
        title: 'Document Generated',
        message: `${selectedDoc?.title} has been compiled and saved. You can now download or share this document.`,
      });
      // Reset form
      setRecipientName('');
      setRecipientAddress('');
      setRecipientPhone('');
    }, 900);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Generate Legal Document</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.infoBanner}>
          <Ionicons
            name="document-attach-outline"
            size={22}
            color={Palette.primary.darkGreen}
          />
          <Text style={styles.infoBannerText}>
            Select a legal document template below to fill in jurisdiction, party
            information, and generate an enforceable digital copy.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Document Templates</Text>

        <View style={styles.docList}>
          {LEGAL_DOCUMENTS.map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={styles.docCard}
              activeOpacity={0.8}
              onPress={() => handleOpenDocForm(doc)}
            >
              <View style={styles.docIconBox}>
                <Ionicons
                  name={doc.icon as any}
                  size={24}
                  color={Palette.primary.darkGreen}
                />
              </View>

              <View style={styles.docMeta}>
                <Text style={styles.docTitle}>{doc.title}</Text>
                <Text style={styles.docType}>{doc.type}</Text>
                <Text style={styles.docDesc} numberOfLines={2}>
                  {doc.description}
                </Text>
              </View>

              <View style={styles.generateBadge}>
                <Ionicons
                  name="create-outline"
                  size={16}
                  color={Palette.primary.darkGreen}
                />
                <Text style={styles.generateBadgeText}>Create</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Interactive Form Modal for Document Generation */}
      <Modal
        visible={formModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFormModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  {selectedDoc?.title}
                </Text>
                <Text style={styles.modalSubtitle}>Fill document parameters</Text>
              </View>
              <TouchableOpacity
                onPress={() => setFormModalVisible(false)}
                style={styles.modalCloseBtn}
              >
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.formScroll}
              keyboardShouldPersistTaps="handled"
            >
              {/* Jurisdiction Row */}
              <Text style={styles.formSectionHeader}>Location & Jurisdiction</Text>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <AppInput
                    label="State"
                    value={stateName}
                    onChangeText={setStateName}
                    placeholder="e.g. Lagos"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <AppInput
                    label="LGA"
                    value={lga}
                    onChangeText={setLga}
                    placeholder="e.g. Ikeja"
                  />
                </View>
              </View>

              <AppInput
                label="City / Town"
                value={city}
                onChangeText={setCity}
                placeholder="e.g. Ikeja GRA"
              />

              {/* Recipient / Served Person */}
              <Text style={styles.formSectionHeader}>
                Recipient / Person Served
              </Text>
              <AppInput
                label="Full Name of Recipient"
                value={recipientName}
                onChangeText={setRecipientName}
                placeholder="e.g. John Doe (Tenant)"
              />
              <AppInput
                label="Address of Recipient"
                value={recipientAddress}
                onChangeText={setRecipientAddress}
                placeholder="e.g. Flat 4B, 15 Adebayo St, Ikeja"
              />
              <AppInput
                label="Phone Number"
                value={recipientPhone}
                onChangeText={setRecipientPhone}
                placeholder="e.g. +234 803 123 4567"
                keyboardType="phone-pad"
              />

              {/* Preparer / Landlord / Agent */}
              <Text style={styles.formSectionHeader}>
                Preparer (Landlord / Agent)
              </Text>
              <AppInput
                label="Preparer Full Name / Company"
                value={preparerName}
                onChangeText={setPreparerName}
                placeholder="e.g. Landmark Properties Ltd"
              />
              <AppInput
                label="Preparer Address"
                value={preparerAddress}
                onChangeText={setPreparerAddress}
                placeholder="e.g. 25 Awolowo Way, Ikeja"
              />
              <AppInput
                label="Preparer Phone Number"
                value={preparerPhone}
                onChangeText={setPreparerPhone}
                placeholder="e.g. +234 812 987 6543"
                keyboardType="phone-pad"
              />

              {/* Date & Additional Notes */}
              <Text style={styles.formSectionHeader}>Execution Details</Text>
              <AppInput
                label="Effective Date"
                value={effectiveDate}
                onChangeText={setEffectiveDate}
                placeholder="YYYY-MM-DD"
              />
              <AppInput
                label="Special Terms / Notes (Optional)"
                value={notes}
                onChangeText={setNotes}
                placeholder="Any specific covenants or inventory remarks"
                multiline
                numberOfLines={3}
              />

              <View style={styles.modalActions}>
                <AppButton
                  title="Generate & Download Document"
                  onPress={handleGenerate}
                  loading={isGenerating}
                />
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 18,
  },
  scrollContent: {
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
    paddingBottom: 40,
  },
  infoBanner: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 14,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  infoBannerText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.primary.darkGreen,
    flex: 1,
    fontSize: 12,
    lineHeight: 16,
  },
  sectionTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  docList: {
    gap: SpacingScale.md,
  },
  docCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  docIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docMeta: {
    flex: 1,
  },
  docTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 14,
  },
  docType: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
    fontSize: 11,
    marginTop: 2,
  },
  docDesc: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginTop: 2,
    lineHeight: 14,
  },
  generateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  generateBadgeText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 11,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    padding: SpacingScale.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: SpacingScale.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    marginBottom: SpacingScale.sm,
  },
  modalTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 16,
  },
  modalSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  modalCloseBtn: {
    padding: 6,
  },
  formScroll: {
    paddingBottom: 30,
    gap: 10,
  },
  formSectionHeader: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 10,
    marginBottom: 2,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  modalActions: {
    marginTop: SpacingScale.lg,
  },
});
