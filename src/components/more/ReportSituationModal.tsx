import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ReportSituationModalProps {
  visible: boolean;
  onClose: () => void;
}

export const ReportSituationModal: React.FC<ReportSituationModalProps> = ({ visible, onClose }) => {
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2>(1);
  const [idUploaded, setIdUploaded] = useState(false);
  const [selfieConfirmed, setSelfieConfirmed] = useState(false);

  const handleVerifyStep1 = () => {
    if (!idUploaded) {
      setIdUploaded(true);
      toast.info('Government ID uploaded');
    }
    setStep(2);
  };

  const handleSubmitReport = () => {
    setSelfieConfirmed(true);
    toast.success('Report submitted successfully! Safety team will review.');
    onClose();
    setStep(1);
    setIdUploaded(false);
    setSelfieConfirmed(false);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header Bar */}
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Report a Situation</Text>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="warning-outline" size={22} color="#EF4444" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.banner}>
            <Ionicons name="shield-checkmark" size={24} color={Palette.primary.darkGreen} />
            <Text style={styles.bannerText}>
              All information for this account is secured. Complete the form to file a report.
            </Text>
          </View>

          {step === 1 ? (
            <View style={styles.formCard}>
              <Text style={styles.fieldLabel}>Government Issued ID</Text>
              <TouchableOpacity
                style={styles.uploadBox}
                onPress={() => setIdUploaded(true)}
                activeOpacity={0.8}
              >
                <Ionicons name="cloud-upload-outline" size={28} color={Palette.primary.darkGreen} />
                <Text style={styles.uploadText}>
                  {idUploaded ? 'ID Uploaded ✓' : 'Choose a file or drag & drop it here'}
                </Text>
              </TouchableOpacity>

              <Text style={styles.fieldLabel}>State of Residence</Text>
              <View style={styles.inputBox}>
                <Text style={styles.inputText}>Oyo State</Text>
              </View>

              <Text style={styles.fieldLabel}>LGA of Residence</Text>
              <View style={styles.inputBox}>
                <Text style={styles.inputText}>Ibadan North-West</Text>
              </View>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleVerifyStep1}
                activeOpacity={0.85}
              >
                <Text style={styles.submitBtnText}>Verify & Next</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.selfieCard}>
              <Text style={styles.cardTitle}>Take a Selfie Verification</Text>
              <Text style={styles.selfieSubtitle}>
                • Align your face inside the frame outline{'\n'}
                • Ensure environment has enough light{'\n'}
                • Use plain background
              </Text>

              <View style={styles.selfieCircle}>
                <Ionicons name="camera-outline" size={48} color={Palette.primary.darkGreen} />
              </View>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleSubmitReport}
                activeOpacity={0.85}
              >
                <Text style={styles.submitBtnText}>Confirm & Submit Report</Text>
              </TouchableOpacity>
            </View>
          )}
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
  banner: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  bannerText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.primary.darkGreen,
    flex: 1,
    lineHeight: 18,
  },
  formCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.sm,
  },
  selfieCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    gap: SpacingScale.md,
  },
  cardTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  selfieSubtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    lineHeight: 20,
    textAlign: 'center',
  },
  selfieCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 2,
    borderColor: Palette.primary.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: SpacingScale.md,
  },
  fieldLabel: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  uploadBox: {
    height: 90,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Palette.primary.forestGreen,
    borderStyle: 'dashed',
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  inputBox: {
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  inputText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  submitBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.md,
    width: '100%',
  },
  submitBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
