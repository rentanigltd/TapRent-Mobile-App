import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { AppButton } from '@/components/ui/app-button';
import { PropertyInventoryDocumentContent, VaultDocument } from '@/types/documents';
import { resolveDocumentVaultRoute } from '@/utils/documentVault';
import { formatInspectionTypeLabel } from '@/utils/propertyInventoryForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

interface PropertyInventoryIneligibleViewProps {
  accountType: string;
  onBack: () => void;
}

export function PropertyInventoryIneligibleView({
  accountType,
  onBack,
}: PropertyInventoryIneligibleViewProps) {
  return (
    <View style={styles.ineligibleContainer}>
      <Ionicons name="lock-closed-outline" size={38} color={C.error} />
      <Text style={styles.ineligibleTitle}>Landlord or Agent access required</Text>
      <Text style={styles.ineligibleText}>
        Property condition and inventory checklists can only be generated from a landlord or agent account. Your current account is set to {accountType}.
      </Text>
      <AppButton title="Back to documents" onPress={onBack} />
    </View>
  );
}

interface PropertyInventorySuccessViewProps {
  issuedDocument: VaultDocument<PropertyInventoryDocumentContent>;
  onDone: () => void;
  onResetForAnother: () => void;
}

export function PropertyInventorySuccessView({
  issuedDocument,
  onDone,
  onResetForAnother,
}: PropertyInventorySuccessViewProps) {
  const router = useRouter();
  const content = issuedDocument.content;
  const isBlankTemplate = Boolean(content?.is_blank_template);

  const handleOpenInVault = () => {
    const target = resolveDocumentVaultRoute(issuedDocument?.id);
    router.push(target as any);
  };

  return (
    <ScrollView
      style={styles.flex}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.successContainer}
    >
      <View style={styles.successIconCircle}>
        <Ionicons name="checkmark" size={28} color={C.paper} />
      </View>
      <Text style={styles.successEyebrow}>DOCUMENT CREATED</Text>
      <Text style={styles.successTitle}>Property inventory issued</Text>
      <Text style={styles.successSubtitle}>
        Your official property condition and inventory checklist has been generated and saved to your document vault.
      </Text>

      <View style={styles.receiptSummaryCard}>
        <Text style={styles.summaryHeading}>Inventory details</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Document number</Text>
          <Text style={styles.summaryValueHighlight}>{issuedDocument.document_number}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Document ID</Text>
          <Text style={styles.summaryValueMono}>{issuedDocument.id}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Status</Text>
          <View style={styles.statusPill}>
            <Text style={styles.statusPillText}>{issuedDocument.status.toUpperCase()}</Text>
          </View>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Template mode</Text>
          <Text style={styles.summaryValue}>
            {isBlankTemplate ? 'Blank template' : 'Tenancy-linked / prefilled'}
          </Text>
        </View>
        {Boolean(content?.inspection_type) && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Inspection type</Text>
            <Text style={styles.summaryValue}>
              {formatInspectionTypeLabel(content?.inspection_type)}
            </Text>
          </View>
        )}
        {Boolean(content?.inspection_date) && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Inspection date</Text>
            <Text style={styles.summaryValue}>{content?.inspection_date}</Text>
          </View>
        )}
        {Boolean(content?.property_address) && (
          <View style={styles.summaryColumnRow}>
            <Text style={styles.summaryLabel}>Property address</Text>
            <Text style={styles.summaryValue}>{content?.property_address}</Text>
          </View>
        )}
        {Boolean(content?.tenant_name) && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tenant</Text>
            <Text style={styles.summaryValue}>{content?.tenant_name}</Text>
          </View>
        )}
        {Boolean(content?.landlord_name) && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Landlord</Text>
            <Text style={styles.summaryValue}>{content?.landlord_name}</Text>
          </View>
        )}
        {Boolean(issuedDocument.verification_hash) && (
          <View style={styles.summaryColumnRow}>
            <Text style={styles.summaryLabel}>Verification hash</Text>
            <Text style={styles.summaryValueMono} numberOfLines={2}>
              {issuedDocument.verification_hash}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.successActions}>
        <AppButton title="View in Document Vault" onPress={handleOpenInVault} />
        <AppButton
          title="Generate another checklist"
          variant="outline"
          onPress={onResetForAnother}
        />
        <AppButton title="Done" variant="outline" onPress={onDone} />
      </View>
    </ScrollView>
  );
}

