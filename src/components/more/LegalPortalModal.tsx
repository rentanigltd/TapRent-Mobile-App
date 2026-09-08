import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface LegalPortalModalProps {
  visible: boolean;
  onClose: () => void;
}

const DOCUMENTS = [
  { id: '1', title: 'Standard Residential Tenancy Agreement', type: 'Lease Contract' },
  { id: '2', title: 'Landlord & Tenant Consent Deed', type: 'Legal Contract' },
  { id: '3', title: 'Annual Rent Payment Receipt', type: 'Financial Record' },
  { id: '4', title: 'Notice to Quit & Recovery Possession Document', type: 'Legal Notice' },
];

export const LegalPortalModal: React.FC<LegalPortalModalProps> = ({ visible, onClose }) => {
  const { toast } = useToast();

  const handleGenerate = (docTitle: string) => {
    toast.success(`Generated PDF for ${docTitle}`);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header Bar */}
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Legal Portal</Text>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="document-text-outline" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionHeader}>Generate Legal Documents</Text>

          <View style={styles.docsList}>
            {DOCUMENTS.map((doc) => (
              <View key={doc.id} style={styles.docCard}>
                <View style={styles.docIconCircle}>
                  <Ionicons name="document-text" size={24} color={Palette.primary.darkGreen} />
                </View>

                <View style={styles.docDetails}>
                  <Text style={styles.docTitle}>{doc.title}</Text>
                  <Text style={styles.docType}>{doc.type}</Text>
                </View>

                <TouchableOpacity
                  style={styles.generateBtn}
                  onPress={() => handleGenerate(doc.title)}
                  activeOpacity={0.8}
                >
                  <Ionicons name="download-outline" size={16} color={Palette.neutrals.white} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  sectionHeader: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: 4,
  },
  docsList: {
    gap: SpacingScale.md,
  },
  docCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.md,
  },
  docIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docDetails: {
    flex: 1,
  },
  docTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  docType: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  generateBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
