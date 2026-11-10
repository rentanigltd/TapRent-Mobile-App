import { LEGAL_DOCUMENTS } from '@/components/portal/legalDocuments';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { LocationPicker } from '@/components/ui/location-picker';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function LegalDocumentTemplatePage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { toast, modal } = useToast();

  // Route Rent Payment Receipt directly to the dedicated live T18 page
  if (id === '2') {
    return <Redirect href="/(app)/profile/legal-doc/rent-receipt" />;
  }

  const selectedDoc = LEGAL_DOCUMENTS.find((d) => d.id === id);

  return <TemplateFormBody selectedDoc={selectedDoc} onBack={() => router.back()} toast={toast} modal={modal} />;
}

interface TemplateFormBodyProps {
  selectedDoc: (typeof LEGAL_DOCUMENTS)[number] | undefined;
  onBack: () => void;
  toast: ReturnType<typeof useToast>['toast'];
  modal: ReturnType<typeof useToast>['modal'];
}

function TemplateFormBody({ selectedDoc, onBack, toast, modal }: TemplateFormBodyProps) {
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

  // 1. Tenancy Agreement
  const [rentAmount, setRentAmount] = useState('₦2,500,000');
  const [cautionDeposit, setCautionDeposit] = useState('₦250,000');
  const [leaseStart, setLeaseStart] = useState('2026-11-01');
  const [leaseEnd, setLeaseEnd] = useState('2027-10-31');
  const [landlordSignature, setLandlordSignature] = useState('Digitally Verified');
  const [tenantSignature, setTenantSignature] = useState('Pending Countersign');

  // 3 & 4. Notice to Quit
  const [noticeDuration, setNoticeDuration] = useState<'7 Days' | '30 Days' | '6 Months'>('30 Days');
  const [quitReason, setQuitReason] = useState('Expiry of term / Owner redevelopment');

  // 6. Guarantor Form
  const [guarantorName, setGuarantorName] = useState('');
  const [guarantorPhone, setGuarantorPhone] = useState('');
  const [guarantorEmployer, setGuarantorEmployer] = useState('');
  const [guarantorRelationship, setGuarantorRelationship] = useState('Employer / Family');

  // 7. Rental Bill Reminder & Late Fee
  const [overdueAmount, setOverdueAmount] = useState('₦1,800,000');
  const [lateFee, setLateFee] = useState('₦50,000');
  const [overdueDays, setOverdueDays] = useState('14 Days');
  const [billType, setBillType] = useState('Annual Rent / Service Charge');

  // 8. Notice of Intention to Vacate Premises
  const [vacateDate, setVacateDate] = useState('2026-11-30');
  const [vacateReason, setVacateReason] = useState('Relocation / Expiration of tenancy');
  const [keyReturnMethod, setKeyReturnMethod] = useState('Direct Handover to Landlord');
  const [forwardingAddress, setForwardingAddress] = useState('');

  const handleGenerate = () => {
    if (!recipientName.trim()) {
      toast.error("Please enter the recipient / tenant's full name");
      return;
    }
    if (!preparerName.trim()) {
      toast.error("Please enter the preparer / landlord's full name");
      return;
    }

    modal.info({
      title: 'Document Generation Pending',
      message: `${selectedDoc?.title || 'Document'} inputs verified. Automated server-side PDF compilation and Document Vault syncing is currently pending backend legal documents contract integration.`,
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {selectedDoc?.title || 'Document Template'}
        </Text>
        <View style={{ width: 32 }} />
      </View>

      {!selectedDoc ? (
        <View style={styles.notFoundBox}>
          <Ionicons name="document-outline" size={44} color={Palette.neutrals.ash} />
          <Text style={styles.notFoundTitle}>Template Not Found</Text>
          <Text style={styles.notFoundText}>
            The requested legal document template could not be found.
          </Text>
          <AppButton title="Back to Legal Portal" onPress={onBack} />
        </View>
      ) : (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.contentArea}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.formScroll}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.docBanner}>
              <Text style={styles.docBannerType}>{selectedDoc.type}</Text>
              <Text style={styles.docBannerDesc}>{selectedDoc.description}</Text>
            </View>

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
            <Text style={styles.formSectionHeader}>Recipient / Person Served</Text>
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
            <Text style={styles.formSectionHeader}>Preparer (Landlord / Agent)</Text>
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
            {selectedDoc.id === '1' && (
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

            {(selectedDoc.id === '3' || selectedDoc.id === '4') && (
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

            {selectedDoc.id === '6' && (
              <View>
                <Text style={styles.formSectionHeader}>
                  Guarantor Information & Undertaking
                </Text>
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

            {selectedDoc.id === '7' && (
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

            {selectedDoc.id === '8' && (
              <View>
                <Text style={styles.formSectionHeader}>
                  Notice of Intention to Vacate Premises
                </Text>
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

            <View style={styles.actionsWrap}>
              <AppButton
                title="Generate & Download Document"
                onPress={handleGenerate}
              />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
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
    fontSize: 16,
    flex: 1,
    textAlign: 'center',
  },
  contentArea: {
    flex: 1,
    backgroundColor: Palette.neutrals.offWhite,
  },
  formScroll: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    paddingBottom: 48,
    gap: 10,
  },
  docBanner: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 12,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    gap: 4,
  },
  docBannerType: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    textTransform: 'uppercase',
  },
  docBannerDesc: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.primary.darkGreen,
    lineHeight: 17,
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
  actionsWrap: {
    marginTop: SpacingScale.md,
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
    backgroundColor: '#FFFFFF',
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
  notFoundBox: {
    flex: 1,
    backgroundColor: Palette.neutrals.offWhite,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SpacingScale.xl,
    gap: 12,
  },
  notFoundTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  notFoundText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
});

