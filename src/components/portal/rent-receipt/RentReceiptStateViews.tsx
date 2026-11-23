import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { AppButton } from '@/components/ui/app-button';
import { RentReceiptDocumentContent, VaultDocument } from '@/types/documents';
import { resolveDocumentVaultRoute } from '@/utils/documentVault';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';

interface RentReceiptIneligibleViewProps {
  accountType: string;
  onBack: () => void;
}

export function RentReceiptIneligibleView({
  accountType,
  onBack,
}: RentReceiptIneligibleViewProps) {
  return (
    <View style={styles.ineligibleContainer}>
      <Ionicons name="lock-closed-outline" size={38} color={C.error} />
      <Text style={styles.ineligibleTitle}>Landlord or Agent access required</Text>
      <Text style={styles.ineligibleText}>
        Receipts can only be issued from a landlord or agent account. Your current account is set to {accountType}.
      </Text>
      <AppButton title="Back to documents" onPress={onBack} />
    </View>
  );
}

interface RentReceiptSuccessViewProps {
  issuedDocument: VaultDocument<RentReceiptDocumentContent>;
  emailRequestedOnSuccess: boolean;
  onDone: () => void;
  onResetForAnother: () => void;
}

export function RentReceiptSuccessView({
  issuedDocument,
  emailRequestedOnSuccess,
  onDone,
  onResetForAnother,
}: RentReceiptSuccessViewProps) {
  const router = useRouter();
  const content = issuedDocument.content;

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
      <Text style={styles.successTitle}>Rent receipt issued</Text>
      <Text style={styles.successSubtitle}>
        Your receipt has been created and saved to your document vault.
      </Text>

      {emailRequestedOnSuccess && (
        <View style={styles.infoNoteBanner}>
          <Ionicons name="mail-outline" size={16} color={C.green} />
          <Text style={styles.infoNoteText}>
            A request to email a copy to the tenant has been sent.
          </Text>
        </View>
      )}

      <View style={styles.receiptSummaryCard}>
        <Text style={styles.summaryHeading}>Receipt details</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Receipt number</Text>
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
        {typeof content?.amount_paid === 'number' && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Amount paid</Text>
            <Text style={styles.summaryValue}>₦{content.amount_paid.toLocaleString()}</Text>
          </View>
        )}
        {Boolean(content?.amount_in_words) && (
          <View style={styles.summaryColumnRow}>
            <Text style={styles.summaryLabel}>Amount in words</Text>
            <Text style={styles.summaryValue}>{content?.amount_in_words}</Text>
          </View>
        )}
        {Boolean(content?.tenant_name) && (
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Tenant</Text>
            <Text style={styles.summaryValue}>{content?.tenant_name}</Text>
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
        <AppButton title="Issue another receipt" variant="outline" onPress={onResetForAnother} />
        <AppButton title="Done" variant="outline" onPress={onDone} />
      </View>
    </ScrollView>
  );
}

