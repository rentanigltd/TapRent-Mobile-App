import { LEGAL_DOCUMENTS } from '@/components/portal/legalDocuments';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { DatePickerField, parseIsoDateToLocal } from '@/components/ui/date-picker-field';
import { LocationPicker } from '@/components/ui/location-picker';
import { Palette } from '@/constants/theme';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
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

const C = {
  paper: '#FFFFFF',
  canvas: '#FAFBF9',
  ink: '#17241E',
  muted: '#6C7770',
  subtle: '#929B95',
  line: '#E9EDE9',
  green: Palette.primary.darkGreen,
  tint: '#F2F6F2',
};

const NOTICE_DURATIONS = ['7 Days', '30 Days', '6 Months'] as const;
type NoticeDuration = (typeof NOTICE_DURATIONS)[number];

type Document = (typeof LEGAL_DOCUMENTS)[number];
type Modal = ReturnType<typeof useToast>['modal'];

/** Quiet section boundaries rather than boxed cards or oversized headings. */
function FormSection({
  number,
  title,
  description,
  children,
}: {
  number: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionNumber}>{number}</Text>
        <View style={styles.sectionHeadingText}>
          <Text style={styles.sectionTitle}>{title}</Text>
          {description ? <Text style={styles.sectionDescription}>{description}</Text> : null}
        </View>
      </View>
      <View style={styles.fields}>{children}</View>
    </View>
  );
}

function HalfRow({ children }: { children: ReactNode }) {
  return <View style={styles.twoColumns}>{children}</View>;
}

function Half({ children }: { children: ReactNode }) {
  return <View style={styles.half}>{children}</View>;
}

export default function LegalDocumentTemplatePage() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { modal } = useToast();

  // The receipt already has its own functional screen. Leave that flow intact.
  if (id === '2') {
    return <Redirect href="/(app)/profile/legal-doc/rent-receipt" />;
  }

  const selectedDoc = LEGAL_DOCUMENTS.find((doc) => doc.id === id);
  return (
    <TemplateFormBody
      selectedDoc={selectedDoc}
      modal={modal}
      onBack={() => router.back()}
    />
  );
}

function TemplateFormBody({
  selectedDoc,
  modal,
  onBack,
}: {
  selectedDoc?: Document;
  modal: Modal;
  onBack: () => void;
}) {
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

  const [city, setCity] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [preparerName, setPreparerName] = useState('');
  const [preparerAddress, setPreparerAddress] = useState('');
  const [preparerPhone, setPreparerPhone] = useState('');
  // Local calendar date, not a UTC ISO date (which can be off by one day).
  const [effectiveDate, setEffectiveDate] = useState(() => {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
  const [notes, setNotes] = useState('');

  const [rentAmount, setRentAmount] = useState('');
  const [cautionDeposit, setCautionDeposit] = useState('');
  const [leaseStart, setLeaseStart] = useState('');
  const [leaseEnd, setLeaseEnd] = useState('');
  const [landlordSignature, setLandlordSignature] = useState('');
  const [tenantSignature, setTenantSignature] = useState('');
  const [noticeDuration, setNoticeDuration] = useState<NoticeDuration>('30 Days');
  const [quitReason, setQuitReason] = useState('');
  const [guarantorName, setGuarantorName] = useState('');
  const [guarantorPhone, setGuarantorPhone] = useState('');
  const [guarantorEmployer, setGuarantorEmployer] = useState('');
  const [guarantorRelationship, setGuarantorRelationship] = useState('');
  const [overdueAmount, setOverdueAmount] = useState('');
  const [lateFee, setLateFee] = useState('');
  const [overdueDays, setOverdueDays] = useState('');
  const [billType, setBillType] = useState('Annual Rent / Service Charge');
  const [vacateDate, setVacateDate] = useState('');
  const [vacateReason, setVacateReason] = useState('');
  const [keyReturnMethod, setKeyReturnMethod] = useState('');
  const [forwardingAddress, setForwardingAddress] = useState('');

  const handleGenerate = () => {
    if (!recipientName.trim()) {
      modal.error({
        title: 'Recipient required',
        message: 'Enter the recipient’s full name to continue.',
      });
      return;
    }
    if (!preparerName.trim()) {
      modal.error({
        title: 'Preparer required',
        message: 'Enter the landlord or agent’s full name to continue.',
      });
      return;
    }
    // Existing backend limitation retained: do not suggest a PDF was created.
    modal.info({
      title: 'Document generation unavailable',
      message: `${selectedDoc?.title || 'This document'} cannot be downloaded yet. PDF generation and Document Vault syncing require the legal-document backend integration.`,
    });
  };

  const dynamicSection = () => {
    switch (selectedDoc?.id) {
      case '1':
        return (
          <FormSection number="04" title="Agreement terms" description="Rent, lease period and signatures">
            <HalfRow>
              <Half><AppInput label="Annual rent" value={rentAmount} onChangeText={setRentAmount} placeholder="₦2,500,000" /></Half>
              <Half><AppInput label="Caution deposit" value={cautionDeposit} onChangeText={setCautionDeposit} placeholder="₦250,000" /></Half>
            </HalfRow>
            <HalfRow>
              <Half><DatePickerField label="Lease start" value={leaseStart} onChange={setLeaseStart} placeholder="Select date" /></Half>
              <Half><DatePickerField label="Lease end" value={leaseEnd} onChange={setLeaseEnd} minimumDate={parseIsoDateToLocal(leaseStart)} placeholder="Select date" /></Half>
            </HalfRow>
            <AppInput label="Landlord signature status" value={landlordSignature} onChangeText={setLandlordSignature} placeholder="e.g. Pending signature" />
            <AppInput label="Tenant signature status" value={tenantSignature} onChangeText={setTenantSignature} placeholder="e.g. Pending signature" />
          </FormSection>
        );
      case '3':
      case '4':
        return (
          <FormSection number="04" title="Notice details" description="Confirm the applicable notice period before serving">
            <Text style={styles.fieldCaption}>Notice period</Text>
            <View style={styles.segmentWrap}>
              {NOTICE_DURATIONS.map((duration) => {
                const selected = noticeDuration === duration;
                return (
                  <TouchableOpacity
                    key={duration}
                    style={[styles.segment, selected && styles.segmentSelected]}
                    onPress={() => setNoticeDuration(duration)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>{duration}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <AppInput label="Reason for notice" value={quitReason} onChangeText={setQuitReason} placeholder="State the reason, if applicable" />
            <Text style={styles.helperText}>Notice requirements depend on the tenancy and applicable law. These options do not determine legal validity.</Text>
          </FormSection>
        );
      case '6':
        return (
          <FormSection number="04" title="Guarantor details" description="Person providing the undertaking">
            <AppInput label="Full name" value={guarantorName} onChangeText={setGuarantorName} placeholder="Guarantor’s full name" />
            <AppInput label="Phone number" value={guarantorPhone} onChangeText={setGuarantorPhone} keyboardType="phone-pad" placeholder="+234" />
            <AppInput label="Employer or business" value={guarantorEmployer} onChangeText={setGuarantorEmployer} placeholder="Company or occupation" />
            <AppInput label="Relationship to tenant" value={guarantorRelationship} onChangeText={setGuarantorRelationship} placeholder="e.g. Employer" />
          </FormSection>
        );
      case '7':
        return (
          <FormSection number="04" title="Payment details" description="Outstanding balance and charges">
            <AppInput label="Bill description" value={billType} onChangeText={setBillType} placeholder="Annual rent / service charge" />
            <HalfRow>
              <Half><AppInput label="Overdue amount" value={overdueAmount} onChangeText={setOverdueAmount} placeholder="₦0" /></Half>
              <Half><AppInput label="Late fee" value={lateFee} onChangeText={setLateFee} placeholder="₦0" /></Half>
            </HalfRow>
            <AppInput label="Overdue period" value={overdueDays} onChangeText={setOverdueDays} placeholder="e.g. 14 days" />
          </FormSection>
        );
      case '8':
        return (
          <FormSection number="04" title="Move-out details" description="Handover arrangements">
            <DatePickerField label="Intended move-out date" value={vacateDate} onChange={setVacateDate} placeholder="Select date" />
            <AppInput label="Reason for leaving" value={vacateReason} onChangeText={setVacateReason} placeholder="Optional reason" />
            <AppInput label="Key return method" value={keyReturnMethod} onChangeText={setKeyReturnMethod} placeholder="e.g. In-person handover" />
            <AppInput label="Forwarding address" value={forwardingAddress} onChangeText={setForwardingAddress} placeholder="New contact address" />
          </FormSection>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={onBack} accessibilityRole="button" accessibilityLabel="Go back" activeOpacity={0.75}>
          <Ionicons name="arrow-back" size={21} color={C.ink} />
        </TouchableOpacity>
        <Text style={styles.topBarTitle}>Legal documents</Text>
        <View style={styles.backButton} />
      </View>

      {!selectedDoc ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={35} color={C.subtle} />
          <Text style={styles.emptyTitle}>Document not found</Text>
          <Text style={styles.emptyDescription}>This template may have been moved or is no longer available.</Text>
          <AppButton title="Back to documents" onPress={onBack} />
        </View>
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            <View style={styles.intro}>
              <View style={styles.eyebrowRow}>
                <View style={styles.eyebrowDot} />
                <Text style={styles.eyebrow}>{selectedDoc.type}</Text>
              </View>
              <Text style={styles.pageTitle}>{selectedDoc.title}</Text>
              <Text style={styles.pageDescription}>{selectedDoc.description}</Text>
            </View>

            <FormSection number="01" title="Property location" description="Where the document applies">
              <HalfRow>
                <Half>
                  <LocationPicker label="State" value={stateName} placeholder="Select state" options={statesList} isLoading={isLoadingStates} onSelect={handleStateSelect} />
                </Half>
                <Half>
                  <LocationPicker label="Local government" value={lga} placeholder="Select LGA" options={lgasList} isLoading={isLoadingLgas} onSelect={setLga} />
                </Half>
              </HalfRow>
              <AppInput label="City or town" value={city} onChangeText={setCity} placeholder="e.g. Ikeja" />
            </FormSection>

            <FormSection number="02" title="Recipient" description="Person receiving the document">
              <AppInput label="Full name" value={recipientName} onChangeText={setRecipientName} placeholder="Recipient’s full name" />
              <AppInput label="Address" value={recipientAddress} onChangeText={setRecipientAddress} placeholder="Street, building and unit" />
              <AppInput label="Phone number" value={recipientPhone} onChangeText={setRecipientPhone} keyboardType="phone-pad" placeholder="+234" />
            </FormSection>

            <FormSection number="03" title="Prepared by" description="Landlord, property manager or authorised agent">
              <AppInput label="Name or company" value={preparerName} onChangeText={setPreparerName} placeholder="Full name or registered company" />
              <AppInput label="Address" value={preparerAddress} onChangeText={setPreparerAddress} placeholder="Business or contact address" />
              <AppInput label="Phone number" value={preparerPhone} onChangeText={setPreparerPhone} keyboardType="phone-pad" placeholder="+234" />
            </FormSection>

            {dynamicSection()}

            <FormSection number={['1', '3', '4', '6', '7', '8'].includes(selectedDoc.id) ? '05' : '04'} title="Final details" description="Date and any additional information">
              <DatePickerField label="Effective date" value={effectiveDate} onChange={setEffectiveDate} placeholder="Select date" />
              <AppInput label="Additional notes (optional)" value={notes} onChangeText={setNotes} placeholder="Add any relevant details" multiline numberOfLines={3} />
            </FormSection>
          </ScrollView>

          <View style={styles.footer}>
            <Text style={styles.footerHint}>Review all details before generating.</Text>
            <TouchableOpacity style={styles.primaryAction} onPress={handleGenerate} activeOpacity={0.84} accessibilityRole="button" accessibilityLabel="Generate document">
              <Text style={styles.primaryActionText}>Generate document</Text>
              <Ionicons name="arrow-forward" size={19} color={C.paper} />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: C.paper },
  topBar: {
    height: 58, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', backgroundColor: C.paper,
    borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line,
  },
  backButton: { width: 40, height: 40, justifyContent: 'center', alignItems: 'flex-start' },
  topBarTitle: { fontFamily: 'P600', fontSize: 15, color: C.ink },
  scrollContent: { paddingHorizontal: 22, paddingBottom: 42 },
  intro: { paddingTop: 29, paddingBottom: 30 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  eyebrowDot: { height: 6, width: 6, borderRadius: 3, backgroundColor: C.green, marginRight: 9 },
  eyebrow: { fontFamily: 'P600', fontSize: 11, color: C.green, letterSpacing: 1.1, textTransform: 'uppercase' },
  pageTitle: { fontFamily: 'P700', fontSize: 28, lineHeight: 35, letterSpacing: -0.65, color: C.ink },
  pageDescription: { fontFamily: 'P400', fontSize: 13, lineHeight: 21, color: C.muted, marginTop: 9 },
  section: { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 23, paddingBottom: 25 },
  sectionHeading: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 18 },
  sectionNumber: { fontFamily: 'P600', fontSize: 12, color: C.subtle, width: 32, paddingTop: 3 },
  sectionHeadingText: { flex: 1 },
  sectionTitle: { fontFamily: 'P600', fontSize: 17, color: C.ink, letterSpacing: -0.2, lineHeight: 23 },
  sectionDescription: { fontFamily: 'P400', fontSize: 12, color: C.muted, lineHeight: 18, marginTop: 3 },
  fields: { gap: 12 },
  twoColumns: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  half: { flex: 1, minWidth: 0 },
  fieldCaption: { fontFamily: 'P500', fontSize: 12, color: C.ink, marginBottom: 2 },
  segmentWrap: { flexDirection: 'row', gap: 8 },
  segment: {
    flex: 1, paddingHorizontal: 6, paddingVertical: 12, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: C.line, backgroundColor: C.paper, borderRadius: 9,
  },
  segmentSelected: { borderColor: C.green, backgroundColor: C.tint },
  segmentText: { fontFamily: 'P500', fontSize: 12, color: C.muted },
  segmentTextSelected: { fontFamily: 'P600', color: C.green },
  helperText: { fontFamily: 'P400', fontSize: 11, lineHeight: 17, color: C.muted },
  footer: {
    paddingHorizontal: 22, paddingTop: 13, paddingBottom: 12, backgroundColor: C.paper,
    borderTopColor: C.line, borderTopWidth: 1,
  },
  footerHint: { fontFamily: 'P400', fontSize: 11, color: C.muted, textAlign: 'center', marginBottom: 10 },
  primaryAction: {
    minHeight: 52, borderRadius: 12, backgroundColor: C.green, paddingHorizontal: 20,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10,
  },
  primaryActionText: { fontFamily: 'P600', fontSize: 14, color: C.paper },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, gap: 13 },
  emptyTitle: { fontFamily: 'P600', fontSize: 19, color: C.ink },
  emptyDescription: { fontFamily: 'P400', fontSize: 13, color: C.muted, textAlign: 'center', lineHeight: 20, marginBottom: 8 },
});
