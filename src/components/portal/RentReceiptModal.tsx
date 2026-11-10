import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useRentReceipt } from '@/hooks/useRentReceipt';
import {
  formatTenancyOptionLabel,
  RENT_RECEIPT_AMOUNT_APPLIED_OPTIONS,
  RENT_RECEIPT_PAYMENT_METHOD_OPTIONS,
} from '@/utils/rentReceiptForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';

interface RentReceiptModalProps {
  visible: boolean;
  onClose: () => void;
}

export function RentReceiptModal({ visible, onClose }: RentReceiptModalProps) {
  const {
    accountType,
    isEligibleRole,
    isLandlord,
    values,
    fieldErrors,
    submitError,
    isSubmitting,
    issuedDocument,
    emailRequestedOnSuccess,
    activeTenancies,
    selectedTenancy,
    isLoadingTenancies,
    isTenanciesError,
    tenanciesErrorMessage,
    refetchTenancies,
    availableProperties,
    isLoadingProperties,
    knownRecipients,
    setField,
    setMode,
    selectTenancy,
    selectPropertyForManual,
    selectRecipientForManual,
    handleSubmit,
    dismissSuccess,
    resetForAnother,
  } = useRentReceipt(visible);

  const [showOptionalPartyFields, setShowOptionalPartyFields] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const { height: windowHeight } = useWindowDimensions();

  useEffect(() => {
    const showSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => setKeyboardHeight(e.endCoordinates.height)
    );
    const hideSub = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0)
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
          windowHeight - effectiveKeyboardHeight - (Platform.OS === 'android' ? 24 : 44),
          280
        )
      : windowHeight * 0.88;

  const handleClose = () => {
    Keyboard.dismiss();
    if (issuedDocument) {
      dismissSuccess();
    }
    onClose();
  };

  const renderSuccessState = () => {
    if (!issuedDocument) return null;
    const content = issuedDocument.content;

    return (
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.successContainer}
      >
        <View style={styles.successIconCircle}>
          <Ionicons name="checkmark-circle" size={44} color={Palette.primary.forestGreen} />
        </View>
        <Text style={styles.successTitle}>Rent Receipt Issued</Text>
        <Text style={styles.successSubtitle}>
          Your official rent payment receipt has been issued and saved to the backend Document Vault.
        </Text>

        {emailRequestedOnSuccess && (
          <View style={styles.infoNoteBanner}>
            <Ionicons name="mail-outline" size={16} color={Palette.primary.darkGreen} />
            <Text style={styles.infoNoteText}>
              An email copy request was submitted to the backend for the tenant.
            </Text>
          </View>
        )}

        <View style={styles.receiptSummaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Receipt Number</Text>
            <Text style={styles.summaryValueHighlight}>{issuedDocument.document_number}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Document ID</Text>
            <Text style={styles.summaryValueMono}>{issuedDocument.id}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Status</Text>
            <View style={styles.statusPill}>
              <Text style={styles.statusPillText}>{issuedDocument.status.toUpperCase()}</Text>
            </View>
          </View>
          {typeof content?.amount_paid === 'number' && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Amount Paid</Text>
              <Text style={styles.summaryValue}>
                ₦{content.amount_paid.toLocaleString()}
              </Text>
            </View>
          )}
          {Boolean(content?.amount_in_words) && (
            <View style={styles.summaryColumnRow}>
              <Text style={styles.summaryLabel}>Amount in Words</Text>
              <Text style={styles.summaryValue}>{content?.amount_in_words}</Text>
            </View>
          )}
          {Boolean(content?.tenant_name) && (
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tenant</Text>
              <Text style={styles.summaryValue}>{content?.tenant_name}</Text>
            </View>
          )}
          {Boolean(issuedDocument.verification_hash) && (
            <View style={styles.summaryColumnRow}>
              <Text style={styles.summaryLabel}>Verification Hash</Text>
              <Text style={styles.summaryValueMono} numberOfLines={2}>
                {issuedDocument.verification_hash}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.successActions}>
          <AppButton title="Done" onPress={handleClose} />
          <AppButton
            title="Issue Another Receipt"
            variant="outline"
            onPress={resetForAnother}
          />
        </View>
      </ScrollView>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <TouchableOpacity
        style={[
          styles.modalOverlay,
          Platform.OS === 'android' &&
            effectiveKeyboardHeight > 0 && { paddingBottom: effectiveKeyboardHeight },
        ]}
        activeOpacity={1}
        onPress={handleClose}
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
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle} numberOfLines={1}>
                  Rent Payment Receipt
                </Text>
                <Text style={styles.modalSubtitle}>
                  Issue official receipt via Document Vault
                </Text>
              </View>
              <TouchableOpacity
                onPress={handleClose}
                style={styles.modalCloseBtn}
                accessibilityRole="button"
                accessibilityLabel="Close rent receipt modal"
              >
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            {!isEligibleRole ? (
              <View style={styles.ineligibleContainer}>
                <Ionicons name="lock-closed-outline" size={38} color={Palette.semantic.error} />
                <Text style={styles.ineligibleTitle}>Landlord or Agent Access Required</Text>
                <Text style={styles.ineligibleText}>
                  Your current role ({accountType}) cannot issue rent receipts. Switch to a Landlord or Agent account to generate rent payment receipts.
                </Text>
                <AppButton title="Close" onPress={handleClose} />
              </View>
            ) : issuedDocument ? (
              renderSuccessState()
            ) : (
              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.formScroll}
                keyboardShouldPersistTaps="handled"
              >
                {/* Mode Selector */}
                <Text style={styles.sectionHeader}>Receipt Generation Mode</Text>
                <View style={styles.modeSwitchRow}>
                  <TouchableOpacity
                    style={[
                      styles.modeTab,
                      values.mode === 'tenancy' && styles.modeTabActive,
                    ]}
                    onPress={() => setMode('tenancy')}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name="link-outline"
                      size={16}
                      color={
                        values.mode === 'tenancy'
                          ? Palette.primary.darkGreen
                          : Palette.neutrals.ash
                      }
                    />
                    <Text
                      style={[
                        styles.modeTabText,
                        values.mode === 'tenancy' && styles.modeTabTextActive,
                      ]}
                    >
                      Tenancy-Linked
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.modeTab,
                      values.mode === 'manual' && styles.modeTabActive,
                    ]}
                    onPress={() => setMode('manual')}
                    activeOpacity={0.8}
                  >
                    <Ionicons
                      name="create-outline"
                      size={16}
                      color={
                        values.mode === 'manual'
                          ? Palette.primary.darkGreen
                          : Palette.neutrals.ash
                      }
                    />
                    <Text
                      style={[
                        styles.modeTabText,
                        values.mode === 'manual' && styles.modeTabTextActive,
                      ]}
                    >
                      Manual / Offline
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Error Banner */}
                {Boolean(submitError) && (
                  <View style={styles.errorBanner}>
                    <Ionicons name="alert-circle" size={18} color={Palette.semantic.error} />
                    <Text style={styles.errorBannerText}>{submitError}</Text>
                  </View>
                )}

                {/* MODE A: Tenancy-linked */}
                {values.mode === 'tenancy' ? (
                  <View style={styles.modeSection}>
                    <Text style={styles.sectionHeader}>Select Active Tenancy *</Text>

                    {!isLandlord ? (
                      <View style={styles.stateBox}>
                        <Text style={styles.stateBoxTitle}>
                          Active Tenancy Roster Unavailable for Agent Role
                        </Text>
                        <Text style={styles.stateBoxText}>
                          The current backend API exposes active tenancies (`GET /landlord/tenants`) for Landlord accounts only. Switch to Manual / Offline mode to enter the property, tenant, and rent period details directly.
                        </Text>
                        <TouchableOpacity
                          style={styles.inlineLinkBtn}
                          onPress={() => setMode('manual')}
                        >
                          <Text style={styles.inlineLinkText}>
                            Switch to Manual / Offline Mode →
                          </Text>
                        </TouchableOpacity>
                      </View>
                    ) : isLoadingTenancies ? (
                      <View style={styles.loadingRow}>
                        <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                        <Text style={styles.loadingText}>Loading active tenancies...</Text>
                      </View>
                    ) : isTenanciesError ? (
                      <View style={styles.stateBox}>
                        <Text style={styles.stateBoxTitle}>Unable to Load Tenancies</Text>
                        <Text style={styles.stateBoxText}>
                          {tenanciesErrorMessage || 'Failed to fetch active tenancies.'}
                        </Text>
                        <View style={styles.stateActionsRow}>
                          <TouchableOpacity
                            style={styles.inlineLinkBtn}
                            onPress={() => refetchTenancies()}
                          >
                            <Text style={styles.inlineLinkText}>Retry</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.inlineLinkBtn}
                            onPress={() => setMode('manual')}
                          >
                            <Text style={styles.inlineLinkText}>Use Manual / Offline</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ) : activeTenancies.length === 0 ? (
                      <View style={styles.stateBox}>
                        <Text style={styles.stateBoxTitle}>No Active Tenancies Found</Text>
                        <Text style={styles.stateBoxText}>
                          You do not have any active platform tenancies yet. Use Manual / Offline mode for off-platform tenants.
                        </Text>
                        <TouchableOpacity
                          style={styles.inlineLinkBtn}
                          onPress={() => setMode('manual')}
                        >
                          <Text style={styles.inlineLinkText}>
                            Switch to Manual / Offline Mode →
                          </Text>
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <View style={styles.tenancyList}>
                        {activeTenancies.map((item) => {
                          const id = item.tenancy_id || item.id;
                          const isSelected = values.tenancyId === id;
                          return (
                            <TouchableOpacity
                              key={id}
                              style={[
                                styles.tenancyOptionCard,
                                isSelected && styles.tenancyOptionCardActive,
                              ]}
                              onPress={() => selectTenancy(item)}
                              activeOpacity={0.8}
                            >
                              <Ionicons
                                name={isSelected ? 'radio-button-on' : 'radio-button-off'}
                                size={20}
                                color={
                                  isSelected
                                    ? Palette.primary.darkGreen
                                    : Palette.neutrals.ash
                                }
                              />
                              <View style={{ flex: 1 }}>
                                <Text style={styles.tenancyOptionTitle}>
                                  {formatTenancyOptionLabel(item)}
                                </Text>
                                <Text style={styles.tenancyOptionMeta}>
                                  Tenancy ID: {id}
                                </Text>
                              </View>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    )}

                    {Boolean(fieldErrors.tenancyId) && (
                      <Text style={styles.inlineFieldError}>{fieldErrors.tenancyId}</Text>
                    )}

                    {selectedTenancy && (
                      <View style={styles.selectedPreviewBox}>
                        <Text style={styles.selectedPreviewText}>
                          Backend will auto-fill property, landlord, tenant ({selectedTenancy.tenant_name}), and rent period details from tenancy {selectedTenancy.tenancy_id || selectedTenancy.id}.
                        </Text>
                      </View>
                    )}
                  </View>
                ) : (
                  /* MODE B: Manual / Offline */
                  <View style={styles.modeSection}>
                    <Text style={styles.sectionHeader}>Property & Tenant Details</Text>

                    {/* Optional Quick-Pick from real GET /properties/me */}
                    {isLoadingProperties ? (
                      <View style={styles.loadingRow}>
                        <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                        <Text style={styles.loadingText}>Loading your properties...</Text>
                      </View>
                    ) : availableProperties.length > 0 ? (
                      <View style={{ marginBottom: 8 }}>
                        <Text style={styles.subFieldLabel}>
                          Quick-fill from Your Properties (Optional)
                        </Text>
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.chipsScroll}
                        >
                          {availableProperties.map((prop) => {
                            const selected = values.propertyId === prop.id;
                            return (
                              <TouchableOpacity
                                key={prop.id}
                                style={[
                                  styles.quickPickChip,
                                  selected && styles.quickPickChipActive,
                                ]}
                                onPress={() => selectPropertyForManual(prop)}
                              >
                                <Text
                                  style={[
                                    styles.quickPickChipText,
                                    selected && styles.quickPickChipTextActive,
                                  ]}
                                  numberOfLines={1}
                                >
                                  {prop.title || prop.location || prop.id}
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </ScrollView>
                      </View>
                    ) : null}

                    <AppInput
                      label="Property ID *"
                      value={values.propertyId}
                      onChangeText={(t) => setField('propertyId', t)}
                      placeholder="Select a property above or enter property ID"
                      error={fieldErrors.propertyId}
                      autoCapitalize="none"
                    />
                    <AppInput
                      label="Rental Property Address *"
                      value={values.rentalPropertyAddress}
                      onChangeText={(t) => setField('rentalPropertyAddress', t)}
                      placeholder="e.g. 12 Admiralty Way, Lekki Phase 1, Lagos"
                      error={fieldErrors.rentalPropertyAddress}
                    />

                    {/* Optional Quick-Pick from known tenants */}
                    {knownRecipients.length > 0 && (
                      <View style={{ marginBottom: 8 }}>
                        <Text style={styles.subFieldLabel}>
                          Quick-fill Known Tenant (Optional)
                        </Text>
                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.chipsScroll}
                        >
                          {knownRecipients.map((opt) => {
                            const selected = values.recipientTenantId === opt.tenantId;
                            return (
                              <TouchableOpacity
                                key={opt.tenantId}
                                style={[
                                  styles.quickPickChip,
                                  selected && styles.quickPickChipActive,
                                ]}
                                onPress={() => selectRecipientForManual(opt)}
                              >
                                <Text
                                  style={[
                                    styles.quickPickChipText,
                                    selected && styles.quickPickChipTextActive,
                                  ]}
                                >
                                  {opt.tenantName} ({opt.sourceLabel})
                                </Text>
                              </TouchableOpacity>
                            );
                          })}
                        </ScrollView>
                      </View>
                    )}

                    <AppInput
                      label="Recipient Tenant ID *"
                      value={values.recipientTenantId}
                      onChangeText={(t) => setField('recipientTenantId', t)}
                      placeholder="Enter tenant user ID (e.g. usr_... or UUID)"
                      error={fieldErrors.recipientTenantId}
                      autoCapitalize="none"
                    />
                    <AppInput
                      label="Tenant Full Name *"
                      value={values.tenantName}
                      onChangeText={(t) => setField('tenantName', t)}
                      placeholder="e.g. John Doe"
                      error={fieldErrors.tenantName}
                    />
                    <AppInput
                      label="Landlord Full Name *"
                      value={values.landlordName}
                      onChangeText={(t) => setField('landlordName', t)}
                      placeholder="e.g. Jane Smith"
                      error={fieldErrors.landlordName}
                    />

                    <Text style={styles.sectionHeader}>Rent Period *</Text>
                    <View style={styles.row}>
                      <View style={{ flex: 1 }}>
                        <AppInput
                          label="Period Start *"
                          value={values.periodStart}
                          onChangeText={(t) => setField('periodStart', t)}
                          placeholder="YYYY-MM-DD"
                          error={fieldErrors.periodStart}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <AppInput
                          label="Period End *"
                          value={values.periodEnd}
                          onChangeText={(t) => setField('periodEnd', t)}
                          placeholder="YYYY-MM-DD"
                          error={fieldErrors.periodEnd}
                        />
                      </View>
                    </View>

                    {/* Expandable Optional Contact / Landlord Fields */}
                    <TouchableOpacity
                      style={styles.expandOptionalBtn}
                      onPress={() => setShowOptionalPartyFields((v) => !v)}
                    >
                      <Text style={styles.expandOptionalText}>
                        {showOptionalPartyFields
                          ? 'Hide Optional Party & Contact Fields'
                          : 'Add Optional Tenant / Landlord Contact Fields'}
                      </Text>
                      <Ionicons
                        name={showOptionalPartyFields ? 'chevron-up' : 'chevron-down'}
                        size={16}
                        color={Palette.primary.darkGreen}
                      />
                    </TouchableOpacity>

                    {showOptionalPartyFields && (
                      <View>
                        <AppInput
                          label="Tenant Email (Optional)"
                          value={values.tenantEmail}
                          onChangeText={(t) => setField('tenantEmail', t)}
                          placeholder="tenant@example.com"
                          keyboardType="email-address"
                          autoCapitalize="none"
                        />
                        <AppInput
                          label="Tenant Phone (Optional)"
                          value={values.tenantPhone}
                          onChangeText={(t) => setField('tenantPhone', t)}
                          placeholder="+2348012345678"
                          keyboardType="phone-pad"
                        />
                        <AppInput
                          label="Landlord Address (Optional)"
                          value={values.landlordAddress}
                          onChangeText={(t) => setField('landlordAddress', t)}
                          placeholder="e.g. 15 Victoria Island, Lagos"
                        />
                        <AppInput
                          label="Landlord Phone (Optional)"
                          value={values.landlordPhone}
                          onChangeText={(t) => setField('landlordPhone', t)}
                          placeholder="+2348098765432"
                          keyboardType="phone-pad"
                        />
                        <AppInput
                          label="Landlord Email (Optional)"
                          value={values.landlordEmail}
                          onChangeText={(t) => setField('landlordEmail', t)}
                          placeholder="landlord@example.com"
                          keyboardType="email-address"
                          autoCapitalize="none"
                        />
                      </View>
                    )}
                  </View>
                )}

                {/* Shared Payment Fields */}
                <Text style={styles.sectionHeader}>Payment Details</Text>
                <AppInput
                  label={
                    values.mode === 'manual'
                      ? 'Amount Paid (₦) *'
                      : 'Amount Paid (₦ Optional — defaults to tenancy rent)'
                  }
                  value={values.amountPaid}
                  onChangeText={(t) => setField('amountPaid', t)}
                  placeholder="e.g. 2500000"
                  keyboardType="numeric"
                  error={fieldErrors.amountPaid}
                />

                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <AppInput
                      label="Payment Date (YYYY-MM-DD) *"
                      value={values.paymentDate}
                      onChangeText={(t) => setField('paymentDate', t)}
                      placeholder="2026-11-03"
                      error={fieldErrors.paymentDate}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppInput
                      label="Due Date (Optional)"
                      value={values.dueDate}
                      onChangeText={(t) => setField('dueDate', t)}
                      placeholder="YYYY-MM-DD"
                      error={fieldErrors.dueDate}
                    />
                  </View>
                </View>

                <Text style={styles.subFieldLabel}>Payment Method *</Text>
                <View style={styles.toggleRow}>
                  {RENT_RECEIPT_PAYMENT_METHOD_OPTIONS.map((option) => {
                    const active = values.paymentMethod === option.value;
                    return (
                      <TouchableOpacity
                        key={option.value}
                        style={[styles.toggleChip, active && styles.toggleChipActive]}
                        onPress={() => setField('paymentMethod', option.value)}
                      >
                        <Text
                          style={[
                            styles.toggleChipText,
                            active && styles.toggleChipTextActive,
                          ]}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                {Boolean(fieldErrors.paymentMethod) && (
                  <Text style={styles.inlineFieldError}>{fieldErrors.paymentMethod}</Text>
                )}

                {values.paymentMethod === 'other' && (
                  <AppInput
                    label="Specify Payment Method *"
                    value={values.paymentMethodOther}
                    onChangeText={(t) => setField('paymentMethodOther', t)}
                    placeholder="e.g. Mobile Wallet / POS"
                    error={fieldErrors.paymentMethodOther}
                  />
                )}

                <Text style={styles.subFieldLabel}>Amount Applied To</Text>
                <View style={styles.toggleRow}>
                  {RENT_RECEIPT_AMOUNT_APPLIED_OPTIONS.map((option) => {
                    const active = values.amountAppliedTo === option.value;
                    return (
                      <TouchableOpacity
                        key={option.value}
                        style={[styles.toggleChip, active && styles.toggleChipActive]}
                        onPress={() => setField('amountAppliedTo', option.value)}
                      >
                        <Text
                          style={[
                            styles.toggleChipText,
                            active && styles.toggleChipTextActive,
                          ]}
                        >
                          {option.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {values.amountAppliedTo === 'other' && (
                  <AppInput
                    label="Specify Payment Purpose *"
                    value={values.amountAppliedToOther}
                    onChangeText={(t) => setField('amountAppliedToOther', t)}
                    placeholder="e.g. Service Charge Arrears"
                    error={fieldErrors.amountAppliedToOther}
                  />
                )}

                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <AppInput
                      label="Payment Reference"
                      value={values.paymentReference}
                      onChangeText={(t) => setField('paymentReference', t)}
                      placeholder="e.g. TRF-2026-001"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppInput
                      label="Outstanding Balance"
                      value={values.outstandingBalance}
                      onChangeText={(t) => setField('outstandingBalance', t)}
                      placeholder="0"
                      keyboardType="numeric"
                      error={fieldErrors.outstandingBalance}
                    />
                  </View>
                </View>

                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <AppInput
                      label="Unit Number (Optional)"
                      value={values.unitNumber}
                      onChangeText={(t) => setField('unitNumber', t)}
                      placeholder="e.g. Flat 4B"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppInput
                      label="Company Name (Optional)"
                      value={values.companyName}
                      onChangeText={(t) => setField('companyName', t)}
                      placeholder="e.g. Smith Properties"
                    />
                  </View>
                </View>

                <View style={styles.switchRow}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={styles.switchLabel}>
                      Request Backend Email Copy to Tenant
                    </Text>
                    <Text style={styles.switchHint}>
                      Sends `send_email: {values.sendEmail ? 'true' : 'false'}` to the backend receipt service.
                    </Text>
                  </View>
                  <Switch
                    value={values.sendEmail}
                    onValueChange={(val) => setField('sendEmail', val)}
                    trackColor={{ false: '#D1D5DB', true: Palette.primary.lightGreen }}
                    thumbColor={
                      values.sendEmail ? Palette.primary.darkGreen : '#F9FAFB'
                    }
                  />
                </View>

                <View style={styles.modalActions}>
                  <AppButton
                    title={isSubmitting ? 'Issuing Receipt...' : 'Issue Rent Receipt'}
                    onPress={handleSubmit}
                    loading={isSubmitting}
                    disabled={isSubmitting}
                  />
                </View>
              </ScrollView>
            )}
          </View>
        </KeyboardAvoidingView>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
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
    padding: SpacingScale.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: SpacingScale.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    marginBottom: SpacingScale.sm,
  },
  modalTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 16,
  },
  modalSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 12,
  },
  modalCloseBtn: {
    padding: 6,
  },
  formScroll: {
    paddingBottom: 32,
    gap: 8,
  },
  sectionHeader: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 10,
    marginBottom: 4,
  },
  modeSection: {
    gap: 4,
  },
  modeSwitchRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  modeTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  modeTabActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  modeTabText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
  modeTabTextActive: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 6,
  },
  errorBannerText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    flex: 1,
    lineHeight: 16,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  loadingText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  stateBox: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    gap: 6,
    marginBottom: 6,
  },
  stateBoxTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  stateBoxText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    lineHeight: 16,
  },
  stateActionsRow: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 4,
  },
  inlineLinkBtn: {
    paddingVertical: 4,
  },
  inlineLinkText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  tenancyList: {
    gap: 8,
    marginBottom: 6,
  },
  tenancyOptionCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  tenancyOptionCardActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  tenancyOptionTitle: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  tenancyOptionMeta: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 10,
    marginTop: 2,
  },
  selectedPreviewBox: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 10,
    padding: 10,
    marginBottom: 4,
  },
  selectedPreviewText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.primary.darkGreen,
    lineHeight: 15,
  },
  chipsScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  quickPickChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    maxWidth: 220,
  },
  quickPickChipActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  quickPickChipText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  quickPickChipTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  expandOptionalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    marginBottom: 8,
  },
  expandOptionalText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
  subFieldLabel: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.charcoal,
    marginTop: 4,
    marginBottom: 4,
  },
  toggleRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  toggleChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  toggleChipActive: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  toggleChipText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  toggleChipTextActive: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  inlineFieldError: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.semantic.error,
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginTop: 4,
  },
  switchLabel: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  switchHint: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    marginTop: 2,
  },
  modalActions: {
    marginTop: SpacingScale.md,
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: SpacingScale.md,
    gap: 12,
  },
  successIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  successSubtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  infoNoteBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 10,
    padding: 10,
  },
  infoNoteText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.primary.darkGreen,
    flex: 1,
  },
  receiptSummaryCard: {
    width: '100%',
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  summaryColumnRow: {
    gap: 2,
  },
  summaryLabel: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  summaryValue: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  summaryValueHighlight: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  summaryValueMono: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    fontSize: 11,
  },
  statusPill: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  statusPillText: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    fontSize: 10,
  },
  successActions: {
    width: '100%',
    gap: 10,
    marginTop: 4,
  },
  ineligibleContainer: {
    alignItems: 'center',
    paddingVertical: SpacingScale.lg,
    gap: 12,
  },
  ineligibleTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  ineligibleText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
});
