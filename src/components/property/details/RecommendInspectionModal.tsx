import { Palette } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

interface RecommendInspectionModalProps {
  visible: boolean;
  onClose: () => void;
  onBookInspection: () => void;
  onProceedApply: () => void;
  isApplying?: boolean;
}

export const RecommendInspectionModal: React.FC<RecommendInspectionModalProps> = ({
  visible,
  onClose,
  onBookInspection,
  onProceedApply,
  isApplying = false,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalCard}>
              {/* Header with Icon, Title and Close Button */}
              <View style={styles.header}>
                <View style={styles.iconWrap}>
                  <Ionicons name="home" size={20} color={Palette.neutrals.white} />
                </View>

                <Text style={styles.title} numberOfLines={2}>
                  Recommend Physical Inspection
                </Text>

                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeBtn}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="Close modal"
                >
                  <Ionicons name="close" size={20} color="rgba(255, 255, 255, 0.6)" />
                </TouchableOpacity>
              </View>

              {/* Advisory Body Message */}
              <View style={styles.body}>
                <Text style={styles.message}>
                  We strongly recommend scheduling and completing an in-person physical
                  inspection before applying for rent. Are you sure you want to proceed
                  directly with your rental application?
                </Text>
              </View>

              {/* Action Buttons Row — Equal Width and Guaranteed Inside Container */}
              <View style={styles.footer}>
                <TouchableOpacity
                  style={styles.btnSecondary}
                  onPress={onBookInspection}
                  activeOpacity={0.75}
                >
                  <Text style={styles.btnSecondaryText} numberOfLines={2}>
                    Book Inspection First
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnPrimary}
                  onPress={onProceedApply}
                  disabled={isApplying}
                  activeOpacity={0.85}
                >
                  <Text style={styles.btnPrimaryText} numberOfLines={2}>
                    {isApplying ? 'Submitting…' : 'Proceed with Application'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    padding: 20,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    letterSpacing: -0.2,
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingVertical: 2,
  },
  message: {
    fontSize: 13.5,
    fontFamily: 'P400',
    color: 'rgba(240, 240, 245, 0.75)',
    lineHeight: 21,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  btnSecondary: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  btnSecondaryText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: 'rgba(240, 240, 245, 0.9)',
    textAlign: 'center',
  },
  btnPrimary: {
    flex: 1,
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  btnPrimaryText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    textAlign: 'center',
  },
});
