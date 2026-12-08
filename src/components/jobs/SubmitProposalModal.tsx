import { JobPlugPassModal } from '@/components/jobs/JobPlugPassModal';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useGetEntitlementsQuery } from '@/services/billingApi';
import { useSubmitProposalMutation } from '@/services/jobsApi';
import { JobListing } from '@/types/job';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface SubmitProposalModalProps {
  visible: boolean;
  onClose: () => void;
  job: JobListing | null;
  onSuccess?: () => void;
}

export function SubmitProposalModal({
  visible,
  onClose,
  job,
  onSuccess,
}: SubmitProposalModalProps) {
  const { toast } = useToast();
  const [proposedAmount, setProposedAmount] = useState('');
  const [durationDays, setDurationDays] = useState('1');
  const [message, setMessage] = useState('');
  const [passModalVisible, setPassModalVisible] = useState(false);

  const { data: entitlements } = useGetEntitlementsQuery();
  const [submitProposal, { isLoading }] = useSubmitProposalMutation();

  const hasJobPlugAccess = React.useMemo(() => {
    return Boolean(
      entitlements?.some(
        (e) =>
          (e.service_code === 'job_plug' || e.service_code === 'prime_access') &&
          (e.has_access || e.status === 'active')
      )
    );
  }, [entitlements]);

  const handleSubmit = async () => {
    if (!job) return;

    if (!hasJobPlugAccess) {
      setPassModalVisible(true);
      return;
    }

    const parsedAmount = parseFloat(proposedAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      toast.error('Please enter a valid proposed quote amount in Naira.');
      return;
    }

    const parsedDays = parseInt(durationDays, 10);
    if (isNaN(parsedDays) || parsedDays <= 0) {
      toast.error('Please enter valid estimated duration days.');
      return;
    }

    if (!message.trim()) {
      toast.error('Please enter a short pitch message to the job poster.');
      return;
    }

    try {
      await submitProposal({
        jobId: job.id,
        body: {
          proposed_amount: parsedAmount,
          estimated_duration_days: parsedDays,
          message: message.trim(),
          currency: 'NGN',
        },
      }).unwrap();

      toast.success('Proposal submitted successfully! The job poster will review your quote.');
      setProposedAmount('');
      setMessage('');
      onClose();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      const msg = err?.data?.error || err?.data?.message || 'Failed to submit proposal.';
      toast.error(msg);
    }
  };

  if (!job) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 20 : 0}
        style={styles.overlay}
      >
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Submit Proposal</Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                Target: {job.title}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={Palette.neutrals.charcoal} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={{ paddingBottom: 24 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
          >
            {/* Job Summary Banner */}
            <View style={styles.jobBanner}>
              <Text style={styles.jobBannerTitle}>{job.title}</Text>
              <Text style={styles.jobBannerBudget}>
                Client Budget: ₦{job.budget_amount?.toLocaleString() || 'Negotiable'}
              </Text>
            </View>

            {/* Proposed Amount */}
            <Text style={styles.label}>Your Quote Amount (₦) *</Text>
            <TextInput
              style={styles.textInput}
              placeholder={`e.g. ${job.budget_amount || 30000}`}
              placeholderTextColor={Palette.neutrals.ash}
              keyboardType="numeric"
              value={proposedAmount}
              onChangeText={setProposedAmount}
            />

            {/* Duration Days */}
            <Text style={styles.label}>Estimated Days to Complete *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. 1"
              placeholderTextColor={Palette.neutrals.ash}
              keyboardType="numeric"
              value={durationDays}
              onChangeText={setDurationDays}
            />

            {/* Cover Message / Pitch */}
            <Text style={styles.label}>Message to Client *</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Briefly describe your experience and availability..."
              placeholderTextColor={Palette.neutrals.ash}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={message}
              onChangeText={setMessage}
            />
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose} disabled={isLoading}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.submitBtn, isLoading && styles.btnDisabled]}
              onPress={handleSubmit}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={Palette.neutrals.white} size="small" />
              ) : (
                <>
                  <Ionicons name="send" size={16} color={Palette.neutrals.white} />
                  <Text style={styles.submitBtnText}>Send Proposal</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      <JobPlugPassModal
        visible={passModalVisible}
        onClose={() => setPassModalVisible(false)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: Palette.neutrals.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingTop: SpacingScale.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SpacingScale.md,
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Palette.neutrals.mist,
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
  jobBanner: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 12,
    padding: SpacingScale.sm,
    marginBottom: SpacingScale.sm,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  jobBannerTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.primary.darkGreen,
  },
  jobBannerBudget: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.accent.darkGold,
    marginTop: 2,
  },
  label: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    marginTop: SpacingScale.sm,
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    borderRadius: 12,
    padding: 12,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  textArea: {
    minHeight: 100,
  },
  footer: {
    flexDirection: 'row',
    padding: SpacingScale.md,
    gap: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: Palette.neutrals.mist,
  },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
  },
  submitBtn: {
    flex: 2,
    height: 48,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
});
