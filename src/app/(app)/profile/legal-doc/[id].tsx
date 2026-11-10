import {
  FinalDetailsSection,
  PreparerDetailsSection,
  PropertyLocationSection,
  RecipientDetailsSection,
} from '@/components/portal/legal-doc/LegalDocCommonSections';
import {
  LegalDocFooter,
  LegalDocNotFound,
  LegalDocTopBar
} from '@/components/portal/legal-doc/LegalDocLayout';
import {
  AgreementTermsSection,
  GuarantorDetailsSection,
  MoveOutDetailsSection,
  NoticeDetailsSection,
  NoticeDuration,
  PaymentDemandDetailsSection,
} from '@/components/portal/legal-doc/TemplateSpecificSections';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { LEGAL_DOCUMENTS } from '@/components/portal/legalDocuments';
import { formatLocalIsoDate } from '@/components/ui/date-picker-field';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import { useToast } from '@omnitoast/native';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type DocumentDef = (typeof LEGAL_DOCUMENTS)[number];
type Modal = ReturnType<typeof useToast>['modal'];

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
  selectedDoc?: DocumentDef;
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
  const [effectiveDate, setEffectiveDate] = useState(() =>
    formatLocalIsoDate(new Date())
  );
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

  const renderDynamicSection = () => {
    switch (selectedDoc?.id) {
      case '1':
        return (
          <AgreementTermsSection
            rentAmount={rentAmount}
            onChangeRentAmount={setRentAmount}
            cautionDeposit={cautionDeposit}
            onChangeCautionDeposit={setCautionDeposit}
            leaseStart={leaseStart}
            onChangeLeaseStart={setLeaseStart}
            leaseEnd={leaseEnd}
            onChangeLeaseEnd={setLeaseEnd}
            landlordSignature={landlordSignature}
            onChangeLandlordSignature={setLandlordSignature}
            tenantSignature={tenantSignature}
            onChangeTenantSignature={setTenantSignature}
          />
        );
      case '3':
      case '4':
        return (
          <NoticeDetailsSection
            noticeDuration={noticeDuration}
            onSelectNoticeDuration={setNoticeDuration}
            quitReason={quitReason}
            onChangeQuitReason={setQuitReason}
          />
        );
      case '6':
        return (
          <GuarantorDetailsSection
            guarantorName={guarantorName}
            onChangeGuarantorName={setGuarantorName}
            guarantorPhone={guarantorPhone}
            onChangeGuarantorPhone={setGuarantorPhone}
            guarantorEmployer={guarantorEmployer}
            onChangeGuarantorEmployer={setGuarantorEmployer}
            guarantorRelationship={guarantorRelationship}
            onChangeGuarantorRelationship={setGuarantorRelationship}
          />
        );
      case '7':
        return (
          <PaymentDemandDetailsSection
            billType={billType}
            onChangeBillType={setBillType}
            overdueAmount={overdueAmount}
            onChangeOverdueAmount={setOverdueAmount}
            lateFee={lateFee}
            onChangeLateFee={setLateFee}
            overdueDays={overdueDays}
            onChangeOverdueDays={setOverdueDays}
          />
        );
      case '8':
        return (
          <MoveOutDetailsSection
            vacateDate={vacateDate}
            onChangeVacateDate={setVacateDate}
            vacateReason={vacateReason}
            onChangeVacateReason={setVacateReason}
            keyReturnMethod={keyReturnMethod}
            onChangeKeyReturnMethod={setKeyReturnMethod}
            forwardingAddress={forwardingAddress}
            onChangeForwardingAddress={setForwardingAddress}
          />
        );
      default:
        return null;
    }
  };

  const hasExtraSection = Boolean(
    selectedDoc && ['1', '3', '4', '6', '7', '8'].includes(selectedDoc.id)
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <LegalDocTopBar title="Legal documents" onBack={onBack} />

      {!selectedDoc ? (
        <LegalDocNotFound onBack={onBack} />
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            {/* <LegalDocIntro
              eyebrow={selectedDoc.type}
              title={selectedDoc.title}
              description={selectedDoc.description}
            /> */}

            <PropertyLocationSection
              stateName={stateName}
              lga={lga}
              statesList={statesList}
              lgasList={lgasList}
              isLoadingStates={isLoadingStates}
              isLoadingLgas={isLoadingLgas}
              onSelectState={handleStateSelect}
              onSelectLga={setLga}
              city={city}
              onChangeCity={setCity}
            />

            <RecipientDetailsSection
              recipientName={recipientName}
              onChangeRecipientName={setRecipientName}
              recipientAddress={recipientAddress}
              onChangeRecipientAddress={setRecipientAddress}
              recipientPhone={recipientPhone}
              onChangeRecipientPhone={setRecipientPhone}
            />

            <PreparerDetailsSection
              preparerName={preparerName}
              onChangePreparerName={setPreparerName}
              preparerAddress={preparerAddress}
              onChangePreparerAddress={setPreparerAddress}
              preparerPhone={preparerPhone}
              onChangePreparerPhone={setPreparerPhone}
            />

            {renderDynamicSection()}

            <FinalDetailsSection
              sectionNumber={hasExtraSection ? '05' : '04'}
              effectiveDate={effectiveDate}
              onChangeEffectiveDate={setEffectiveDate}
              notes={notes}
              onChangeNotes={setNotes}
            />
          </ScrollView>

          <LegalDocFooter
            actionLabel="Generate document"
            onPress={handleGenerate}
          />
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: C.paper },
  scrollContent: { paddingHorizontal: 22, paddingBottom: 42 },
});
