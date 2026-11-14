import { LocationPicker } from '@/components/ui/location-picker';
import {
  resolveServiceProviderCategory,
  SERVICE_PROVIDER_CATEGORIES,
} from '@/constants/serviceProviderTaxonomy';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import {
  useCreateJobMutation,
  usePublishJobMutation,
  useUpdateJobMutation,
} from '@/services/jobsApi';
import { JobCategory, JobListing } from '@/types/job';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface JobPostModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialJob?: JobListing | null;
}

const CATEGORIES: { label: string; value: JobCategory; icon: string }[] =
  SERVICE_PROVIDER_CATEGORIES.map((c) => ({
    label: c.shortLabel,
    value: c.id,
    icon: c.icon,
  }));

export function JobPostModal({ visible, onClose, onSuccess, initialJob }: JobPostModalProps) {
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<JobCategory>('plumbing');
  const [budgetAmount, setBudgetAmount] = useState('');
  const {
    stateName: state,
    setStateName: setState,
    lga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
    setLga,
  } = useLocationPicker(initialJob?.state || '', initialJob?.lga || '');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');

  const [createJob, { isLoading: isCreating }] = useCreateJobMutation();
  const [updateJob, { isLoading: isUpdating }] = useUpdateJobMutation();
  const [publishJob, { isLoading: isPublishing }] = usePublishJobMutation();
  const isLoading = isCreating || isUpdating || isPublishing;

  useEffect(() => {
    if (initialJob) {
      setTitle(initialJob.title || '');
      setDescription(initialJob.description || '');
      setCategory((initialJob.category as JobCategory) || 'plumbing');
      setBudgetAmount(initialJob.budget_amount ? String(initialJob.budget_amount) : '');
      setState(initialJob.state || '');
      setCity(initialJob.city || '');
      setLga(initialJob.lga || '');
      setAddress(initialJob.address || '');
    } else {
      setTitle('');
      setDescription('');
      setCategory('plumbing');
      setBudgetAmount('');
      setState('');
      setCity('');
      setLga('');
      setAddress('');
    }
  }, [initialJob, visible, setState, setLga]);

  const handleSubmit = async (publishImmediately: boolean) => {
    if (!title.trim()) {
      toast.error('Please enter a job title.');
      return;
    }
    if (!description.trim()) {
      toast.error('Please enter a job description.');
      return;
    }
    const categoryResolution = resolveServiceProviderCategory(category);
    if (categoryResolution.status !== 'supported') {
      toast.error(
        categoryResolution.reason || 'Please select a supported trade category.'
      );
      return;
    }
    const canonicalCategory = categoryResolution.category;

    const parsedBudget = parseFloat(budgetAmount);
    if (isNaN(parsedBudget) || parsedBudget <= 0) {
      toast.error('Please enter a valid budget amount in Naira.');
      return;
    }
    if (!state.trim()) {
      toast.error('Please select the state for this job.');
      return;
    }
    if (!city.trim()) {
      toast.error('Please enter the city or area for this job.');
      return;
    }

    try {
      if (initialJob) {
        await updateJob({
          id: initialJob.id,
          body: {
            title: title.trim(),
            description: description.trim(),
            category: canonicalCategory,
            budget_amount: parsedBudget,
            state: state.trim() || undefined,
            city: city.trim() || undefined,
            lga: lga.trim() || undefined,
            address: address.trim() || undefined,
          },
        }).unwrap();

        if (publishImmediately && (!initialJob.status || initialJob.status === 'draft')) {
          await publishJob(initialJob.id).unwrap();
        }

        toast.success(
          publishImmediately
            ? 'Job updated and published successfully!'
            : 'Job draft updated successfully.'
        );
      } else {
        await createJob({
          title: title.trim(),
          description: description.trim(),
          category: canonicalCategory,
          budget_amount: parsedBudget,
          budget_type: 'negotiable',
          currency: 'NGN',
          state: state.trim() || undefined,
          city: city.trim() || undefined,
          lga: lga.trim() || undefined,
          address: address.trim() || undefined,
          publish_immediately: publishImmediately,
        }).unwrap();

        toast.success(
          publishImmediately
            ? 'Job published successfully! Local artisans can now view and bid.'
            : 'Job saved as draft.'
        );
      }

      onClose();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      const msg = err?.data?.error || err?.data?.message || 'Failed to save job listing.';
      toast.error(msg);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.modalCard}>
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>{initialJob ? 'Edit Job' : 'Post a Job Lead'}</Text>
              <Text style={styles.subtitle}>
                {initialJob ? 'Update specifications and budget for this job' : 'Connect directly with local certified artisans'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={Palette.neutrals.charcoal} />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
            {/* Category Selector */}
            <Text style={styles.label}>Select Trade Category *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.value;
                return (
                  <TouchableOpacity
                    key={cat.value}
                    style={[styles.categoryPill, isSelected && styles.categoryPillSelected]}
                    onPress={() => setCategory(cat.value)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={cat.icon as any}
                      size={16}
                      color={isSelected ? Palette.neutrals.white : Palette.primary.darkGreen}
                    />
                    <Text style={[styles.categoryText, isSelected && styles.categoryTextSelected]}>
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Title */}
            <Text style={styles.label}>Job Title *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Repair leaking kitchen PPR pipe & tap replacement"
              placeholderTextColor={Palette.neutrals.ash}
              value={title}
              onChangeText={setTitle}
            />

            {/* Description */}
            <Text style={styles.label}>Detailed Description *</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Describe the problem, required materials, or urgency..."
              placeholderTextColor={Palette.neutrals.ash}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={description}
              onChangeText={setDescription}
            />

            {/* Budget */}
            <Text style={styles.label}>Budget (₦) *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. 25000"
              placeholderTextColor={Palette.neutrals.ash}
              keyboardType="numeric"
              value={budgetAmount}
              onChangeText={setBudgetAmount}
            />

            {/* Location */}
            <LocationPicker
              label="State *"
              placeholder="Select state"
              options={statesList}
              value={state}
              onSelect={handleStateSelect}
              isLoading={isLoadingStates}
            />

            <LocationPicker
              label="L.G.A. (Local Government Area)"
              placeholder={state ? 'Select LGA' : 'Select state first'}
              options={lgasList}
              value={lga}
              onSelect={setLga}
              isLoading={isLoadingLgas}
            />

            <Text style={styles.label}>City / Area *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Lekki, Wuse, GRA"
              placeholderTextColor={Palette.neutrals.ash}
              value={city}
              onChangeText={setCity}
            />

            <TextInput
              style={[styles.textInput, { marginTop: 8 }]}
              placeholder="Street Address or Landmark (Optional)"
              placeholderTextColor={Palette.neutrals.ash}
              value={address}
              onChangeText={setAddress}
            />
          </ScrollView>

          {/* Footer Actions */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.draftBtn}
              onPress={() => handleSubmit(false)}
              disabled={isLoading}
            >
              <Text style={styles.draftBtnText}>Save Draft</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.publishBtn, isLoading && styles.btnDisabled]}
              onPress={() => handleSubmit(true)}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color={Palette.neutrals.white} size="small" />
              ) : (
                <>
                  <Ionicons name="paper-plane" size={16} color={Palette.neutrals.white} />
                  <Text style={styles.publishBtnText}>Publish Job</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
    maxHeight: '90%',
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
  },
  closeBtn: {
    padding: 6,
  },
  body: {
    padding: SpacingScale.md,
  },
  label: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    marginTop: SpacingScale.sm,
    marginBottom: 6,
  },
  categoryScroll: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Palette.primary.paleGreen,
    marginRight: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  categoryPillSelected: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  categoryText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  categoryTextSelected: {
    color: Palette.neutrals.white,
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
    minHeight: 90,
  },
  rowGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  flexInput: {
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    padding: SpacingScale.md,
    gap: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: Palette.neutrals.mist,
  },
  draftBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  draftBtnText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
  },
  publishBtn: {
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
  publishBtnText: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
});
