import {
  LegalDocFormSection,
  LegalDocHalf,
  LegalDocHalfRow,
} from '@/components/portal/legal-doc/LegalDocLayout';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { AppInput } from '@/components/ui/app-input';
import { DatePickerField } from '@/components/ui/date-picker-field';
import {
  RENT_RECEIPT_PAYMENT_METHOD_OPTIONS,
  RentReceiptFieldErrors,
  RentReceiptFormValues,
} from '@/utils/rentReceiptForm';
import { Text, TouchableOpacity, View } from 'react-native';

interface PaymentDetailsSectionProps {
  values: RentReceiptFormValues;
  fieldErrors: RentReceiptFieldErrors;
  onChangeField: <K extends keyof RentReceiptFormValues>(
    field: K,
    value: RentReceiptFormValues[K]
  ) => void;
}

export function PaymentDetailsSection({
  values,
  fieldErrors,
  onChangeField,
}: PaymentDetailsSectionProps) {
  return (
    <LegalDocFormSection
      number="02"
      title="Payment details"
      description="Enter the payment information as received."
    >
      <AppInput
        label={
          values.mode === 'manual' ? 'Amount paid (₦) *' : 'Amount paid (₦, optional)'
        }
        value={values.amountPaid}
        onChangeText={(t) => onChangeField('amountPaid', t)}
        placeholder="e.g. 2500000"
        keyboardType="numeric"
        error={fieldErrors.amountPaid}
      />

      <LegalDocHalfRow>
        <LegalDocHalf>
          <DatePickerField
            label="Payment date *"
            value={values.paymentDate}
            onChange={(d) => onChangeField('paymentDate', d)}
            placeholder="Select date"
            error={fieldErrors.paymentDate}
          />
        </LegalDocHalf>
        <LegalDocHalf>
          <DatePickerField
            label="Due date (optional)"
            value={values.dueDate}
            onChange={(d) => onChangeField('dueDate', d)}
            placeholder="Select date"
            allowClear
            error={fieldErrors.dueDate}
          />
        </LegalDocHalf>
      </LegalDocHalfRow>

      <Text style={styles.fieldCaption}>Payment method *</Text>
      <View style={styles.chipWrap}>
        {RENT_RECEIPT_PAYMENT_METHOD_OPTIONS.map((option) => {
          const active = values.paymentMethod === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              style={[styles.pillChip, active && styles.pillChipSelected]}
              onPress={() => onChangeField('paymentMethod', option.value)}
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
      {Boolean(fieldErrors.paymentMethod) && (
        <Text style={styles.inlineFieldError}>{fieldErrors.paymentMethod}</Text>
      )}

      {values.paymentMethod === 'other' && (
        <AppInput
          label="Specify payment method *"
          value={values.paymentMethodOther}
          onChangeText={(t) => onChangeField('paymentMethodOther', t)}
          placeholder="e.g. Mobile wallet / POS"
          error={fieldErrors.paymentMethodOther}
        />
      )}
    </LegalDocFormSection>
  );
}

