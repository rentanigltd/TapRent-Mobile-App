import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useSubmitReportMutation } from '@/services/reportApi';
import { ReportTargetType } from '@/types/report';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';

interface ReportModalProps {
  visible: boolean;
  onClose: () => void;
  targetType: ReportTargetType;
  targetId: string;
  targetTitle?: string;
}

const COMMON_REASONS = [
  'Fraudulent or Scam listing',
  'Inaccurate price or property details',
  'Duplicate listing',
  'Unresponsive or rude seller/agent',
  'Inappropriate content or harassment',
  'Other issue',
];

export function ReportModal({
  visible,
  onClose,
  targetType,
  targetId,
  targetTitle,
}: ReportModalProps) {
  const { toast, modal } = useToast();
  const [selectedReason, setSelectedReason] = useState<string>(COMMON_REASONS[0]);
  const [details, setDetails] = useState<string>('');
  const [submitReport, { isLoading }] = useSubmitReportMutation();

  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const { height: windowHeight } = useWindowDimensions();

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      }
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      }
    );
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const effectiveKeyboardHeight = visible ? keyboardHeight : 0;
  const maxSheetHeight =
    effectiveKeyboardHeight > 0
      ? Math.max(
          windowHeight -
            effectiveKeyboardHeight -
            (Platform.OS === 'android' ? 24 : 44),
          260
        )
      : windowHeight * 0.85;

  const handleSubmit = async () => {
    if (!selectedReason) {
      toast.error('Please select a reason for reporting.');
      return;
    }
    const slugReason = selectedReason.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    try {
      await submitReport({
        target_type: targetType,
        target_id: targetId,
        reason_category: slugReason,
        title: targetTitle ? `${targetTitle} - ${selectedReason}` : selectedReason,
        description: details.trim() || `${selectedReason}. Reported via mobile modal.`,
        attachments: [],
        reason: selectedReason,
        details: details.trim() || undefined,
      }).unwrap();

      modal.success({
        title: "Success",
        message: 'Report submitted successfully. Our team will investigate.',
      });
      onClose();
      setDetails('');
    } catch (err: any) {
      const errMsg = err?.data?.error || err?.data?.message || 'Failed to submit report. Please try again.';
      modal.error({
        title: "Error",
        message: errMsg,
      });
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={() => {
        Keyboard.dismiss();
        onClose();
      }}
    >
      <TouchableOpacity
        style={[
          styles.overlay,
          Platform.OS === 'android' &&
            keyboardHeight > 0 && { paddingBottom: keyboardHeight },
        ]}
        activeOpacity={1}
        onPress={() => {
          Keyboard.dismiss();
          onClose();
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
        >
          <View
            style={[styles.modalCard, { maxHeight: maxSheetHeight }]}
            onStartShouldSetResponder={() => true}
          >
            {/* Header */}
            <View style={styles.header}>
              <View>
                <Text style={styles.title}>Submit Report</Text>
                {targetTitle ? (
                  <Text style={styles.subtitle} numberOfLines={1}>
                    Reporting: {targetTitle}
                  </Text>
                ) : null}
              </View>
              <TouchableOpacity
                onPress={() => {
                  Keyboard.dismiss();
                  onClose();
                }}
                style={styles.closeBtn}
              >
                <Ionicons name="close" size={22} color={Palette.neutrals.charcoal} />
              </TouchableOpacity>
            </View>

            <ScrollView
              ref={scrollViewRef}
              style={styles.body}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.label}>Select Reason:</Text>
              {COMMON_REASONS.map((reason) => {
                const isSelected = selectedReason === reason;
                return (
                  <TouchableOpacity
                    key={reason}
                    style={[styles.reasonOption, isSelected && styles.reasonOptionSelected]}
                    onPress={() => setSelectedReason(reason)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                      size={20}
                      color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
                    />
                    <Text style={[styles.reasonText, isSelected && styles.reasonTextSelected]}>
                      {reason}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <Text style={[styles.label, { marginTop: SpacingScale.md }]}>
                Additional Information (Optional):
              </Text>
              <TextInput
                style={styles.textInput}
                placeholder="Provide additional context or evidence details..."
                placeholderTextColor={Palette.neutrals.ash}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                value={details}
                onChangeText={setDetails}
                onFocus={() => {
                  setTimeout(() => {
                    scrollViewRef.current?.scrollToEnd({ animated: true });
                  }, 150);
                }}
              />
            </ScrollView>

            {/* Footer Actions */}
            <View style={styles.footer}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => {
                  Keyboard.dismiss();
                  onClose();
                }}
                disabled={isLoading}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitBtn, isLoading && styles.submitBtnDisabled]}
                onPress={handleSubmit}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={Palette.neutrals.white} size="small" />
                ) : (
                  <>
                    <Ionicons name="flag" size={18} color={Palette.neutrals.white} />
                    <Text style={styles.submitBtnText}>Submit Report</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  keyboardContainer: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  modalCard: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: SpacingScale.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.lightGrey,
  },
  title: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.charcoal,
  },
  subtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
    maxWidth: 240,
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    padding: SpacingScale.md,
  },
  label: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
    marginBottom: SpacingScale.xs,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.lightGrey,
    marginBottom: 8,
    gap: 10,
  },
  reasonOptionSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.primary.paleGreen,
  },
  reasonText: {
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
    flex: 1,
  },
  reasonTextSelected: {
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  textInput: {
    borderWidth: 1,
    borderColor: Palette.neutrals.lightGrey,
    borderRadius: 12,
    padding: 12,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
    minHeight: 100,
  },
  footer: {
    flexDirection: 'row',
    padding: SpacingScale.md,
    gap: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: Palette.neutrals.lightGrey,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.lightGrey,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: 'P600',
    fontSize: 15,
    color: Palette.neutrals.charcoal,
  },
  submitBtn: {
    flex: 2,
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.semantic.error,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
});
