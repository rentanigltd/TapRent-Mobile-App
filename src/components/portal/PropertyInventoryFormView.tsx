import { LegalDocFooter } from '@/components/portal/legal-doc/LegalDocLayout';
import { InspectionDetailsSection } from '@/components/portal/property-inventory/InspectionDetailsSection';
import { InventoryModeSection } from '@/components/portal/property-inventory/InventoryModeSection';
import { PropertyInventoryIntroHeader } from '@/components/portal/property-inventory/PropertyInventoryIntroHeader';
import {
  PropertyInventoryIneligibleView,
  PropertyInventorySuccessView,
} from '@/components/portal/property-inventory/PropertyInventoryStateViews';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { usePropertyInventory } from '@/hooks/usePropertyInventory';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';

interface PropertyInventoryFormViewProps {
  onDone: () => void;
}

export function PropertyInventoryFormView({ onDone }: PropertyInventoryFormViewProps) {
  const {
    accountType,
    isEligibleRole,
    isLandlord,
    values,
    fieldErrors,
    submitError,
    isSubmitting,
    issuedDocument,
    activeTenancies,
    selectedTenancy,
    isLoadingTenancies,
    isTenanciesError,
    tenanciesErrorMessage,
    refetchTenancies,
    availableProperties,
    isLoadingProperties,
    knownRecipients,
    isDownloadingBlankPdf,
    blankPdfError,
    savedBlankPdf,
    blankPdfExportMessage,
    isExportingBlankPdf,
    handleDownloadBlankPdf,
    handleExportSavedBlankPdf,
    setField,
    setMode,
    selectTenancy,
    selectPropertyForBlank,
    selectRecipientForBlank,
    handleSubmit,
    dismissSuccess,
    resetForAnother,
  } = usePropertyInventory(true);

  const [showOptionalHeaderFields, setShowOptionalHeaderFields] = useState(false);

  const handleDone = () => {
    if (issuedDocument) {
      dismissSuccess();
    }
    onDone();
  };

  if (!isEligibleRole) {
    return (
      <PropertyInventoryIneligibleView
        accountType={accountType}
        onBack={handleDone}
      />
    );
  }

  if (issuedDocument) {
    return (
      <PropertyInventorySuccessView
        issuedDocument={issuedDocument}
        onDone={handleDone}
        onResetForAnother={resetForAnother}
      />
    );
  }

  const actionLabel = isSubmitting
    ? 'Generating checklist...'
    : values.mode === 'blank'
      ? 'Generate blank inventory'
      : 'Generate property inventory';

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <PropertyInventoryIntroHeader
          submitError={submitError}
          isDownloadingBlankPdf={isDownloadingBlankPdf}
          blankPdfError={blankPdfError}
          savedBlankPdf={savedBlankPdf}
          blankPdfExportMessage={blankPdfExportMessage}
          isExportingBlankPdf={isExportingBlankPdf}
          onDownloadBlankPdf={() => {
            void handleDownloadBlankPdf();
          }}
          onExportSavedBlankPdf={() => {
            void handleExportSavedBlankPdf();
          }}
        />

        <InventoryModeSection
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
          showOptionalHeaderFields={showOptionalHeaderFields}
          onToggleOptionalHeaderFields={() =>
            setShowOptionalHeaderFields((v) => !v)
          }
          onSelectMode={setMode}
          onChangeField={setField}
          onSelectTenancy={selectTenancy}
          onRetryTenancies={() => {
            void refetchTenancies();
          }}
          onSelectProperty={selectPropertyForBlank}
          onSelectRecipient={selectRecipientForBlank}
        />

        <InspectionDetailsSection
          values={values}
          fieldErrors={fieldErrors}
          onChangeField={setField}
        />
      </ScrollView>

      <LegalDocFooter
        hint="Review your inspection details before generating the vaulted checklist."
        actionLabel={actionLabel}
        onPress={() => {
          void handleSubmit();
        }}
        loading={isSubmitting}
        disabled={isSubmitting}
      />
    </View>
  );
}

