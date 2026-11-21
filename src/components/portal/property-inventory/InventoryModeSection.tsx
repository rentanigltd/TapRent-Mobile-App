import { LegalDocFormSection } from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { BlankInventoryPanel } from '@/components/portal/property-inventory/BlankInventoryPanel';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { TenancySelectionPanel } from '@/components/portal/rent-receipt/TenancySelectionPanel';
import { KnownRecipientOption } from '@/hooks/useRentReceipt';
import { LandlordTenantItem } from '@/types/landlord';
import { Property } from '@/types/property';
import {
  PropertyInventoryFieldErrors,
  PropertyInventoryFormValues,
  PropertyInventoryGenerationMode,
} from '@/utils/propertyInventoryForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Text, TouchableOpacity, View } from 'react-native';

interface InventoryModeSectionProps {
  values: PropertyInventoryFormValues;
  fieldErrors: PropertyInventoryFieldErrors;
  isLandlord: boolean;
  activeTenancies: LandlordTenantItem[];
  selectedTenancy: LandlordTenantItem | null;
  isLoadingTenancies: boolean;
  isTenanciesError: boolean;
  tenanciesErrorMessage?: string | null;
  availableProperties: Property[];
  isLoadingProperties: boolean;
  knownRecipients: KnownRecipientOption[];
  showOptionalHeaderFields: boolean;
  onToggleOptionalHeaderFields: () => void;
  onSelectMode: (mode: PropertyInventoryGenerationMode) => void;
  onChangeField: <K extends keyof PropertyInventoryFormValues>(
    field: K,
    value: PropertyInventoryFormValues[K]
  ) => void;
  onSelectTenancy: (item: LandlordTenantItem) => void;
  onRetryTenancies: () => void;
  onSelectProperty: (property: Property) => void;
  onSelectRecipient: (recipient: KnownRecipientOption) => void;
}

export function InventoryModeSection({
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
  showOptionalHeaderFields,
  onToggleOptionalHeaderFields,
  onSelectMode,
  onChangeField,
  onSelectTenancy,
  onRetryTenancies,
  onSelectProperty,
  onSelectRecipient,
}: InventoryModeSectionProps) {
  return (
    <LegalDocFormSection
      number="01"
      title={
        values.mode === 'tenancy'
          ? 'Tenancy selection'
          : 'Blank vaulted checklist'
      }
      description="Link to an active tenancy on TapRent or generate a blank vaulted checklist template."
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
          style={[styles.segment, values.mode === 'blank' && styles.segmentSelected]}
          onPress={() => onSelectMode('blank')}
          activeOpacity={0.8}
          accessibilityRole="radio"
          accessibilityState={{ checked: values.mode === 'blank' }}
        >
          <Ionicons
            name="document-outline"
            size={15}
            color={values.mode === 'blank' ? C.green : C.muted}
          />
          <Text
            style={[
              styles.segmentText,
              values.mode === 'blank' && styles.segmentTextSelected,
            ]}
          >
            Blank template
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
          onSwitchToManual={() => onSelectMode('blank')}
        />
      ) : (
        <BlankInventoryPanel
          values={values}
          fieldErrors={fieldErrors}
          availableProperties={availableProperties}
          isLoadingProperties={isLoadingProperties}
          knownRecipients={knownRecipients}
          showOptionalHeaderFields={showOptionalHeaderFields}
          onToggleOptionalHeaderFields={onToggleOptionalHeaderFields}
          onChangeField={onChangeField}
          onSelectProperty={onSelectProperty}
          onSelectRecipient={onSelectRecipient}
        />
      )}
    </LegalDocFormSection>
  );
}

