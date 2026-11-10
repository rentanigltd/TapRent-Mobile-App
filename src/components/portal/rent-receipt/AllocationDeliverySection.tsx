import {
  LegalDocFormSection,
  LegalDocHalf,
  LegalDocHalfRow,
} from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { AppInput } from '@/components/ui/app-input';
import {
  RENT_RECEIPT_AMOUNT_APPLIED_OPTIONS,
  RentReceiptFieldErrors,
  RentReceiptFormValues,
} from '@/utils/rentReceiptForm';
import { Switch, Text, TouchableOpacity, View } from 'react-native';

interface AllocationDeliverySectionProps {
  values: RentReceiptFormValues;
  fieldErrors: RentReceiptFieldErrors;
  onChangeField: <K extends keyof RentReceiptFormValues>(
    field: K,
    value: RentReceiptFormValues[K]
  ) => void;
}

export function AllocationDeliverySection({
  values,
  fieldErrors,
  onChangeField,
}: AllocationDeliverySectionProps) {
  return (
    <LegalDocFormSection
      number="03"
      title="Allocation & delivery"
      description="Add a reference, balance or email copy if needed."
    >
      <Text style={styles.fieldCaption}>Amount applied to</Text>
      <View style={styles.segmentWrap}>
        {RENT_RECEIPT_AMOUNT_APPLIED_OPTIONS.map((option) => {
          const active = values.amountAppliedTo === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              style={[styles.segment, active && styles.segmentSelected]}
              onPress={() => onChangeField('amountAppliedTo', option.value)}
              accessibilityRole="radio"
              accessibilityState={{ checked: active }}
              activeOpacity={0.8}
            >
              <Text style={[styles.segmentText, active && styles.segmentTextSelected]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {values.amountAppliedTo === 'other' && (
        <AppInput
          label="Specify payment purpose *"
          value={values.amountAppliedToOther}
          onChangeText={(t) => onChangeField('amountAppliedToOther', t)}
          placeholder="e.g. Service charge arrears"
          error={fieldErrors.amountAppliedToOther}
        />
      )}

      <LegalDocHalfRow>
        <LegalDocHalf>
          <AppInput
            label="Payment reference"
            value={values.paymentReference}
            onChangeText={(t) => onChangeField('paymentReference', t)}
            placeholder="e.g. TRF-2026-001"
          />
        </LegalDocHalf>
        <LegalDocHalf>
          <AppInput
            label="Outstanding balance"
            value={values.outstandingBalance}
            onChangeText={(t) => onChangeField('outstandingBalance', t)}
            placeholder="0"
            keyboardType="numeric"
            error={fieldErrors.outstandingBalance}
          />
        </LegalDocHalf>
      </LegalDocHalfRow>

      <LegalDocHalfRow>
        <LegalDocHalf>
          <AppInput
            label="Unit number (optional)"
            value={values.unitNumber}
            onChangeText={(t) => onChangeField('unitNumber', t)}
            placeholder="e.g. Flat 4B"
          />
        </LegalDocHalf>
        <LegalDocHalf>
          <AppInput
            label="Company name (optional)"
            value={values.companyName}
            onChangeText={(t) => onChangeField('companyName', t)}
            placeholder="e.g. Smith Properties"
          />
        </LegalDocHalf>
      </LegalDocHalfRow>

      <View style={styles.switchRow}>
        <View style={styles.switchLabelWrap}>
          <Text style={styles.switchLabel}>Email a copy to the tenant</Text>
          <Text style={styles.switchHint}>
            Request delivery by email after the receipt is issued.
          </Text>
        </View>
        <Switch
          value={values.sendEmail}
          onValueChange={(val) => onChangeField('sendEmail', val)}
          trackColor={{ false: '#D1D5DB', true: C.tint }}
          thumbColor={values.sendEmail ? C.green : '#F9FAFB'}
        />
      </View>
    </LegalDocFormSection>
  );
}

