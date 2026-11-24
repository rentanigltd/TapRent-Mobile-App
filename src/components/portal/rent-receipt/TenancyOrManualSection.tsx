import { LegalDocFormSection } from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { ManualEntryPanel } from '@/components/portal/rent-receipt/ManualEntryPanel';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { TenancySelectionPanel } from '@/components/portal/rent-receipt/TenancySelectionPanel';
import { KnownRecipientOption } from '@/hooks/useRentReceipt';
import { LandlordTenantItem } from '@/types/landlord';
import { Property } from '@/types/property';
import {
  RentReceiptFieldErrors,
  RentReceiptFormValues,
  RentReceiptGenerationMode,
} from '@/utils/rentReceiptForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Text, TouchableOpacity, View } from 'react-native';

interface TenancyOrManualSectionProps {
  values: RentReceiptFormValues;
  fieldErrors: RentReceiptFieldErrors;
  isLandlord: boolean;
  activeTenancies: LandlordTenantItem[];
  selectedTenancy: LandlordTenantItem | null;
  isLoadingTenancies: boolean;
  isTenanciesError: boolean;
  tenanciesErrorMessage?: string | null;
  availableProperties: Property[];
  isLoadingProperties: boolean;
  knownRecipients: KnownRecipientOption[];
  showOptionalPartyFields: boolean;
  onToggleOptionalPartyFields: () => void;
  onSelectMode: (mode: RentReceiptGenerationMode) => void;
  onChangeField: <K extends keyof RentReceiptFormValues>(
    field: K,
    value: RentReceiptFormValues[K]
  ) => void;
  onSelectTenancy: (item: LandlordTenantItem) => void;
  onRetryTenancies: () => void;
  onSelectProperty: (property: Property) => void;
  onSelectRecipient: (recipient: KnownRecipientOption) => void;
}

export function TenancyOrManualSection({
  values,
  fieldErrors,
  isLandlord,
  activeTenancies,
  selectedTenancy,
  isLoadingTenancies,
  isTenanciesError,
  tenanciesErrorMessage,
  availableProperties,
  isLoadingProperties,
  knownRecipients,
  showOptionalPartyFields,
  onToggleOptionalPartyFields,
  onSelectMode,
  onChangeField,
  onSelectTenancy,
  onRetryTenancies,
  onSelectProperty,
  onSelectRecipient,
}: TenancyOrManualSectionProps) {
  return (
    <LegalDocFormSection
      number="01"
      title={values.mode === 'tenancy' ? 'Tenancy selection' : 'Property & tenant details'}
      description="Choose a tenancy on TAPRENT or enter the details yourself."
    >
      <View style={styles.segmentWrap}>
        <TouchableOpacity
          style={[styles.segment, values.mode === 'tenancy' && styles.segmentSelected]}
          onPress={() => onSelectMode('tenancy')}
          activeOpacity={0.8}
          accessibilityRole="radio"
          accessibilityState={{ checked: values.mode === 'tenancy' }}
        >
          <Ionicons
            name="link-outline"
            size={15}
            color={values.mode === 'tenancy' ? C.green : C.muted}
          />
          <Text
            style={[
              styles.segmentText,
              values.mode === 'tenancy' && styles.segmentTextSelected,
            ]}
          >
            Existing tenancy
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segment, values.mode === 'manual' && styles.segmentSelected]}
          onPress={() => onSelectMode('manual')}
          activeOpacity={0.8}
          accessibilityRole="radio"
          accessibilityState={{ checked: values.mode === 'manual' }}
        >
          <Ionicons
            name="create-outline"
            size={15}
            color={values.mode === 'manual' ? C.green : C.muted}
          />
          <Text
            style={[
              styles.segmentText,
              values.mode === 'manual' && styles.segmentTextSelected,
            ]}
          >
            Enter manually
          </Text>
        </TouchableOpacity>
      </View>

      {values.mode === 'tenancy' ? (
        <TenancySelectionPanel
          isLandlord={isLandlord}
          isLoadingTenancies={isLoadingTenancies}
          isTenanciesError={isTenanciesError}
          tenanciesErrorMessage={tenanciesErrorMessage}
          activeTenancies={activeTenancies}
          selectedTenancyId={values.tenancyId}
          selectedTenancy={selectedTenancy}
          tenancyIdError={fieldErrors.tenancyId}
          onSelectTenancy={onSelectTenancy}
          onRetryTenancies={onRetryTenancies}
          onSwitchToManual={() => onSelectMode('manual')}
        />
      ) : (
        <ManualEntryPanel
          values={values}
          fieldErrors={fieldErrors}
          availableProperties={availableProperties}
          isLoadingProperties={isLoadingProperties}
          knownRecipients={knownRecipients}
          showOptionalPartyFields={showOptionalPartyFields}
          onToggleOptionalPartyFields={onToggleOptionalPartyFields}
          onChangeField={onChangeField}
          onSelectProperty={onSelectProperty}
          onSelectRecipient={onSelectRecipient}
        />
      )}
    </LegalDocFormSection>
  );
}

