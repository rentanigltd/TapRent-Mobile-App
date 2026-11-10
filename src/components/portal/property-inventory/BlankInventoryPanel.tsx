import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { AppInput } from '@/components/ui/app-input';
import { KnownRecipientOption } from '@/hooks/useRentReceipt';
import { Property } from '@/types/property';
import {
  PropertyInventoryFieldErrors,
  PropertyInventoryFormValues,
} from '@/utils/propertyInventoryForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import { ActivityIndicator, ScrollView, Text, TouchableOpacity, View } from 'react-native';

interface BlankInventoryPanelProps {
  values: PropertyInventoryFormValues;
  fieldErrors: PropertyInventoryFieldErrors;
  availableProperties: Property[];
  isLoadingProperties: boolean;
  knownRecipients: KnownRecipientOption[];
  showOptionalHeaderFields: boolean;
  onToggleOptionalHeaderFields: () => void;
  onChangeField: <K extends keyof PropertyInventoryFormValues>(
    field: K,
    value: PropertyInventoryFormValues[K]
  ) => void;
  onSelectProperty: (property: Property) => void;
  onSelectRecipient: (recipient: KnownRecipientOption) => void;
}

export function BlankInventoryPanel({
  values,
  fieldErrors,
  availableProperties,
  isLoadingProperties,
  knownRecipients,
  showOptionalHeaderFields,
  onToggleOptionalHeaderFields,
  onChangeField,
  onSelectProperty,
  onSelectRecipient,
}: BlankInventoryPanelProps) {
  return (
    <>
      <View style={styles.stateBox}>
        <Text style={styles.stateBoxTitle}>Vaulted blank inventory template</Text>
        <Text style={styles.stateBoxText}>
          Issues a numbered blank checklist (`is_blank: true`) in your Document Vault without requiring an active tenancy ID. You can generate it immediately or optionally attach property and party header details below.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.expandOptionalBtn}
        onPress={onToggleOptionalHeaderFields}
      >
        <Text style={styles.expandOptionalText}>
          {showOptionalHeaderFields
            ? 'Hide optional property & party header fields'
            : 'Add optional property & party header fields'}
        </Text>
        <Ionicons
          name={showOptionalHeaderFields ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={C.green}
        />
      </TouchableOpacity>

      {showOptionalHeaderFields && (
        <View style={styles.optionalGroup}>
          {isLoadingProperties ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={C.green} />
              <Text style={styles.loadingText}>Loading your properties...</Text>
            </View>
          ) : availableProperties.length > 0 ? (
            <View>
              <Text style={styles.fieldCaption}>
                Choose a saved property (optional)
              </Text>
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
                      style={[
                        styles.quickPickChip,
                        selected && styles.quickPickChipActive,
                      ]}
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
            label="Property ID (optional)"
            value={values.propertyId}
            onChangeText={(t) => onChangeField('propertyId', t)}
            placeholder="Select above or enter property ID"
            error={fieldErrors.propertyId}
            autoCapitalize="none"
          />
          <AppInput
            label="Property address (optional)"
            value={values.propertyAddress}
            onChangeText={(t) => onChangeField('propertyAddress', t)}
            placeholder="15 Admiralty Way, Lekki Phase 1, Lagos"
            error={fieldErrors.propertyAddress}
          />

          {knownRecipients.length > 0 && (
            <View>
              <Text style={styles.fieldCaption}>
                Choose a saved tenant (optional)
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsScroll}
              >
                {knownRecipients.map((opt) => {
                  const selected = values.tenantId === opt.tenantId;
                  return (
                    <TouchableOpacity
                      key={opt.tenantId}
                      style={[
                        styles.quickPickChip,
                        selected && styles.quickPickChipActive,
                      ]}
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
            label="Tenant ID (optional)"
            value={values.tenantId}
            onChangeText={(t) => onChangeField('tenantId', t)}
            placeholder="Select above or enter tenant ID"
            error={fieldErrors.tenantId}
            autoCapitalize="none"
          />
          <AppInput
            label="Tenant full name (optional)"
            value={values.tenantName}
            onChangeText={(t) => onChangeField('tenantName', t)}
            placeholder="Tenant’s full name"
            error={fieldErrors.tenantName}
          />
          <AppInput
            label="Landlord full name (optional)"
            value={values.landlordName}
            onChangeText={(t) => onChangeField('landlordName', t)}
            placeholder="Landlord’s full name"
            error={fieldErrors.landlordName}
          />
        </View>
      )}
    </>
  );
}

