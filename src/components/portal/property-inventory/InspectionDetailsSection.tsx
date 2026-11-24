import {
  LegalDocFormSection,
  LegalDocHalf,
  LegalDocHalfRow,
} from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { AppInput } from '@/components/ui/app-input';
import { DatePickerField } from '@/components/ui/date-picker-field';
import {
  PROPERTY_INVENTORY_INSPECTION_TYPE_OPTIONS,
  PropertyInventoryFieldErrors,
  PropertyInventoryFormValues,
} from '@/utils/propertyInventoryForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface InspectionDetailsSectionProps {
  values: PropertyInventoryFormValues;
  fieldErrors: PropertyInventoryFieldErrors;
  onChangeField: <K extends keyof PropertyInventoryFormValues>(
    field: K,
    value: PropertyInventoryFormValues[K]
  ) => void;
}

export function InspectionDetailsSection({
  values,
  fieldErrors,
  onChangeField,
}: InspectionDetailsSectionProps) {
  const isTenancyMode = values.mode === 'tenancy';

  return (
    <LegalDocFormSection
      number="02"
      title="Inspection details"
      description={
        isTenancyMode
          ? 'Select the inspection type and scheduled date for this tenancy.'
          : 'Optionally tag the blank template with an inspection type, date, or unit number.'
      }
    >
      <Text style={styles.fieldCaption}>
        {isTenancyMode ? 'Inspection type *' : 'Inspection type (optional)'}
      </Text>
      <View style={styles.chipWrap}>
        {PROPERTY_INVENTORY_INSPECTION_TYPE_OPTIONS.map((option) => {
          const active = values.inspectionType === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              style={[styles.pillChip, active && styles.pillChipSelected]}
              onPress={() => {
                if (!isTenancyMode && active) {
                  onChangeField('inspectionType', '');
                } else {
                  onChangeField('inspectionType', option.value);
                }
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              activeOpacity={0.8}
            >
              <Text style={[styles.pillChipText, active && styles.pillChipTextSelected]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {Boolean(fieldErrors.inspectionType) && (
        <Text style={styles.inlineFieldError}>{fieldErrors.inspectionType}</Text>
      )}

      <LegalDocHalfRow>
        <LegalDocHalf>
          <DatePickerField
            label={isTenancyMode ? 'Inspection date *' : 'Inspection date (optional)'}
            value={values.inspectionDate}
            onChange={(d) => onChangeField('inspectionDate', d)}
            placeholder="Select date"
            allowClear={!isTenancyMode}
            error={fieldErrors.inspectionDate}
          />
        </LegalDocHalf>
        <LegalDocHalf>
          <AppInput
            label="Unit number (optional)"
            value={values.unitNumber}
            onChangeText={(t) => onChangeField('unitNumber', t)}
            placeholder="e.g. Apartment 04"
          />
        </LegalDocHalf>
      </LegalDocHalfRow>

      <View style={localStyles.scopeNoteBox}>
        <Ionicons name="information-circle-outline" size={17} color={C.muted} />
        <Text style={localStyles.scopeNoteText}>
          This action generates the standardized TAPRENT Property Condition & Inventory Checklist template in your Document Vault (`DOC-YYYY-INV`). Room-by-room condition observations and remarks are recorded on the generated checklist during physical walk-through inspection.
        </Text>
      </View>
    </LegalDocFormSection>
  );
}

const localStyles = StyleSheet.create({
  scopeNoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.canvas,
    borderRadius: 10,
    padding: 13,
    marginTop: 6,
  },
  scopeNoteText: {
    fontFamily: 'P400',
    fontSize: 11,
    color: C.muted,
    lineHeight: 17,
    flex: 1,
  },
});

