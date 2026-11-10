import { RentReceiptModal } from '@/components/portal/RentReceiptModal';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { LocationPicker } from '@/components/ui/location-picker';
import { selectAccountType } from '@/features/auth/authSelectors';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { isEligibleForRentReceiptRole } from '@/utils/rentReceiptForm';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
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
  const accountType = useSelector(selectAccountType);
  const isEligibleForRentReceipt = isEligibleForRentReceiptRole(accountType);

  const [selectedDoc, setSelectedDoc] = useState<LegalDocDef | null>(null);
  const [formModalVisible, setFormModalVisible] = useState(false);
  const [rentReceiptModalVisible, setRentReceiptModalVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const { height: windowHeight } = useWindowDimensions();

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    if (!formModalVisible) {
      setKeyboardHeight(0);
    }
  }, [formModalVisible]);

  const maxSheetHeight =
    keyboardHeight > 0
      ? Math.max(
          windowHeight -
            keyboardHeight -
            (Platform.OS === 'android' ? 24 : 44),
          260
        )
      : windowHeight * 0.85;

  // Location Picker for Jurisdiction
  const {
    stateName,
    lga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
    setLga,
  } = useLocationPicker('Lagos');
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

  // Tailored Form Fields for Document Types
  // 1. Tenancy Agreement
  const [rentAmount, setRentAmount] = useState('₦2,500,000');
  const [cautionDeposit, setCautionDeposit] = useState('₦250,000');
  const [leaseStart, setLeaseStart] = useState('2026-11-01');
  const [leaseEnd, setLeaseEnd] = useState('2027-10-31');
  const [landlordSignature, setLandlordSignature] = useState('Digitally Verified');
  const [tenantSignature, setTenantSignature] = useState('Pending Countersign');

  // 2. Rent Payment Receipt
  const [amountPaid, setAmountPaid] = useState('₦2,500,000');
  const [paymentType, setPaymentType] = useState<'Full Payment' | 'Part Payment'>('Full Payment');
  const [paymentMethod, setPaymentMethod] = useState<'Bank Transfer' | 'Card' | 'Cheque' | 'Cash'>('Bank Transfer');
  const [receiptDate, setReceiptDate] = useState(() => new Date().toISOString().split('T')[0]);

  // 3. Notice to Quit
  const [noticeDuration, setNoticeDuration] = useState<'7 Days' | '30 Days' | '6 Months'>('30 Days');
  const [quitReason, setQuitReason] = useState('Expiry of term / Owner redevelopment');

  // 4. Guarantor Form
  const [guarantorName, setGuarantorName] = useState('');
  const [guarantorPhone, setGuarantorPhone] = useState('');
  const [guarantorEmployer, setGuarantorEmployer] = useState('');
  const [guarantorRelationship, setGuarantorRelationship] = useState('Employer / Family');

  // 5. Rental Bill Reminder & Late Fee
  const [overdueAmount, setOverdueAmount] = useState('₦1,800,000');
  const [lateFee, setLateFee] = useState('₦50,000');
  const [overdueDays, setOverdueDays] = useState('14 Days');
  const [billType, setBillType] = useState('Annual Rent / Service Charge');

  // 6. Notice of Intention to Vacate Premises
  const [vacateDate, setVacateDate] = useState('2026-11-30');
  const [vacateReason, setVacateReason] = useState('Relocation / Expiration of tenancy');
  const [keyReturnMethod, setKeyReturnMethod] = useState('Direct Handover to Landlord');
  const [forwardingAddress, setForwardingAddress] = useState('');

  const handleOpenDocForm = (doc: LegalDocDef) => {
    if (doc.id === '2') {
      if (!isEligibleForRentReceipt) {
        modal.error({
          title: 'Access Restricted',
          message: 'Rent payment receipts can only be issued by Landlord or Agent accounts.',
        });
        return;
      }
      setRentReceiptModalVisible(true);
      return;
    }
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

    setFormModalVisible(false);
    modal.info({
      title: 'Document Generation Pending',
      message: `${selectedDoc?.title || 'Document'} inputs verified. Automated server-side PDF compilation and Document Vault syncing is currently pending backend legal documents contract integration.`,
    });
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

      {/* Real Rent Payment Receipt Modal (T18) */}
      <RentReceiptModal
        visible={rentReceiptModalVisible}
        onClose={() => setRentReceiptModalVisible(false)}
      />

      {/* Interactive Form Modal for Remaining Document Templates */}
      <Modal
        visible={formModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          Keyboard.dismiss();
          setFormModalVisible(false);
        }}
      >
        <TouchableOpacity
          style={[
            styles.modalOverlay,
            Platform.OS === 'android' &&
              keyboardHeight > 0 && { paddingBottom: keyboardHeight },
          ]}
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
            setFormModalVisible(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.keyboardContainer}
          >
            <View
              style={[styles.modalCard, { maxHeight: maxSheetHeight }]}
              onStartShouldSetResponder={() => true}
            >
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle} numberOfLines={1}>
                    {selectedDoc?.title}
                  </Text>
                  <Text style={styles.modalSubtitle}>Fill document parameters</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    Keyboard.dismiss();
                    setFormModalVisible(false);
                  }}
                  style={styles.modalCloseBtn}
                >
                  <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
                </TouchableOpacity>
              </View>

              <ScrollView
                ref={scrollViewRef}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.formScroll}
                keyboardShouldPersistTaps="handled"
              >
              {/* Jurisdiction Row */}
              <Text style={styles.formSectionHeader}>Location & Jurisdiction</Text>
              <View style={styles.row}>
                <View style={{ flex: 1 }}>
                  <LocationPicker
                    label="State"
                    value={stateName}
                    placeholder="Select State"
                    options={statesList}
                    isLoading={isLoadingStates}
                    onSelect={handleStateSelect}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <LocationPicker
                    label="LGA"
                    value={lga}
                    placeholder="Select LGA"
                    options={lgasList}
                    isLoading={isLoadingLgas}
                    onSelect={setLga}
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

              {/* Dynamic Tailored Section per Document Type */}
              {selectedDoc?.id === '1' && (
                <View>
                  <Text style={styles.formSectionHeader}>Tenancy Agreement Parameters</Text>
                  <View style={styles.row}>
                    <View style={{ flex: 1 }}>
                      <AppInput
                        label="Annual Rent"
                        value={rentAmount}
                        onChangeText={setRentAmount}
                        placeholder="e.g. ₦2,500,000"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppInput
                        label="Caution Deposit"
                        value={cautionDeposit}
                        onChangeText={setCautionDeposit}
                        placeholder="e.g. ₦250,000"
                      />
                    </View>
                  </View>
                  <View style={styles.row}>
                    <View style={{ flex: 1 }}>
                      <AppInput
                        label="Lease Start Date"
                        value={leaseStart}
                        onChangeText={setLeaseStart}
                        placeholder="YYYY-MM-DD"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppInput
                        label="Lease End Date"
                        value={leaseEnd}
                        onChangeText={setLeaseEnd}
                        placeholder="YYYY-MM-DD"
                      />
                    </View>
                  </View>
                  <AppInput
                    label="Landlord Signature Execution"
                    value={landlordSignature}
                    onChangeText={setLandlordSignature}
                    placeholder="e.g. Digitally Verified"
                  />
                  <AppInput
                    label="Tenant Signature Status"
                    value={tenantSignature}
                    onChangeText={setTenantSignature}
                    placeholder="e.g. Pending Countersign"
                  />
                </View>
              )}

              {selectedDoc?.id === '2' && (
                <View>
                  <Text style={styles.formSectionHeader}>Rent Payment Receipt Details</Text>
                  <AppInput
                    label="Amount Paid"
                    value={amountPaid}
                    onChangeText={setAmountPaid}
                    placeholder="e.g. ₦2,500,000"
                  />
                  <Text style={styles.subFieldLabel}>Payment Coverage</Text>
                  <View style={styles.toggleRow}>
                    {(['Full Payment', 'Part Payment'] as const).map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.toggleChip,
                          paymentType === type && styles.toggleChipActive,
                        ]}
                        onPress={() => setPaymentType(type)}
                      >
                        <Text
                          style={[
                            styles.toggleChipText,
                            paymentType === type && styles.toggleChipTextActive,
                          ]}
                        >
                          {type}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <Text style={styles.subFieldLabel}>Payment Method</Text>
                  <View style={styles.toggleRow}>
                    {(['Bank Transfer', 'Card', 'Cheque', 'Cash'] as const).map((method) => (
                      <TouchableOpacity
                        key={method}
                        style={[
                          styles.toggleChip,
                          paymentMethod === method && styles.toggleChipActive,
                        ]}
                        onPress={() => setPaymentMethod(method)}
                      >
                        <Text
                          style={[
                            styles.toggleChipText,
                            paymentMethod === method && styles.toggleChipTextActive,
                          ]}
                        >
                          {method}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <AppInput
                    label="Payment / Receipt Date"
                    value={receiptDate}
                    onChangeText={setReceiptDate}
                    placeholder="YYYY-MM-DD"
                  />
                </View>
              )}

              {(selectedDoc?.id === '3' || selectedDoc?.id === '4') && (
                <View>
                  <Text style={styles.formSectionHeader}>Notice to Quit Statutory Terms</Text>
                  <Text style={styles.subFieldLabel}>Notice Duration</Text>
                  <View style={styles.toggleRow}>
                    {(['7 Days', '30 Days', '6 Months'] as const).map((dur) => (
                      <TouchableOpacity
                        key={dur}
                        style={[
                          styles.toggleChip,
                          noticeDuration === dur && styles.toggleChipActive,
                        ]}
                        onPress={() => setNoticeDuration(dur)}
                      >
                        <Text
                          style={[
                            styles.toggleChipText,
                            noticeDuration === dur && styles.toggleChipTextActive,
                          ]}
                        >
                          {dur}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <AppInput
                    label="Statutory Reason to Quit"
                    value={quitReason}
                    onChangeText={setQuitReason}
                    placeholder="e.g. Expiry of tenancy / Landlord personal use"
                  />
                </View>
              )}

              {selectedDoc?.id === '6' && (
                <View>
                  <Text style={styles.formSectionHeader}>Guarantor Information & Undertaking</Text>
                  <AppInput
                    label="Guarantor Full Name"
                    value={guarantorName}
                    onChangeText={setGuarantorName}
                    placeholder="e.g. Dr. Michael Alonge"
                  />
                  <AppInput
                    label="Guarantor Phone"
                    value={guarantorPhone}
                    onChangeText={setGuarantorPhone}
                    placeholder="e.g. +234 802 345 6789"
                    keyboardType="phone-pad"
                  />
                  <AppInput
                    label="Guarantor Employer / Business"
                    value={guarantorEmployer}
                    onChangeText={setGuarantorEmployer}
                    placeholder="e.g. Apex Health Ltd / Director"
                  />
                  <AppInput
                    label="Relationship to Tenant"
                    value={guarantorRelationship}
                    onChangeText={setGuarantorRelationship}
                    placeholder="e.g. Brother / Employer / Mentor"
                  />
                </View>
              )}

              {selectedDoc?.id === '7' && (
                <View>
                  <Text style={styles.formSectionHeader}>Rental Bill & Late Fee Reminder</Text>
                  <AppInput
                    label="Bill Type / Description"
                    value={billType}
                    onChangeText={setBillType}
                    placeholder="e.g. Annual Rent Arrears"
                  />
                  <View style={styles.row}>
                    <View style={{ flex: 1 }}>
                      <AppInput
                        label="Overdue Rent Amount"
                        value={overdueAmount}
                        onChangeText={setOverdueAmount}
                        placeholder="e.g. ₦1,800,000"
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <AppInput
                        label="Late Fee Surcharge"
                        value={lateFee}
                        onChangeText={setLateFee}
                        placeholder="e.g. ₦50,000"
                      />
                    </View>
                  </View>
                  <AppInput
                    label="Overdue Period"
                    value={overdueDays}
                    onChangeText={setOverdueDays}
                    placeholder="e.g. 14 Days overdue"
                  />
                </View>
              )}

              {selectedDoc?.id === '8' && (
                <View>
                  <Text style={styles.formSectionHeader}>Notice of Intention to Vacate Premises</Text>
                  <AppInput
                    label="Intended Vacate / Move-Out Date"
                    value={vacateDate}
                    onChangeText={setVacateDate}
                    placeholder="YYYY-MM-DD"
                  />
                  <AppInput
                    label="Reason for Vacating"
                    value={vacateReason}
                    onChangeText={setVacateReason}
                    placeholder="e.g. Relocation to new office / lease end"
                  />
                  <AppInput
                    label="Key Return / Handover Method"
                    value={keyReturnMethod}
                    onChangeText={setKeyReturnMethod}
                    placeholder="e.g. In-person key handover to landlord"
                  />
                  <AppInput
                    label="Tenant Forwarding Address"
                    value={forwardingAddress}
                    onChangeText={setForwardingAddress}
                    placeholder="e.g. 10 Marina Boulevard, Lagos"
                  />
                </View>
              )}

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
        </TouchableOpacity>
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
  keyboardContainer: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  modalCard: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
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
  subFieldLabel: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
    marginTop: 6,
    marginBottom: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  toggleChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  toggleChipActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  toggleChipText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  toggleChipTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
});
