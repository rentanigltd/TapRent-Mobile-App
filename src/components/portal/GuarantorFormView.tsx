import {
  LegalDocFooter,
  LegalDocFormSection,
  LegalDocHalf,
  LegalDocHalfRow,
  LegalDocIntro,
} from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { rentReceiptStyles as styles } from '@/components/portal/rent-receipt/styles';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { Palette } from '@/constants/theme';
import { useGuarantorFormDoc } from '@/hooks/useGuarantorFormDoc';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface GuarantorFormViewProps {
  onDone: () => void;
}

const CONSENT_DISCLAIMER =
  'Generating or downloading this form does not indicate guarantor consent, identity verification, or KYC approval.';

export function GuarantorFormView({ onDone }: GuarantorFormViewProps) {
  const router = useRouter();
  const {
    accountType,
    isEligibleRole,
    canPrefillFromTenantAccount,
    values,
    submitError,
    isSubmitting,
    issuedDocument,
    isDownloadingBlankPdf,
    blankPdfError,
    savedBlankPdf,
    blankPdfExportMessage,
    isExportingBlankPdf,
    setField,
    setMode,
    applyAuthoritativeTenantPrefill,
    handleDownloadBlankPdf,
    handleExportSavedBlankPdf,
    handleSubmit,
    resetForAnother,
  } = useGuarantorFormDoc(true);

  if (!isEligibleRole) {
    return (
      <View style={localStyles.stateContainer}>
        <View style={localStyles.stateCard}>
          <Ionicons name="lock-closed-outline" size={28} color={C.error} />
          <Text style={localStyles.stateTitle}>Access Restricted</Text>
          <Text style={localStyles.stateBody}>
            Tenant Guarantor Forms are available only to Tenant, Landlord, or Agent accounts.
            Current role: {accountType || 'Unknown'}.
          </Text>
          <AppButton title="Back to Legal Documents" variant="outline" onPress={onDone} />
        </View>
      </View>
    );
  }

  if (issuedDocument) {
    return (
      <ScrollView
        style={styles.flex}
        contentContainerStyle={localStyles.successContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={localStyles.successCard}>
          <View style={localStyles.successBadge}>
            <Ionicons name="checkmark-circle" size={18} color={C.green} />
            <Text style={localStyles.successBadgeText}>
              Issued • Free (₦0.00)
            </Text>
          </View>

          <Text style={localStyles.stateTitle}>Guarantor Form Saved to Vault</Text>
          <Text style={localStyles.docTitleText}>{issuedDocument.title}</Text>
          {issuedDocument.document_number ? (
            <Text style={localStyles.docMetaText}>
              Reference: {issuedDocument.document_number}
            </Text>
          ) : null}
          <Text style={localStyles.docMetaText}>
            Type: {issuedDocument.document_type} • Status: {issuedDocument.status}
          </Text>

          <View style={localStyles.disclaimerBox}>
            <Ionicons name="information-circle-outline" size={16} color={C.muted} />
            <Text style={localStyles.disclaimerText}>{CONSENT_DISCLAIMER}</Text>
          </View>
        </View>

        <View style={localStyles.successActions}>
          <AppButton
            title="Open in Document Vault"
            onPress={() =>
              router.push(`/(app)/profile/legal-doc/vault/${issuedDocument.id}` as any)
            }
          />
          <AppButton
            title="Generate Another Form"
            variant="outline"
            onPress={resetForAnother}
          />
          <AppButton title="Done" variant="outline" onPress={onDone} />
        </View>
      </ScrollView>
    );
  }

  const actionLabel = isSubmitting
    ? 'Generating guarantor form...'
    : 'Generate in Vault (Free ₦0.00)';

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <LegalDocIntro
          eyebrow="FREE UTILITY • ₦0.00"
          title="Tenant Guarantor Form"
          description="Download a blank printable 2-page A4 Guarantor Form PDF directly, or generate a vaulted copy in your Document Vault with optional tenancy/application details."
        />

        <View style={localStyles.infoCallout}>
          <Ionicons name="information-circle-outline" size={18} color={C.green} />
          <View style={localStyles.infoCalloutTextCol}>
            <Text style={localStyles.infoCalloutTitle}>No credits or legal review required</Text>
            <Text style={localStyles.infoCalloutBody}>
              Blank PDF downloads do not create a Vault record. Vaulted forms are immediately
              issued for HTML preview and PDF download. {CONSENT_DISCLAIMER}
            </Text>
          </View>
        </View>

        <LegalDocFormSection
          number="01"
          title="Download Blank Printable PDF"
          description="Free 2-page printable A4 form with write-in lines. Does not create a Document Vault entry."
        >
          <TouchableOpacity
            style={localStyles.blankPdfBtn}
            activeOpacity={0.8}
            disabled={isDownloadingBlankPdf}
            onPress={handleDownloadBlankPdf}
            accessibilityRole="button"
            accessibilityLabel="Download Blank Guarantor Form PDF"
          >
            {isDownloadingBlankPdf ? (
              <ActivityIndicator size="small" color={C.green} />
            ) : (
              <Ionicons name="download-outline" size={18} color={C.green} />
            )}
            <Text style={localStyles.blankPdfBtnText}>
              {isDownloadingBlankPdf ? 'Downloading Blank PDF...' : 'Download Blank PDF (Free)'}
            </Text>
          </TouchableOpacity>

          {blankPdfError ? (
            <View style={localStyles.errorBox}>
              <Text style={localStyles.errorText}>{blankPdfError}</Text>
              <TouchableOpacity
                onPress={handleDownloadBlankPdf}
                disabled={isDownloadingBlankPdf}
                accessibilityRole="button"
                accessibilityLabel="Retry blank PDF download"
              >
                <Text style={localStyles.retryLink}>Retry Download</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {savedBlankPdf ? (
            <View style={localStyles.savedPdfBox}>
              <Text style={localStyles.savedPdfTitle}>Saved: {savedBlankPdf.fileName}</Text>
              <TouchableOpacity
                style={localStyles.sharePdfBtn}
                onPress={handleExportSavedBlankPdf}
                disabled={isExportingBlankPdf}
                accessibilityRole="button"
                accessibilityLabel="Share or save downloaded PDF"
              >
                <Ionicons name="share-outline" size={16} color="#FFFFFF" />
                <Text style={localStyles.sharePdfBtnText}>
                  {isExportingBlankPdf ? 'Opening...' : 'Share / Save PDF'}
                </Text>
              </TouchableOpacity>
              {blankPdfExportMessage ? (
                <Text style={localStyles.exportMsgText}>{blankPdfExportMessage}</Text>
              ) : null}
            </View>
          ) : null}
        </LegalDocFormSection>

        <LegalDocFormSection
          number="02"
          title="Generate Form in Document Vault"
          description="All fields below are optional. Generate a blank vaulted template or add optional tenancy/application details."
        >
          <View style={localStyles.pillRow}>
            {[
              { id: 'blank' as const, label: 'Blank Vaulted Form' },
              { id: 'prefilled' as const, label: 'With Optional Details' },
            ].map((opt) => {
              const selected = values.mode === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[localStyles.modePill, selected && localStyles.modePillSelected]}
                  onPress={() => setMode(opt.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Text style={[localStyles.modePillText, selected && localStyles.modePillTextSelected]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {values.mode === 'prefilled' && canPrefillFromTenantAccount ? (
            <TouchableOpacity
              style={localStyles.prefillBtn}
              onPress={applyAuthoritativeTenantPrefill}
              accessibilityRole="button"
              accessibilityLabel="Prefill from my account"
            >
              <Ionicons name="sparkles-outline" size={15} color={C.green} />
              <Text style={localStyles.prefillBtnText}>Prefill from my account / tenancy</Text>
            </TouchableOpacity>
          ) : null}

          <LegalDocHalfRow>
            <LegalDocHalf>
              <AppInput
                label="Tenancy ID (Optional)"
                value={values.tenancyId}
                onChangeText={(text) => setField('tenancyId', text)}
                placeholder="Optional tenancy ID"
                autoCapitalize="none"
              />
            </LegalDocHalf>
            <LegalDocHalf>
              <AppInput
                label="Application ID (Optional)"
                value={values.applicationId}
                onChangeText={(text) => setField('applicationId', text)}
                placeholder="Optional application ref"
                autoCapitalize="none"
              />
            </LegalDocHalf>
          </LegalDocHalfRow>

          {values.mode === 'prefilled' ? (
            <>
              <AppInput
                label="Property Address (Optional)"
                value={values.propertyAddress}
                onChangeText={(text) => setField('propertyAddress', text)}
                placeholder="Enter property address"
              />
              <LegalDocHalfRow>
                <LegalDocHalf>
                  <AppInput
                    label="Unit Number (Optional)"
                    value={values.unitNumber}
                    onChangeText={(text) => setField('unitNumber', text)}
                    placeholder="e.g. Flat 2B"
                  />
                </LegalDocHalf>
                <LegalDocHalf>
                  <AppInput
                    label="Landlord Name (Optional)"
                    value={values.landlordName}
                    onChangeText={(text) => setField('landlordName', text)}
                    placeholder="Property owner / manager"
                  />
                </LegalDocHalf>
              </LegalDocHalfRow>
              <AppInput
                label="Tenant Full Name (Optional)"
                value={values.tenantName}
                onChangeText={(text) => setField('tenantName', text)}
                placeholder="Prospective tenant name"
              />
              <LegalDocHalfRow>
                <LegalDocHalf>
                  <AppInput
                    label="Tenant Phone (Optional)"
                    value={values.tenantPhone}
                    onChangeText={(text) => setField('tenantPhone', text)}
                    placeholder="+234..."
                    keyboardType="phone-pad"
                  />
                </LegalDocHalf>
                <LegalDocHalf>
                  <AppInput
                    label="Tenant Email (Optional)"
                    value={values.tenantEmail}
                    onChangeText={(text) => setField('tenantEmail', text)}
                    placeholder="tenant@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </LegalDocHalf>
              </LegalDocHalfRow>
            </>
          ) : null}

          {submitError ? (
            <View style={localStyles.errorBox}>
              <Text style={localStyles.errorText}>{submitError}</Text>
            </View>
          ) : null}
        </LegalDocFormSection>
      </ScrollView>

      <LegalDocFooter
        actionLabel={actionLabel}
        onPress={handleSubmit}
        loading={isSubmitting}
        disabled={isSubmitting}
      />
    </View>
  );
}

const localStyles = StyleSheet.create({
  stateContainer: {
    flex: 1,
    padding: 22,
    justifyContent: 'center',
  },
  stateCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.line,
    padding: 20,
    gap: 12,
    alignItems: 'flex-start',
  },
  stateTitle: {
    fontFamily: 'P700',
    fontSize: 18,
    color: C.ink,
  },
  stateBody: {
    fontFamily: 'P400',
    fontSize: 14,
    lineHeight: 20,
    color: C.muted,
  },
  successContent: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 40,
    gap: 16,
  },
  successCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.line,
    padding: 18,
    gap: 10,
  },
  successBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: C.tint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  successBadgeText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: C.green,
  },
  docTitleText: {
    fontFamily: 'P600',
    fontSize: 15,
    color: C.ink,
  },
  docMetaText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: C.muted,
  },
  disclaimerBox: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.line,
    alignItems: 'flex-start',
  },
  disclaimerText: {
    flex: 1,
    fontFamily: 'P400',
    fontSize: 12,
    lineHeight: 17,
    color: C.muted,
  },
  successActions: {
    gap: 10,
  },
  infoCallout: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: C.tint,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: C.line,
    padding: 12,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  infoCalloutTextCol: {
    flex: 1,
    gap: 3,
  },
  infoCalloutTitle: {
    fontFamily: 'P700',
    fontSize: 13,
    color: C.green,
  },
  infoCalloutBody: {
    fontFamily: 'P400',
    fontSize: 12,
    lineHeight: 17,
    color: C.muted,
  },
  blankPdfBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: C.green,
    backgroundColor: C.tint,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  blankPdfBtnText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: C.green,
  },
  savedPdfBox: {
    backgroundColor: C.tint,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.line,
    padding: 12,
    gap: 8,
  },
  savedPdfTitle: {
    fontFamily: 'P600',
    fontSize: 12,
    color: C.ink,
  },
  sharePdfBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: C.green,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  sharePdfBtnText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  exportMsgText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: C.muted,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  modePill: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.paper,
  },
  modePillSelected: {
    borderColor: C.green,
    backgroundColor: C.tint,
  },
  modePillText: {
    fontFamily: 'P500',
    fontSize: 13,
    color: C.muted,
  },
  modePillTextSelected: {
    fontFamily: 'P700',
    color: C.green,
  },
  prefillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: C.tint,
    borderWidth: 1,
    borderColor: C.line,
  },
  prefillBtnText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: C.green,
  },
  errorBox: {
    backgroundColor: C.errorBg,
    borderColor: C.errorBorder,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    gap: 6,
  },
  errorText: {
    fontFamily: 'P500',
    fontSize: 13,
    color: C.error,
  },
  retryLink: {
    fontFamily: 'P700',
    fontSize: 13,
    color: C.green,
    textDecorationLine: 'underline',
  },
});
