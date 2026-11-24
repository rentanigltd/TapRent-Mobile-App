import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useAssignOfflineTenantMutation } from '@/services/landlordApi';
import { useGetMyPropertiesQuery } from '@/services/propertiesApi';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function AddTenantScreen() {
  const router = useRouter();
  const { modal } = useToast();
  const params = useLocalSearchParams<{
    propertyId?: string;
    propertyTitle?: string;
    unitNumber?: string;
    rentAmount?: string;
  }>();

  const { data: propertiesRes } = useGetMyPropertiesQuery();
  const [assignOfflineTenant, { isLoading: isAssigning }] = useAssignOfflineTenantMutation();

  // Form State
  const [tenantInput, setTenantInput] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [selectedPropertyId, setSelectedPropertyId] = useState(params.propertyId || '');
  const [customPropertyText, setCustomPropertyText] = useState(
    params.propertyTitle ? `${params.propertyTitle}${params.unitNumber ? ` (${params.unitNumber})` : ''}` : ''
  );
  const [rentAmount, setRentAmount] = useState(
    params.rentAmount ? params.rentAmount.replace(/[^0-9]/g, '') : ''
  );
  const [cautionFee, setCautionFee] = useState('');
  const [durationPreset, setDurationPreset] = useState<'1yr' | '2yr' | '6mo' | 'custom'>('1yr');
  const [leaseStart, setLeaseStart] = useState(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  });
  const [leaseEnd, setLeaseEnd] = useState(() => {
    const nextYear = new Date();
    nextYear.setFullYear(nextYear.getFullYear() + 1);
    const endYyyy = nextYear.getFullYear();
    const endMm = String(nextYear.getMonth() + 1).padStart(2, '0');
    const endDd = String(nextYear.getDate()).padStart(2, '0');
    return `${endYyyy}-${endMm}-${endDd}`;
  });
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleDurationPreset = (preset: '1yr' | '2yr' | '6mo' | 'custom') => {
    setDurationPreset(preset);
    if (!leaseStart) return;
    const [y, m, d] = leaseStart.split('-').map(Number);
    if (!y || !m || !d) return;

    const start = new Date(y, m - 1, d);
    if (isNaN(start.getTime())) return;

    const end = new Date(start);
    if (preset === '1yr') {
      end.setFullYear(end.getFullYear() + 1);
    } else if (preset === '2yr') {
      end.setFullYear(end.getFullYear() + 2);
    } else if (preset === '6mo') {
      end.setMonth(end.getMonth() + 6);
    } else {
      return;
    }

    const endY = end.getFullYear();
    const endM = String(end.getMonth() + 1).padStart(2, '0');
    const endD = String(end.getDate()).padStart(2, '0');
    setLeaseEnd(`${endY}-${endM}-${endD}`);
  };

  const propertiesList = useMemo(() => {
    if (Array.isArray(propertiesRes)) return propertiesRes;
    if (propertiesRes && Array.isArray((propertiesRes as any).data)) return (propertiesRes as any).data;
    return [];
  }, [propertiesRes]);

  const selectedProperty = useMemo(() => {
    return propertiesList.find((p: any) => p.id === selectedPropertyId);
  }, [propertiesList, selectedPropertyId]);

  const handleSelectProperty = (prop: any) => {
    setSelectedPropertyId(prop.id);
    const unit = prop.apartment_specifications?.unit_number || prop.address?.area || '';
    setCustomPropertyText(`${prop.title || 'Property'}${unit ? ` (${unit})` : ''}`);
    if (prop.price && !rentAmount) {
      const numericPrice = String(prop.price).replace(/[^0-9]/g, '');
      if (numericPrice) setRentAmount(numericPrice);
    }
  };

  const formattedRentDisplay = useMemo(() => {
    const num = Number(rentAmount.replace(/[^0-9]/g, ''));
    if (!num) return '';
    return `₦${num.toLocaleString()}`;
  }, [rentAmount]);

  const handleSubmit = async () => {
    const targetContact = tenantInput.trim();
    if (!targetContact) {
      modal.error({
        title: 'Missing Tenant Info',
        message: 'Please enter the tenant phone number, email address, or TAPRENT ID.',
      });
      return;
    }

    const propId = selectedPropertyId || selectedProperty?.id;
    const propName = customPropertyText.trim() || selectedProperty?.title || 'Selected Property Unit';
    if (!propId && !propName) {
      modal.error({
        title: 'Missing Property',
        message: 'Please select or enter the property and unit for this lease.',
      });
      return;
    }

    if (!leaseStart || !leaseEnd) {
      modal.error({
        title: 'Invalid Lease Dates',
        message: 'Please provide valid start and end dates for this lease agreement.',
      });
      return;
    }

    const numRent = Number(rentAmount.replace(/[^0-9]/g, '')) || 0;
    const numCaution = Number(cautionFee.replace(/[^0-9]/g, '')) || undefined;

    setIsSubmitting(true);
    try {
      let assignRes: any = null;
      if (propId) {
        assignRes = await assignOfflineTenant({
          property_id: propId,
          body: {
            tenant_identifier: targetContact,
            tenant_name: tenantName.trim() || undefined,
            start_date: leaseStart,
            end_date: leaseEnd,
            rent_amount: numRent,
            payment_frequency: 'annually',
            caution_fee: numCaution,
          },
        }).unwrap();
      }

      const tenancyStatus = (
        assignRes?.data?.status ||
        assignRes?.status ||
        'active'
      ).toLowerCase();
      const isActive = tenancyStatus === 'active';
      const statusTitle = isActive ? 'Tenant Assigned Successfully' : 'Tenant Assignment Recorded';
      const statusMessage = isActive
        ? `Tenant ${targetContact} has been directly assigned to ${propName}. The lease record is now active on your landlord roster.`
        : `Tenant ${targetContact} has been assigned to ${propName} with status: ${tenancyStatus.toUpperCase()}.`;

      modal.success({
        title: statusTitle,
        message: statusMessage,
        confirmLabel: 'Notify Tenant',
        cancelLabel: 'Done',
        onConfirm: async () => {
          try {
            const statusSummary = isActive ? 'active' : tenancyStatus;
            const messageText = `Hello! A tenancy record (${statusSummary}) has been created for ${propName} on TAPRENT.\nAnnual Rent: ${formattedRentDisplay || 'Agreed Rate'}\nLease Period: ${leaseStart} to ${leaseEnd}.\nYou can log in to your TAPRENT app to review your tenancy details and payment schedule.`;
            await Share.share({
              message: messageText,
              title: 'TAPRENT Tenancy Notification',
            });
          } catch {}
          router.back();
        },
        onCancel: () => {
          router.back();
        },
      });
    } catch (err: any) {
      if (err?.status === 404 || err?.data?.message?.toLowerCase().includes('not found')) {
        modal.error({
          title: 'Tenant Not Found (Invitation Blocked)',
          message:
            `No registered TAPRENT user was found for "${targetContact}". Direct assignment requires a registered user account.\n\nNote: Inviting unregistered tenants with tokenized links is pending backend implementation (GAP-07). Please ask the tenant to create an account first.`,
        });
        return;
      }
      const errMsg =
        err?.data?.message ||
        err?.data?.error ||
        err?.message ||
        'Failed to assign tenant to property on server. Please check your connection and tenant details.';
      modal.error({
        title: 'Assignment Failed',
        message: errMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>Add Tenant to Roster</Text>
        <TouchableOpacity
          onPress={() =>
            modal.info({
              title: 'Add Tenant to Roster',
              message:
                'Directly assigns a registered tenant to your property unit. The lease agreement activates immediately on your landlord roster upon assignment.\n\nNote: Inviting unregistered tenants via link or token is pending backend implementation (GAP-07).',
            })
          }
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="About adding a tenant to roster"
        >
          <Ionicons name="help-circle-outline" size={22} color={Palette.primary.darkGreen} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {/* Banner */}
          <View style={styles.bannerCard}>
            <View style={styles.bannerIconCircle}>
              <Ionicons name="person-add" size={22} color={Palette.primary.darkGreen} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerTitle}>Direct Tenancy Assignment</Text>
              <Text style={styles.bannerSub}>
                Assign a registered tenant directly to your property unit. The lease activates immediately on your landlord roster.
              </Text>
            </View>
          </View>

          {/* Section 1: Tenant Information */}
          <View style={styles.formCard}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="person-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.sectionTitle}>Tenant Details</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Phone Number, Email, or TAPRENT ID <Text style={styles.requiredMark}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={tenantInput}
                onChangeText={setTenantInput}
                placeholder="e.g. +234 803 123 4567 or TAPRENT-1029"
                placeholderTextColor={Palette.neutrals.ash}
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Tenant Full Name (Optional)</Text>
              <TextInput
                style={styles.textInput}
                value={tenantName}
                onChangeText={setTenantName}
                placeholder="e.g. Tunde Bakare"
                placeholderTextColor={Palette.neutrals.ash}
              />
            </View>
          </View>

          {/* Section 2: Property & Unit Selection */}
          <View style={styles.formCard}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="business-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.sectionTitle}>Property & Unit</Text>
            </View>

            {propertiesList.length > 0 && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Select from Your Listed Properties</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.propertyPillsRow}
                >
                  {propertiesList.map((p: any) => {
                    const isSelected = selectedPropertyId === p.id;
                    const unit = p.apartment_specifications?.unit_number || '';
                    return (
                      <TouchableOpacity
                        key={p.id}
                        style={[styles.propPill, isSelected && styles.propPillActive]}
                        onPress={() => handleSelectProperty(p)}
                        activeOpacity={0.8}
                      >
                        <Ionicons
                          name={isSelected ? 'checkmark-circle' : 'home-outline'}
                          size={14}
                          color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
                        />
                        <Text style={[styles.propPillText, isSelected && styles.propPillTextActive]}>
                          {p.title || 'Property'}{unit ? ` (${unit})` : ''}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Property & Unit Name <Text style={styles.requiredMark}>*</Text>
              </Text>
              <TextInput
                style={styles.textInput}
                value={customPropertyText}
                onChangeText={(val) => {
                  setCustomPropertyText(val);
                  setSelectedPropertyId('');
                }}
                placeholder="e.g. Lekki Phase 1 Luxury Flat (Unit 3B)"
                placeholderTextColor={Palette.neutrals.ash}
              />
            </View>
          </View>

          {/* Section 3: Lease Terms & Rent */}
          <View style={styles.formCard}>
            <View style={styles.sectionHeaderRow}>
              <Ionicons name="card-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.sectionTitle}>Financials & Lease Period</Text>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>
                Agreed Annual Rent (₦) <Text style={styles.requiredMark}>*</Text>
              </Text>
              <View style={styles.currencyInputWrap}>
                <Text style={styles.currencyPrefix}>₦</Text>
                <TextInput
                  style={styles.currencyInput}
                  value={rentAmount}
                  onChangeText={(text) => setRentAmount(text.replace(/[^0-9]/g, ''))}
                  placeholder="2,500,000"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
              {formattedRentDisplay ? (
                <Text style={styles.formattedHelperText}>{formattedRentDisplay} / year</Text>
              ) : null}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Caution / Security Deposit (₦) (Optional)</Text>
              <View style={styles.currencyInputWrap}>
                <Text style={styles.currencyPrefix}>₦</Text>
                <TextInput
                  style={styles.currencyInput}
                  value={cautionFee}
                  onChangeText={(text) => setCautionFee(text.replace(/[^0-9]/g, ''))}
                  placeholder="e.g. 250,000"
                  placeholderTextColor={Palette.neutrals.ash}
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* Duration Presets */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Lease Duration</Text>
              <View style={styles.presetButtonsRow}>
                {(
                  [
                    { id: '1yr', label: '1 Year' },
                    { id: '2yr', label: '2 Years' },
                    { id: '6mo', label: '6 Months' },
                    { id: 'custom', label: 'Custom' },
                  ] as const
                ).map((preset) => (
                  <TouchableOpacity
                    key={preset.id}
                    style={[
                      styles.presetBtn,
                      durationPreset === preset.id && styles.presetBtnActive,
                    ]}
                    onPress={() => handleDurationPreset(preset.id)}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.presetBtnText,
                        durationPreset === preset.id && styles.presetBtnTextActive,
                      ]}
                    >
                      {preset.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Start & End Dates */}
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>
                  Lease Start <Text style={styles.requiredMark}>*</Text>
                </Text>
                <TextInput
                  style={styles.textInput}
                  value={leaseStart}
                  onChangeText={(val) => {
                    setLeaseStart(val);
                    if (durationPreset !== 'custom') handleDurationPreset(durationPreset);
                  }}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Palette.neutrals.ash}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.inputLabel}>
                  Lease End <Text style={styles.requiredMark}>*</Text>
                </Text>
                <TextInput
                  style={styles.textInput}
                  value={leaseEnd}
                  onChangeText={setLeaseEnd}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor={Palette.neutrals.ash}
                />
              </View>
            </View>

            {/* Notes / Terms */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Special Terms or Notes (Optional)</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. Includes monthly service charge and designated parking slot."
                placeholderTextColor={Palette.neutrals.ash}
                multiline
                numberOfLines={3}
              />
            </View>
          </View>

          {/* Action Buttons */}
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={[styles.submitButton, (isSubmitting || isAssigning) && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={isSubmitting || isAssigning}
              activeOpacity={0.85}
            >
              {isSubmitting || isAssigning ? (
                <ActivityIndicator color={Palette.neutrals.white} size="small" />
              ) : (
                <>
                  <Ionicons name="paper-plane" size={18} color={Palette.neutrals.white} />
                  <Text style={styles.submitButtonText}>Assign Tenant to Roster</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => router.back()}
              activeOpacity={0.7}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
    paddingBottom: 140,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 12,
  },
  bannerIconCircle: {
    width: 44,
    height: 44,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  bannerSub: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 2,
  },
  formCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 12,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  sectionTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
    fontSize: 12,
  },
  requiredMark: {
    color: Palette.semantic.error,
    fontFamily: 'P700',
  },
  textInput: {
    minHeight: 46,
    backgroundColor: Surface.subtle,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    paddingHorizontal: 12,
    paddingVertical: 10,
    ...Typography.bodyS,
    color: Palette.neutrals.ink,
  },
  textArea: {
    minHeight: 84,
    textAlignVertical: 'top',
  },
  currencyInputWrap: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Surface.subtle,
    borderRadius: Radii.sm,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    paddingHorizontal: 12,
  },
  currencyPrefix: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginRight: 6,
  },
  currencyInput: {
    flex: 1,
    paddingVertical: 10,
    ...Typography.bodyS,
    color: Palette.neutrals.ink,
  },
  formattedHelperText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
    fontSize: 12,
    marginTop: 2,
  },
  propertyPillsRow: {
    gap: 8,
    paddingVertical: 4,
  },
  propPill: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  propPillActive: {
    backgroundColor: Surface.tint,
    borderColor: Palette.primary.darkGreen,
  },
  propPillText: {
    ...Typography.labelM,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
    fontSize: 12,
  },
  propPillTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  presetButtonsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetBtn: {
    flex: 1,
    minHeight: TouchTarget.min,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.sm,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  presetBtnActive: {
    backgroundColor: Surface.tint,
    borderColor: Palette.primary.darkGreen,
  },
  presetBtnText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  presetBtnTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  actionsContainer: {
    gap: 10,
    marginTop: 8,
  },
  submitButton: {
    backgroundColor: Palette.primary.darkGreen,
    minHeight: 50,
    borderRadius: Radii.md,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  cancelButton: {
    minHeight: TouchTarget.min,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
});
