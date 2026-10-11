import { Palette, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface JobPlugPassModalProps {
  visible: boolean;
  onClose: () => void;
}

export function JobPlugPassModal({ visible, onClose }: JobPlugPassModalProps) {
  const router = useRouter();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity activeOpacity={1} style={styles.modalCard}>
          <View style={{ alignItems: 'center', marginBottom: 12 }}>
            <View style={styles.iconCircle}>
              <Ionicons name="hammer" size={26} color="#D97706" />
            </View>
            <Text style={styles.modalTitle}>Job-Plug Pass Required</Text>
            <Text style={styles.modalSubtitle}>
              Direct service engagements with verified artisans and service providers require an active{' '}
              <Text style={styles.highlightText}>Job-Plug Pass</Text> or proposals entitlement.
            </Text>
          </View>

          <View style={styles.benefitsBox}>
            <View style={styles.benefitRow}>
              <Ionicons name="checkmark-circle" size={16} color="#059669" />
              <Text style={styles.benefitText}>Direct artisan hotline & proposal requests</Text>
            </View>
            <View style={styles.benefitRow}>
              <Ionicons name="checkmark-circle" size={16} color="#059669" />
              <Text style={styles.benefitText}>Priority quotation and escrow safety guarantee</Text>
            </View>
            <View style={styles.benefitRow}>
              <Ionicons name="checkmark-circle" size={16} color="#059669" />
              <Text style={styles.benefitText}>Auto-sync with Document Vault & Progress Tracking</Text>
            </View>
          </View>

          <View style={styles.modalActionsRow}>
            <TouchableOpacity style={styles.modalCancelBtn} onPress={onClose}>
              <Text style={styles.modalCancelBtnText}>Maybe Later</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalSubmitBtn}
              onPress={() => {
                onClose();
                router.push({
                  pathname: '/(app)/profile/premium',
                  params: { serviceCode: 'job_plug' },
                });
              }}
            >
              <Text style={styles.modalSubmitBtnText}>Get Job-Plug Pass</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    maxWidth: 380,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#FFFBEB',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  modalTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  modalSubtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  highlightText: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  benefitsBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 12,
    gap: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  benefitText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    flex: 1,
  },
  modalActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  modalCancelBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
  modalSubmitBtn: {
    flex: 1.3,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
  },
  modalSubmitBtnText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
