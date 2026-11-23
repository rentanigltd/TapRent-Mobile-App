import { LegalDocFooter } from '@/components/portal/legal-doc/LegalDocLayout';
import { AllocationDeliverySection } from '@/components/portal/rent-receipt/AllocationDeliverySection';
import { PaymentDetailsSection } from '@/components/portal/rent-receipt/PaymentDetailsSection';
import { RentReceiptIntroHeader } from '@/components/portal/rent-receipt/RentReceiptIntroHeader';
import { RentReceiptPreviewModal } from '@/components/portal/rent-receipt/RentReceiptPreviewModal';
import {
  RentReceiptIneligibleView,
  RentReceiptSuccessView,
} from '@/components/portal/rent-receipt/RentReceiptStateViews';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { TenancyOrManualSection } from '@/components/portal/rent-receipt/TenancyOrManualSection';
import { useRentReceipt } from '@/hooks/useRentReceipt';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

interface RentReceiptFormViewProps {
  onDone: () => void;
}

export function RentReceiptFormView({ onDone }: RentReceiptFormViewProps) {
  const {
    accountType,
    isEligibleRole,
    isLandlord,
    values,
    fieldErrors,
    submitError,
    isSubmitting,
    issuedDocument,
    emailRequestedOnSuccess,
    activeTenancies,
    selectedTenancy,
    isLoadingTenancies,
    isTenanciesError,
    tenanciesErrorMessage,
    refetchTenancies,
    availableProperties,
    isLoadingProperties,
    knownRecipients,
    setField,
    setMode,
    selectTenancy,
    selectPropertyForManual,
    selectRecipientForManual,
    validateBeforePreview,
    handleSubmit,
    dismissSuccess,
    resetForAnother,
  } = useRentReceipt(true);

  const [showOptionalPartyFields, setShowOptionalPartyFields] = useState(false);
  const [previewVisible, setPreviewVisible] = useState(false);

  const handleOpenPreview = () => {
    if (isSubmitting) return;
    if (validateBeforePreview()) {
      setPreviewVisible(true);
    }
  };

  const handleConfirmIssue = async () => {
    if (isSubmitting) return;
    const succeeded = await handleSubmit();
    setPreviewVisible(false);
    if (!succeeded) {
      // Keep user on form with all entered values preserved and error banner visible
    }
  };

  const handleDone = () => {
    if (issuedDocument) {
      dismissSuccess();
    }
    onDone();
  };

  if (!isEligibleRole) {
    return <RentReceiptIneligibleView accountType={accountType} onBack={handleDone} />;
  }

  if (issuedDocument) {
    return (
      <RentReceiptSuccessView
        issuedDocument={issuedDocument}
        emailRequestedOnSuccess={emailRequestedOnSuccess}
        onDone={handleDone}
        onResetForAnother={resetForAnother}
      />
    );
  }

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <RentReceiptIntroHeader submitError={submitError} />

        <TenancyOrManualSection
          values={values}
          fieldErrors={fieldErrors}
          isLandlord={isLandlord}
          activeTenancies={activeTenancies}
          selectedTenancy={selectedTenancy}
          isLoadingTenancies={isLoadingTenancies}
          isTenanciesError={isTenanciesError}
          tenanciesErrorMessage={tenanciesErrorMessage}
          availableProperties={availableProperties}
          isLoadingProperties={isLoadingProperties}
          knownRecipients={knownRecipients}
          showOptionalPartyFields={showOptionalPartyFields}
          onToggleOptionalPartyFields={() => setShowOptionalPartyFields((v) => !v)}
          onSelectMode={setMode}
          onChangeField={setField}
          onSelectTenancy={selectTenancy}
          onRetryTenancies={() => {
            void refetchTenancies();
          }}
          onSelectProperty={selectPropertyForManual}
          onSelectRecipient={selectRecipientForManual}
        />

        <PaymentDetailsSection
          values={values}
          fieldErrors={fieldErrors}
          onChangeField={setField}
        />

        <AllocationDeliverySection
          values={values}
          fieldErrors={fieldErrors}
          onChangeField={setField}
        />
      </ScrollView>

      <LegalDocFooter
        hint="Preview your payment details before issuing the official receipt."
        actionLabel={isSubmitting ? 'Issuing receipt...' : 'Preview & Issue Receipt'}
        onPress={handleOpenPreview}
        loading={isSubmitting}
        disabled={isSubmitting}
      />

      <RentReceiptPreviewModal
        visible={previewVisible}
        values={values}
        selectedTenancy={selectedTenancy}
        isSubmitting={isSubmitting}
        onEdit={() => setPreviewVisible(false)}
        onConfirm={() => {
          void handleConfirmIssue();
        }}
      />
    </View>
  );
}
