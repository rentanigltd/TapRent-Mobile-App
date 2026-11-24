import { LocationPicker } from '@/components/ui/location-picker';
import {
  resolveServiceProviderCategory,
  SERVICE_PROVIDER_CATEGORIES,
} from '@/constants/serviceProviderTaxonomy';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { StatusBar } from 'expo-status-bar';
import { useLocationPicker } from '@/hooks/useLocationPicker';
import {
  useCreateJobMutation,
  useGetJobByIdQuery,
  usePublishJobMutation,
  useUpdateJobMutation,
} from '@/services/jobsApi';
import { JobCategory, JobListing } from '@/types/job';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CATEGORIES: { label: string; value: JobCategory; icon: string }[] =
  SERVICE_PROVIDER_CATEGORIES.map((c) => ({
    label: c.shortLabel,
    value: c.id,
    icon: c.icon,
  }));

interface PostJobFormProps {
  initialJob: JobListing | null;
  isEditing: boolean;
  jobId?: string;
}

function PostJobForm({ initialJob, isEditing, jobId }: PostJobFormProps) {
  const router = useRouter();
  const { toast, modal } = useToast();
  const scrollRef = useRef<ScrollView>(null);

  // Form State initialized from initialJob
  const [title, setTitle] = useState(() => initialJob?.title || '');
  const [description, setDescription] = useState(() => initialJob?.description || '');
  const [category, setCategory] = useState<JobCategory>(
    () => (initialJob?.category as JobCategory) || 'plumbing'
  );
  const [budgetAmount, setBudgetAmount] = useState(() =>
    initialJob?.budget_amount ? String(initialJob.budget_amount) : ''
  );
  const {
    stateName: state,
    lga,
    statesList,
    lgasList,
    isLoadingStates,
    isLoadingLgas,
    handleStateSelect,
    setLga,
  } = useLocationPicker(initialJob?.state || '', initialJob?.lga || '');
  const [city, setCity] = useState(() => initialJob?.city || '');
  const [address, setAddress] = useState(() => initialJob?.address || '');

  // API Mutations
  const [createJob, { isLoading: isCreating }] = useCreateJobMutation();
  const [updateJob, { isLoading: isUpdating }] = useUpdateJobMutation();
  const [publishJob, { isLoading: isPublishing }] = usePublishJobMutation();
  const isSubmitting = isCreating || isUpdating || isPublishing;

  const handleSubmit = async (publishImmediately: boolean) => {
    if (!title.trim()) {
      toast.error('Please enter a descriptive job title.');
      return;
    }
    if (!description.trim()) {
      toast.error('Please enter details of the work needed.');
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

    const cleanBudget = budgetAmount.replace(/[^0-9.]/g, '');
    const parsedBudget = parseFloat(cleanBudget);
    if (isNaN(parsedBudget) || parsedBudget <= 0) {
      toast.error('Please specify a valid budget amount in Naira.');
      return;
    }
    if (!state.trim()) {
      toast.error('Please select the state where the job is located.');
      return;
    }
    if (!city.trim()) {
      toast.error('Please enter the city or area for this job.');
      return;
    }

    try {
      if (isEditing && jobId) {
        await updateJob({
          id: jobId,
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

        if (publishImmediately && (!initialJob?.status || initialJob.status === 'draft')) {
          await publishJob(jobId).unwrap();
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
            ? 'Job published successfully! Local artisans can now view and submit quotes.'
            : 'Job saved as draft.'
        );
      }

      router.back();
    } catch (err: any) {
      const msg = err?.data?.error || err?.data?.message || err?.message || 'Failed to save job listing.';
      modal.error({
        title: 'Error',
        message: msg,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.headerBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {isEditing ? 'Edit Job Lead' : 'Post a Job Lead'}
        </Text>
        <TouchableOpacity
          onPress={() =>
            modal.info({
              title: 'Artisan Job Marketplace',
              message:
                'Posted jobs are broadcast to verified, background-checked artisans in your local government area. Artisans will review your requirements and submit bids directly through the app.',
            })
          }
          style={styles.headerBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="About posting a job lead"
        >
          <Ionicons name="help-circle-outline" size={22} color={Palette.primary.darkGreen} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      >
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          {/* Hero Banner Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroIconCircle}>
              <Ionicons
                name={isEditing ? 'create' : 'briefcase'}
                size={22}
                color={Palette.primary.darkGreen}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>
                {isEditing ? 'Modify Job Specifications' : 'Broadcast to Local Artisans'}
              </Text>
              <Text style={styles.heroSub}>
                {isEditing
                  ? 'Update trade scope, target budget, or location for this work.'
                  : 'Define your repair or project scope to receive fast, verified quotes.'}
              </Text>
            </View>
          </View>

          {/* Section 1: Trade Category Selector */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="construct-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.sectionTitle}>Trade Category *</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Select the service trade that matches this repair or job
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryScroll}
            >
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.value;
                return (
                  <TouchableOpacity
                    key={cat.value}
                    style={[styles.categoryPill, isSelected && styles.categoryPillSelected]}
                    onPress={() => setCategory(cat.value)}
                    activeOpacity={0.75}
                  >
                    <Ionicons
                      name={cat.icon as any}
                      size={16}
                      color={isSelected ? Palette.neutrals.white : Palette.primary.darkGreen}
                    />
                    <Text
                      style={[
                        styles.categoryText,
                        isSelected && styles.categoryTextSelected,
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* Section 2: Job Specifications */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="document-text-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.sectionTitle}>Job Specifications</Text>
            </View>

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
              placeholder="Describe the issue, work scope, required materials, or special timing constraints..."
              placeholderTextColor={Palette.neutrals.ash}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={description}
              onChangeText={setDescription}
            />

            {/* Budget */}
            <Text style={styles.label}>Estimated Budget (₦) *</Text>
            <View style={styles.budgetInputRow}>
              <View style={styles.currencyBadge}>
                <Text style={styles.currencyBadgeText}>₦</Text>
              </View>
              <TextInput
                style={[styles.textInput, styles.flexInput, { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 }]}
                placeholder="e.g. 25,000"
                placeholderTextColor={Palette.neutrals.ash}
                keyboardType="numeric"
                value={budgetAmount}
                onChangeText={setBudgetAmount}
              />
            </View>
            <Text style={styles.helperText}>
              Artisans will bid negotiable or fixed quotes relative to this estimate.
            </Text>
          </View>

          {/* Section 3: Job Location */}
          <View style={styles.sectionCard}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="location-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.sectionTitle}>Job Location</Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Where will the artisan perform the requested work?
            </Text>

            {/* State & LGA Pickers */}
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

            {/* City / Area */}
            <Text style={styles.label}>City / Area *</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Lekki, Wuse, GRA"
              placeholderTextColor={Palette.neutrals.ash}
              value={city}
              onChangeText={setCity}
            />

            {/* Street Address */}
            <Text style={styles.label}>Street Address or Landmark (Optional)</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. 14 Admiralty Way, Lekki Phase 1"
              placeholderTextColor={Palette.neutrals.ash}
              value={address}
              onChangeText={setAddress}
            />
          </View>

          {/* Action Buttons within ScrollView so they are never blocked by the keyboard */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={styles.draftBtn}
              onPress={() => handleSubmit(false)}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              <Ionicons name="save-outline" size={16} color={Palette.neutrals.charcoal} />
              <Text style={styles.draftBtnText}>Save Draft</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.publishBtn, isSubmitting && styles.btnDisabled]}
              onPress={() => handleSubmit(true)}
              disabled={isSubmitting}
              activeOpacity={0.85}
            >
              {isSubmitting ? (
                <ActivityIndicator color={Palette.neutrals.white} size="small" />
              ) : (
                <>
                  <Ionicons name="paper-plane" size={16} color={Palette.neutrals.white} />
                  <Text style={styles.publishBtnText}>
                    {isEditing ? 'Save & Publish' : 'Publish Job'}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function PostJobScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string; initialData?: string }>();
  const jobId = params.id;

  // If initialData was passed via params, parse it immediately
  const parsedInitialJob = useMemo<JobListing | null>(() => {
    if (params.initialData) {
      try {
        return JSON.parse(params.initialData);
      } catch (e) {
        console.warn('Failed to parse initialData params:', e);
      }
    }
    return null;
  }, [params.initialData]);

  // Fetch job details by ID if initial data not provided in params
  const { data: fetchedJob, isLoading: isLoadingJob } = useGetJobByIdQuery(jobId || '', {
    skip: !jobId || Boolean(parsedInitialJob),
  });

  const activeJob = parsedInitialJob || fetchedJob || null;
  const isEditing = Boolean(jobId);

  if (isEditing && isLoadingJob && !activeJob) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.headerBtn}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Job Lead</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.centerLoading}>
          <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
          <Text style={styles.loadingText}>Loading job specifications...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <PostJobForm
      key={activeJob?.id || 'new-job'}
      initialJob={activeJob}
      isEditing={isEditing}
      jobId={jobId}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  header: {
    minHeight: 56,
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  headerBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  headerSpacer: {
    width: TouchTarget.min,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  centerLoading: {
    flex: 1,
    backgroundColor: Surface.canvas,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ash,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    gap: SpacingScale.md,
    paddingBottom: 140,
  },
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.card,
    padding: SpacingScale.md,
    borderRadius: Radii.lg,
    gap: 12,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  heroIconCircle: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  heroSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    marginTop: 2,
    lineHeight: 17,
  },
  sectionCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  sectionTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  sectionSubtitle: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginBottom: 12,
  },
  categoryScroll: {
    paddingVertical: 4,
    gap: 8,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    marginRight: 6,
    gap: 6,
    borderWidth: 1,
    borderColor: Surface.hairline,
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
  label: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    marginTop: SpacingScale.sm,
    marginBottom: 6,
  },
  textInput: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    borderRadius: Radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
    backgroundColor: Surface.subtle,
  },
  textArea: {
    minHeight: 96,
  },
  budgetInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencyBadge: {
    width: 44,
    minHeight: 46,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderRightWidth: 0,
    borderColor: Surface.inputBorder,
    borderTopLeftRadius: Radii.sm,
    borderBottomLeftRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currencyBadgeText: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
  },
  helperText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 4,
  },
  rowGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  flexInput: {
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    marginTop: SpacingScale.xs,
  },
  draftBtn: {
    flex: 1,
    minHeight: 50,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  draftBtnText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.charcoal,
  },
  publishBtn: {
    flex: 2,
    minHeight: 50,
    borderRadius: Radii.md,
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
