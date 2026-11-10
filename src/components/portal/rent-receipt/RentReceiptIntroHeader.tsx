import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Text, View } from 'react-native';

interface RentReceiptIntroHeaderProps {
  submitError: string | null;
}

export function RentReceiptIntroHeader({ submitError }: RentReceiptIntroHeaderProps) {
  return (
    <>
      {Boolean(submitError) && (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={18} color={C.error} />
          <Text style={styles.errorBannerText}>{submitError}</Text>
        </View>
      )}

      <View style={styles.pageIntro}>
        <View style={styles.introTopline}>
          <Ionicons name="receipt-outline" size={16} color={C.green} />
          <Text style={styles.eyebrow}>RENT RECEIPT</Text>
        </View>
        <Text style={styles.pageTitle}>Issue a receipt</Text>
        <Text style={styles.pageDescription}>
          Record a rent payment and create a receipt for your tenant.
        </Text>
        <View style={styles.introDivider} />
        <View style={styles.formMetaRow}>
          <Ionicons name="shield-checkmark-outline" size={15} color={C.muted} />
          <Text style={styles.formMetaText}>Your receipt will be saved to Documents</Text>
        </View>
      </View>
    </>
  );
}

