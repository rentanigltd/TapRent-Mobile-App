import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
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
              {/* Header with Icon, Title and Accessible Close Button */}
              <View style={styles.header}>
                <View style={styles.iconWrap}>
                  <Ionicons name="calendar-outline" size={22} color={Palette.primary.forestGreen} />
                </View>

                <Text style={styles.title} numberOfLines={2} accessibilityRole="header">
                  Inspect Before Applying
                </Text>

                <TouchableOpacity
                  onPress={onClose}
                  style={styles.closeBtn}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel="Close modal"
                >
                  <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
                </TouchableOpacity>
              </View>

              {/* Advisory Body Message */}
              <View style={styles.body}>
                <Text style={styles.message}>
                  We strongly recommend completing an in-person inspection to verify the property condition before submitting a rental application.
                </Text>
              </View>

              {/* Action Buttons — Stacked for Full Readability on Narrow Screens */}
              <View style={styles.footer}>
                <TouchableOpacity
                  style={styles.btnPrimary}
                  onPress={onBookInspection}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                >
                  <Text style={styles.btnPrimaryText}>Book Inspection First</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.btnSecondary}
                  onPress={onProceedApply}
                  disabled={isApplying}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                >
                  <Text style={styles.btnSecondaryText}>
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
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.h4,
    flex: 1,
    fontSize: 17,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  closeBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -SpacingScale.sm,
  },
  body: {
    paddingVertical: 2,
  },
  message: {
    ...Typography.bodyS,
    fontSize: 14,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 21,
  },
  footer: {
    gap: SpacingScale.sm,
    marginTop: SpacingScale.xs,
  },
  btnPrimary: {
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: Radii.md,
    minHeight: 48,
    paddingHorizontal: SpacingScale.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimaryText: {
    ...Typography.bodyM,
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    textAlign: 'center',
  },
  btnSecondary: {
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    minHeight: 46,
    paddingHorizontal: SpacingScale.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondaryText: {
    ...Typography.bodyM,
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
});
