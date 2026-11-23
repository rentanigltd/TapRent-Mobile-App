import { LegalDocHalf, LegalDocHalfRow } from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { AppInput } from '@/components/ui/app-input';
import { DatePickerField, parseIsoDateToLocal } from '@/components/ui/date-picker-field';
import { KnownRecipientOption } from '@/hooks/useRentReceipt';
import { Property } from '@/types/property';
import { RentReceiptFieldErrors, RentReceiptFormValues } from '@/utils/rentReceiptForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';

interface ManualEntryPanelProps {
  values: RentReceiptFormValues;
  fieldErrors: RentReceiptFieldErrors;
  availableProperties: Property[];
  isLoadingProperties: boolean;
  knownRecipients: KnownRecipientOption[];
  showOptionalPartyFields: boolean;
  onToggleOptionalPartyFields: () => void;
  onChangeField: <K extends keyof RentReceiptFormValues>(
    field: K,
    value: RentReceiptFormValues[K]
  ) => void;
  onSelectProperty: (property: Property) => void;
  onSelectRecipient: (recipient: KnownRecipientOption) => void;
}

export function ManualEntryPanel({
  values,
  fieldErrors,
  availableProperties,
  isLoadingProperties,
  knownRecipients,
  showOptionalPartyFields,
  onToggleOptionalPartyFields,
  onChangeField,
  onSelectProperty,
  onSelectRecipient,
}: ManualEntryPanelProps) {
  return (
    <>
      {isLoadingProperties ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={C.green} />
          <Text style={styles.loadingText}>Loading your properties...</Text>
        </View>
      ) : availableProperties.length > 0 ? (
        <View>
          <Text style={styles.fieldCaption}>Choose a saved property (optional)</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
          >
            {availableProperties.map((prop) => {
              const selected = values.propertyId === prop.id;
              return (
                <TouchableOpacity
                  key={prop.id}
                  style={[styles.quickPickChip, selected && styles.quickPickChipActive]}
                  onPress={() => onSelectProperty(prop)}
                >
                  <Text
                    style={[
                      styles.quickPickChipText,
                      selected && styles.quickPickChipTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {prop.title || prop.location || prop.id}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      <AppInput
        label="Property ID *"
        value={values.propertyId}
        onChangeText={(t) => onChangeField('propertyId', t)}
        placeholder="Select above or enter the property ID"
        error={fieldErrors.propertyId}
        autoCapitalize="none"
      />
      <AppInput
        label="Taprent property address *"
        value={values.rentalPropertyAddress}
        onChangeText={(t) => onChangeField('rentalPropertyAddress', t)}
        placeholder="12 Admiralty Way, Lekki Phase 1, Lagos"
        error={fieldErrors.rentalPropertyAddress}
      />

      {knownRecipients.length > 0 && (
        <View>
          <Text style={styles.fieldCaption}>Choose a saved tenant (optional)</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsScroll}
          >
            {knownRecipients.map((opt) => {
              const selected = values.recipientTenantId === opt.tenantId;
              return (
                <TouchableOpacity
                  key={opt.tenantId}
                  style={[styles.quickPickChip, selected && styles.quickPickChipActive]}
                  onPress={() => onSelectRecipient(opt)}
                >
                  <Text
                    style={[
                      styles.quickPickChipText,
                      selected && styles.quickPickChipTextActive,
                    ]}
                  >
                    {opt.tenantName} ({opt.sourceLabel})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      <AppInput
        label="Recipient tenant ID *"
        value={values.recipientTenantId}
        onChangeText={(t) => onChangeField('recipientTenantId', t)}
        placeholder="Select above or enter the tenant ID"
        error={fieldErrors.recipientTenantId}
        autoCapitalize="none"
      />
      <AppInput
        label="Tenant full name *"
        value={values.tenantName}
        onChangeText={(t) => onChangeField('tenantName', t)}
        placeholder="Recipient’s full name"
        error={fieldErrors.tenantName}
      />
      <AppInput
        label="Landlord full name *"
        value={values.landlordName}
        onChangeText={(t) => onChangeField('landlordName', t)}
        placeholder="Landlord’s full name"
        error={fieldErrors.landlordName}
      />

      <LegalDocHalfRow>
        <LegalDocHalf>
          <DatePickerField
            label="Period start *"
            value={values.periodStart}
            onChange={(d) => onChangeField('periodStart', d)}
            placeholder="Select date"
            error={fieldErrors.periodStart}
          />
        </LegalDocHalf>
        <LegalDocHalf>
          <DatePickerField
            label="Period end *"
            value={values.periodEnd}
            onChange={(d) => onChangeField('periodEnd', d)}
            minimumDate={parseIsoDateToLocal(values.periodStart)}
            placeholder="Select date"
            error={fieldErrors.periodEnd}
          />
        </LegalDocHalf>
      </LegalDocHalfRow>

      <TouchableOpacity
        style={styles.expandOptionalBtn}
        onPress={onToggleOptionalPartyFields}
      >
        <Text style={styles.expandOptionalText}>
          {showOptionalPartyFields
            ? 'Hide contact information'
            : 'Add contact information (optional)'}
        </Text>
        <Ionicons
          name={showOptionalPartyFields ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={C.green}
        />
      </TouchableOpacity>

      {showOptionalPartyFields && (
        <View style={styles.optionalGroup}>
          <AppInput
            label="Tenant email (optional)"
            value={values.tenantEmail}
            onChangeText={(t) => onChangeField('tenantEmail', t)}
            placeholder="tenant@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <AppInput
            label="Tenant phone (optional)"
            value={values.tenantPhone}
            onChangeText={(t) => onChangeField('tenantPhone', t)}
            placeholder="+234"
            keyboardType="phone-pad"
          />
          <AppInput
            label="Landlord address (optional)"
            value={values.landlordAddress}
            onChangeText={(t) => onChangeField('landlordAddress', t)}
            placeholder="Business or contact address"
          />
          <AppInput
            label="Landlord phone (optional)"
            value={values.landlordPhone}
            onChangeText={(t) => onChangeField('landlordPhone', t)}
            placeholder="+234"
            keyboardType="phone-pad"
          />
          <AppInput
            label="Landlord email (optional)"
            value={values.landlordEmail}
            onChangeText={(t) => onChangeField('landlordEmail', t)}
            placeholder="landlord@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
      )}
    </>
  );
}

