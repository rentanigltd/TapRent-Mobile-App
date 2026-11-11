import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { LegalDecisionModalMode } from '@/hooks/useLegalReviewDetail';

export interface LegalReviewDecisionModalProps {
  mode: LegalDecisionModalMode;
  documentNumber?: string;
  documentTitle?: string;
  notes: string;
  errorMessage: string | null;
  isSubmitting: boolean;
  onChangeNotes: (value: string) => void;
  onCancel: () => void;
  onConfirm: () => void;
}

export const LegalReviewDecisionModal = React.memo(
  function LegalReviewDecisionModal({
    mode,
    documentNumber,
    documentTitle,
    notes,
    errorMessage,
    isSubmitting,
    onChangeNotes,
    onCancel,
    onConfirm,
  }: LegalReviewDecisionModalProps) {
    const visible = mode === 'approve' || mode === 'disapprove';
    const isApprove = mode === 'approve';

    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onCancel}
      >
        <KeyboardAvoidingView
          style={styles.backdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.dialog}>
            <View style={styles.headerRow}>
              <View
                style={[
                  styles.iconCircle,
                  isApprove ? styles.iconApprove : styles.iconDisapprove,
                ]}
              >
                <Ionicons
                  name={isApprove ? 'checkmark-done-outline' : 'alert-circle-outline'}
                  size={22}
                  color={isApprove ? Palette.primary.darkGreen : Palette.semantic.error}
                />
              </View>
              <View style={styles.titleCol}>
                <Text style={styles.title}>
                  {isApprove
                    ? 'Confirm Approval & Stamping'
                    : 'Confirm Disapproval (Request Changes)'}
                </Text>
                {documentNumber ? (
                  <Text style={styles.docRef}>Document Ref: {documentNumber}</Text>
                ) : null}
              </View>
            </View>

            <Text style={styles.description}>
              {isApprove
                ? `You are confirming endorsement of ${documentTitle || 'this document'} (${documentNumber || 'Pending Review'}). Upon backend confirmation, your registered credentials and stamp/seal will be embedded and status will transition to Issued.`
                : `You are returning ${documentTitle || 'this document'} (${documentNumber || 'Pending Review'}) with requested changes. Mandatory notes below explain the legal deficiencies to the issuer.`}
            </Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                {isApprove
                  ? 'Certification Notes (Optional)'
                  : 'Required Legal Deficiency Notes *'}
              </Text>
              <TextInput
                style={[
                  styles.textArea,
                  errorMessage ? styles.textAreaError : null,
                ]}
                value={notes}
                onChangeText={onChangeNotes}
                placeholder={
                  isApprove
                    ? 'Enter optional review notes...'
                    : 'Describe specific legal deficiencies or corrections needed...'
                }
                placeholderTextColor={Palette.neutrals.ash}
                multiline
                numberOfLines={4}
                editable={!isSubmitting}
              />
              {errorMessage ? (
                <Text style={styles.errorText}>{errorMessage}</Text>
              ) : null}
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={onCancel}
                disabled={isSubmitting}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.confirmBtn,
                  isApprove ? styles.confirmApprove : styles.confirmDisapprove,
                  isSubmitting && styles.btnDisabled,
                ]}
                onPress={onConfirm}
                disabled={isSubmitting}
                activeOpacity={0.85}
              >
                {isSubmitting ? (
                  <View style={styles.loadingRow}>
                    <ActivityIndicator size="small" color={Palette.neutrals.white} />
                    <Text style={styles.confirmBtnText}>Submitting...</Text>
                  </View>
                ) : (
                  <Text style={styles.confirmBtnText}>
                    {isApprove ? 'Confirm Approve & Stamp' : 'Submit Disapproval'}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    );
  }
);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.52)',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.md,
  },
  dialog: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 18,
    padding: SpacingScale.lg,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconApprove: {
    backgroundColor: Palette.primary.paleGreen,
  },
  iconDisapprove: {
    backgroundColor: Palette.semantic.errorLight,
  },
  titleCol: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  docRef: {
    ...Typography.caption,
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  description: {
    ...Typography.bodyS,
    fontSize: 12,
    lineHeight: 18,
    color: Palette.neutrals.charcoal,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
  },
  textArea: {
    ...Typography.bodyS,
    fontSize: 13,
    color: Palette.neutrals.ink,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 88,
    textAlignVertical: 'top',
  },
  textAreaError: {
    borderColor: Palette.semantic.error,
    backgroundColor: Palette.semantic.errorLight,
  },
  errorText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.semantic.error,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 4,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
  },
  cancelBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
  },
  confirmBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 10,
  },
  confirmApprove: {
    backgroundColor: Palette.primary.darkGreen,
  },
  confirmDisapprove: {
    backgroundColor: Palette.semantic.error,
  },
  btnDisabled: {
    opacity: 0.7,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  confirmBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
});

