import { GuarantorFormView } from '@/components/portal/GuarantorFormView';
import { LegalDocTopBar } from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { useRouter } from 'expo-router';
import { KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function GuarantorFormPage() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <LegalDocTopBar title="Tenant Guarantor Form" onBack={() => router.back()} />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <GuarantorFormView onDone={() => router.back()} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: C.paper,
  },
  flex: {
    flex: 1,
  },
});

