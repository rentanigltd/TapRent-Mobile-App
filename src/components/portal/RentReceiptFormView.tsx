// import {
//   LegalDocFooter,
//   LegalDocFormSection,
//   LegalDocHalf,
//   LegalDocHalfRow
// } from '@/components/portal/legal-doc/LegalDocLayout';
// import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
// import { AppButton } from '@/components/ui/app-button';
// import { AppInput } from '@/components/ui/app-input';
// import { DatePickerField, parseIsoDateToLocal } from '@/components/ui/date-picker-field';
// import { useRentReceipt } from '@/hooks/useRentReceipt';
// import {
//   formatTenancyOptionLabel,
//   RENT_RECEIPT_AMOUNT_APPLIED_OPTIONS,
//   RENT_RECEIPT_PAYMENT_METHOD_OPTIONS,
// } from '@/utils/rentReceiptForm';
// import Ionicons from '@react-native-vector-icons/ionicons';
// import { useState } from 'react';
// import {
//   ActivityIndicator,
//   ScrollView,
//   StyleSheet,
//   Switch,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';

// interface RentReceiptFormViewProps {
//   onDone: () => void;
// }

// export function RentReceiptFormView({ onDone }: RentReceiptFormViewProps) {
//   const {
//     accountType,
//     isEligibleRole,
//     isLandlord,
//     values,
//     fieldErrors,
//     submitError,
//     isSubmitting,
//     issuedDocument,
//     emailRequestedOnSuccess,
//     activeTenancies,
//     selectedTenancy,
//     isLoadingTenancies,
//     isTenanciesError,
//     tenanciesErrorMessage,
//     refetchTenancies,
//     availableProperties,
//     isLoadingProperties,
//     knownRecipients,
//     setField,
//     setMode,
//     selectTenancy,
//     selectPropertyForManual,
//     selectRecipientForManual,
//     handleSubmit,
//     dismissSuccess,
//     resetForAnother,
//   } = useRentReceipt(true);

//   const [showOptionalPartyFields, setShowOptionalPartyFields] = useState(false);

//   const handleDone = () => {
//     if (issuedDocument) {
//       dismissSuccess();
//     }
//     onDone();
//   };

//   if (!isEligibleRole) {
//     return (
//       <View style={styles.ineligibleContainer}>
//         <Ionicons name="lock-closed-outline" size={38} color={C.error} />
//         <Text style={styles.ineligibleTitle}>Landlord or Agent access required</Text>
//         <Text style={styles.ineligibleText}>
//           Your current role ({accountType}) cannot issue rent receipts. Switch to a Landlord or Agent account to generate rent payment receipts.
//         </Text>
//         <AppButton title="Back to documents" onPress={handleDone} />
//       </View>
//     );
//   }

//   if (issuedDocument) {
//     const content = issuedDocument.content;
//     return (
//       <ScrollView
//         style={styles.flex}
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={styles.successContainer}
//       >
//         <View style={styles.successIconCircle}>
//           <Ionicons name="checkmark-circle" size={44} color={C.green} />
//         </View>
//         <Text style={styles.successTitle}>Rent receipt issued</Text>
//         <Text style={styles.successSubtitle}>
//           Your official rent payment receipt has been issued and saved to the backend Document Vault.
//         </Text>

//         {emailRequestedOnSuccess && (
//           <View style={styles.infoNoteBanner}>
//             <Ionicons name="mail-outline" size={16} color={C.green} />
//             <Text style={styles.infoNoteText}>
//               An email copy request was submitted to the backend for the tenant.
//             </Text>
//           </View>
//         )}

//         <View style={styles.receiptSummaryCard}>
//           <View style={styles.summaryRow}>
//             <Text style={styles.summaryLabel}>Receipt number</Text>
//             <Text style={styles.summaryValueHighlight}>{issuedDocument.document_number}</Text>
//           </View>
//           <View style={styles.summaryRow}>
//             <Text style={styles.summaryLabel}>Document ID</Text>
//             <Text style={styles.summaryValueMono}>{issuedDocument.id}</Text>
//           </View>
//           <View style={styles.summaryRow}>
//             <Text style={styles.summaryLabel}>Status</Text>
//             <View style={styles.statusPill}>
//               <Text style={styles.statusPillText}>{issuedDocument.status.toUpperCase()}</Text>
//             </View>
//           </View>
//           {typeof content?.amount_paid === 'number' && (
//             <View style={styles.summaryRow}>
//               <Text style={styles.summaryLabel}>Amount paid</Text>
//               <Text style={styles.summaryValue}>
//                 ₦{content.amount_paid.toLocaleString()}
//               </Text>
//             </View>
//           )}
//           {Boolean(content?.amount_in_words) && (
//             <View style={styles.summaryColumnRow}>
//               <Text style={styles.summaryLabel}>Amount in words</Text>
//               <Text style={styles.summaryValue}>{content?.amount_in_words}</Text>
//             </View>
//           )}
//           {Boolean(content?.tenant_name) && (
//             <View style={styles.summaryRow}>
//               <Text style={styles.summaryLabel}>Tenant</Text>
//               <Text style={styles.summaryValue}>{content?.tenant_name}</Text>
//             </View>
//           )}
//           {Boolean(issuedDocument.verification_hash) && (
//             <View style={styles.summaryColumnRow}>
//               <Text style={styles.summaryLabel}>Verification hash</Text>
//               <Text style={styles.summaryValueMono} numberOfLines={2}>
//                 {issuedDocument.verification_hash}
//               </Text>
//             </View>
//           )}
//         </View>

//         <View style={styles.successActions}>
//           <AppButton title="Done" onPress={handleDone} />
//           <AppButton
//             title="Issue another receipt"
//             variant="outline"
//             onPress={resetForAnother}
//           />
//         </View>
//       </ScrollView>
//     );
//   }

//   return (
//     <View style={styles.flex}>
//       <ScrollView
//         style={styles.flex}
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={styles.scrollContent}
//         keyboardShouldPersistTaps="handled"
//         keyboardDismissMode="on-drag"
//       >

//         {Boolean(submitError) && (
//           <View style={styles.errorBanner}>
//             <Ionicons name="alert-circle" size={18} color={C.error} />
//             <Text style={styles.errorBannerText}>{submitError}</Text>
//           </View>
//         )}

//         {/* Section 01: Receipt Mode & Tenancy / Property & Tenant */}
//         <LegalDocFormSection
//           number="01"
//           title={values.mode === 'tenancy' ? 'Tenancy selection' : 'Property & tenant details'}
//           description="Link to an active tenancy or enter offline details manually"
//         >
//           <View style={styles.segmentWrap}>
//             <TouchableOpacity
//               style={[styles.segment, values.mode === 'tenancy' && styles.segmentSelected]}
//               onPress={() => setMode('tenancy')}
//               activeOpacity={0.8}
//               accessibilityRole="radio"
//               accessibilityState={{ checked: values.mode === 'tenancy' }}
//             >
//               <Ionicons
//                 name="link-outline"
//                 size={15}
//                 color={values.mode === 'tenancy' ? C.green : C.muted}
//               />
//               <Text
//                 style={[
//                   styles.segmentText,
//                   values.mode === 'tenancy' && styles.segmentTextSelected,
//                 ]}
//               >
//                 Tenancy-linked
//               </Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={[styles.segment, values.mode === 'manual' && styles.segmentSelected]}
//               onPress={() => setMode('manual')}
//               activeOpacity={0.8}
//               accessibilityRole="radio"
//               accessibilityState={{ checked: values.mode === 'manual' }}
//             >
//               <Ionicons
//                 name="create-outline"
//                 size={15}
//                 color={values.mode === 'manual' ? C.green : C.muted}
//               />
//               <Text
//                 style={[
//                   styles.segmentText,
//                   values.mode === 'manual' && styles.segmentTextSelected,
//                 ]}
//               >
//                 Manual / offline
//               </Text>
//             </TouchableOpacity>
//           </View>

//           {values.mode === 'tenancy' ? (
//             <>
//               <Text style={styles.fieldCaption}>Active tenancy *</Text>

//               {!isLandlord ? (
//                 <View style={styles.stateBox}>
//                   <Text style={styles.stateBoxTitle}>
//                     Active tenancy roster unavailable for Agent role
//                   </Text>
//                   <Text style={styles.stateBoxText}>
//                     The current backend API exposes active tenancies (`GET /landlord/tenants`) for Landlord accounts only. Switch to Manual / offline mode to enter property, tenant, and rent period details directly.
//                   </Text>
//                   <TouchableOpacity
//                     style={styles.inlineLinkBtn}
//                     onPress={() => setMode('manual')}
//                   >
//                     <Text style={styles.inlineLinkText}>
//                       Switch to manual / offline mode →
//                     </Text>
//                   </TouchableOpacity>
//                 </View>
//               ) : isLoadingTenancies ? (
//                 <View style={styles.loadingRow}>
//                   <ActivityIndicator size="small" color={C.green} />
//                   <Text style={styles.loadingText}>Loading active tenancies...</Text>
//                 </View>
//               ) : isTenanciesError ? (
//                 <View style={styles.stateBox}>
//                   <Text style={styles.stateBoxTitle}>Unable to load tenancies</Text>
//                   <Text style={styles.stateBoxText}>
//                     {tenanciesErrorMessage || 'Failed to fetch active tenancies.'}
//                   </Text>
//                   <View style={styles.stateActionsRow}>
//                     <TouchableOpacity
//                       style={styles.inlineLinkBtn}
//                       onPress={() => refetchTenancies()}
//                     >
//                       <Text style={styles.inlineLinkText}>Retry</Text>
//                     </TouchableOpacity>
//                     <TouchableOpacity
//                       style={styles.inlineLinkBtn}
//                       onPress={() => setMode('manual')}
//                     >
//                       <Text style={styles.inlineLinkText}>Use manual / offline</Text>
//                     </TouchableOpacity>
//                   </View>
//                 </View>
//               ) : activeTenancies.length === 0 ? (
//                 <View style={styles.stateBox}>
//                   <Text style={styles.stateBoxTitle}>No active tenancies found</Text>
//                   <Text style={styles.stateBoxText}>
//                     You do not have any active platform tenancies yet. Use Manual / offline mode for off-platform tenants.
//                   </Text>
//                   <TouchableOpacity
//                     style={styles.inlineLinkBtn}
//                     onPress={() => setMode('manual')}
//                   >
//                     <Text style={styles.inlineLinkText}>
//                       Switch to manual / offline mode →
//                     </Text>
//                   </TouchableOpacity>
//                 </View>
//               ) : (
//                 <View style={styles.tenancyList}>
//                   {activeTenancies.map((item) => {
//                     const id = item.tenancy_id || item.id;
//                     const isSelected = values.tenancyId === id;
//                     return (
//                       <TouchableOpacity
//                         key={id}
//                         style={[
//                           styles.tenancyOptionCard,
//                           isSelected && styles.tenancyOptionCardActive,
//                         ]}
//                         onPress={() => selectTenancy(item)}
//                         activeOpacity={0.8}
//                       >
//                         <Ionicons
//                           name={isSelected ? 'radio-button-on' : 'radio-button-off'}
//                           size={19}
//                           color={isSelected ? C.green : C.subtle}
//                         />
//                         <View style={{ flex: 1 }}>
//                           <Text style={styles.tenancyOptionTitle}>
//                             {formatTenancyOptionLabel(item)}
//                           </Text>
//                           <Text style={styles.tenancyOptionMeta}>Tenancy ID: {id}</Text>
//                         </View>
//                       </TouchableOpacity>
//                     );
//                   })}
//                 </View>
//               )}

//               {Boolean(fieldErrors.tenancyId) && (
//                 <Text style={styles.inlineFieldError}>{fieldErrors.tenancyId}</Text>
//               )}

//               {selectedTenancy && (
//                 <View style={styles.selectedPreviewBox}>
//                   <Text style={styles.selectedPreviewText}>
//                     Backend will auto-fill property, landlord, tenant ({selectedTenancy.tenant_name}), and rent period from tenancy {selectedTenancy.tenancy_id || selectedTenancy.id}.
//                   </Text>
//                 </View>
//               )}
//             </>
//           ) : (
//             <>
//               {isLoadingProperties ? (
//                 <View style={styles.loadingRow}>
//                   <ActivityIndicator size="small" color={C.green} />
//                   <Text style={styles.loadingText}>Loading your properties...</Text>
//                 </View>
//               ) : availableProperties.length > 0 ? (
//                 <View>
//                   <Text style={styles.fieldCaption}>
//                     Quick-fill from your properties (optional)
//                   </Text>
//                   <ScrollView
//                     horizontal
//                     showsHorizontalScrollIndicator={false}
//                     contentContainerStyle={styles.chipsScroll}
//                   >
//                     {availableProperties.map((prop) => {
//                       const selected = values.propertyId === prop.id;
//                       return (
//                         <TouchableOpacity
//                           key={prop.id}
//                           style={[
//                             styles.quickPickChip,
//                             selected && styles.quickPickChipActive,
//                           ]}
//                           onPress={() => selectPropertyForManual(prop)}
//                         >
//                           <Text
//                             style={[
//                               styles.quickPickChipText,
//                               selected && styles.quickPickChipTextActive,
//                             ]}
//                             numberOfLines={1}
//                           >
//                             {prop.title || prop.location || prop.id}
//                           </Text>
//                         </TouchableOpacity>
//                       );
//                     })}
//                   </ScrollView>
//                 </View>
//               ) : null}

//               <AppInput
//                 label="Property ID *"
//                 value={values.propertyId}
//                 onChangeText={(t) => setField('propertyId', t)}
//                 placeholder="Select a property above or enter property ID"
//                 error={fieldErrors.propertyId}
//                 autoCapitalize="none"
//               />
//               <AppInput
//                 label="Rental property address *"
//                 value={values.rentalPropertyAddress}
//                 onChangeText={(t) => setField('rentalPropertyAddress', t)}
//                 placeholder="12 Admiralty Way, Lekki Phase 1, Lagos"
//                 error={fieldErrors.rentalPropertyAddress}
//               />

//               {knownRecipients.length > 0 && (
//                 <View>
//                   <Text style={styles.fieldCaption}>
//                     Quick-fill known tenant (optional)
//                   </Text>
//                   <ScrollView
//                     horizontal
//                     showsHorizontalScrollIndicator={false}
//                     contentContainerStyle={styles.chipsScroll}
//                   >
//                     {knownRecipients.map((opt) => {
//                       const selected = values.recipientTenantId === opt.tenantId;
//                       return (
//                         <TouchableOpacity
//                           key={opt.tenantId}
//                           style={[
//                             styles.quickPickChip,
//                             selected && styles.quickPickChipActive,
//                           ]}
//                           onPress={() => selectRecipientForManual(opt)}
//                         >
//                           <Text
//                             style={[
//                               styles.quickPickChipText,
//                               selected && styles.quickPickChipTextActive,
//                             ]}
//                           >
//                             {opt.tenantName} ({opt.sourceLabel})
//                           </Text>
//                         </TouchableOpacity>
//                       );
//                     })}
//                   </ScrollView>
//                 </View>
//               )}

//               <AppInput
//                 label="Recipient tenant ID *"
//                 value={values.recipientTenantId}
//                 onChangeText={(t) => setField('recipientTenantId', t)}
//                 placeholder="usr_... or UUID"
//                 error={fieldErrors.recipientTenantId}
//                 autoCapitalize="none"
//               />
//               <AppInput
//                 label="Tenant full name *"
//                 value={values.tenantName}
//                 onChangeText={(t) => setField('tenantName', t)}
//                 placeholder="Recipient’s full name"
//                 error={fieldErrors.tenantName}
//               />
//               <AppInput
//                 label="Landlord full name *"
//                 value={values.landlordName}
//                 onChangeText={(t) => setField('landlordName', t)}
//                 placeholder="Landlord’s full name"
//                 error={fieldErrors.landlordName}
//               />

//               <LegalDocHalfRow>
//                 <LegalDocHalf>
//                   <DatePickerField
//                     label="Period start *"
//                     value={values.periodStart}
//                     onChange={(d) => setField('periodStart', d)}
//                     placeholder="Select date"
//                     error={fieldErrors.periodStart}
//                   />
//                 </LegalDocHalf>
//                 <LegalDocHalf>
//                   <DatePickerField
//                     label="Period end *"
//                     value={values.periodEnd}
//                     onChange={(d) => setField('periodEnd', d)}
//                     minimumDate={parseIsoDateToLocal(values.periodStart)}
//                     placeholder="Select date"
//                     error={fieldErrors.periodEnd}
//                   />
//                 </LegalDocHalf>
//               </LegalDocHalfRow>

//               <TouchableOpacity
//                 style={styles.expandOptionalBtn}
//                 onPress={() => setShowOptionalPartyFields((v) => !v)}
//               >
//                 <Text style={styles.expandOptionalText}>
//                   {showOptionalPartyFields
//                     ? 'Hide optional party & contact fields'
//                     : 'Add optional tenant / landlord contact fields'}
//                 </Text>
//                 <Ionicons
//                   name={showOptionalPartyFields ? 'chevron-up' : 'chevron-down'}
//                   size={16}
//                   color={C.green}
//                 />
//               </TouchableOpacity>

//               {showOptionalPartyFields && (
//                 <View style={styles.optionalGroup}>
//                   <AppInput
//                     label="Tenant email (optional)"
//                     value={values.tenantEmail}
//                     onChangeText={(t) => setField('tenantEmail', t)}
//                     placeholder="tenant@example.com"
//                     keyboardType="email-address"
//                     autoCapitalize="none"
//                   />
//                   <AppInput
//                     label="Tenant phone (optional)"
//                     value={values.tenantPhone}
//                     onChangeText={(t) => setField('tenantPhone', t)}
//                     placeholder="+234"
//                     keyboardType="phone-pad"
//                   />
//                   <AppInput
//                     label="Landlord address (optional)"
//                     value={values.landlordAddress}
//                     onChangeText={(t) => setField('landlordAddress', t)}
//                     placeholder="Business or contact address"
//                   />
//                   <AppInput
//                     label="Landlord phone (optional)"
//                     value={values.landlordPhone}
//                     onChangeText={(t) => setField('landlordPhone', t)}
//                     placeholder="+234"
//                     keyboardType="phone-pad"
//                   />
//                   <AppInput
//                     label="Landlord email (optional)"
//                     value={values.landlordEmail}
//                     onChangeText={(t) => setField('landlordEmail', t)}
//                     placeholder="landlord@example.com"
//                     keyboardType="email-address"
//                     autoCapitalize="none"
//                   />
//                 </View>
//               )}
//             </>
//           )}
//         </LegalDocFormSection>

//         {/* Section 02: Payment Details */}
//         <LegalDocFormSection
//           number="02"
//           title="Payment details"
//           description="Amount paid, payment date and method"
//         >
//           <AppInput
//             label={
//               values.mode === 'manual'
//                 ? 'Amount paid (₦) *'
//                 : 'Amount paid (₦ optional — defaults to tenancy rent)'
//             }
//             value={values.amountPaid}
//             onChangeText={(t) => setField('amountPaid', t)}
//             placeholder="e.g. 2500000"
//             keyboardType="numeric"
//             error={fieldErrors.amountPaid}
//           />

//           <LegalDocHalfRow>
//             <LegalDocHalf>
//               <DatePickerField
//                 label="Payment date *"
//                 value={values.paymentDate}
//                 onChange={(d) => setField('paymentDate', d)}
//                 placeholder="Select date"
//                 error={fieldErrors.paymentDate}
//               />
//             </LegalDocHalf>
//             <LegalDocHalf>
//               <DatePickerField
//                 label="Due date (optional)"
//                 value={values.dueDate}
//                 onChange={(d) => setField('dueDate', d)}
//                 placeholder="Select date"
//                 allowClear
//                 error={fieldErrors.dueDate}
//               />
//             </LegalDocHalf>
//           </LegalDocHalfRow>

//           <Text style={styles.fieldCaption}>Payment method *</Text>
//           <View style={styles.chipWrap}>
//             {RENT_RECEIPT_PAYMENT_METHOD_OPTIONS.map((option) => {
//               const active = values.paymentMethod === option.value;
//               return (
//                 <TouchableOpacity
//                   key={option.value}
//                   style={[styles.pillChip, active && styles.pillChipSelected]}
//                   onPress={() => setField('paymentMethod', option.value)}
//                   accessibilityRole="radio"
//                   accessibilityState={{ checked: active }}
//                   activeOpacity={0.8}
//                 >
//                   <Text
//                     style={[
//                       styles.pillChipText,
//                       active && styles.pillChipTextSelected,
//                     ]}
//                   >
//                     {option.label}
//                   </Text>
//                 </TouchableOpacity>
//               );
//             })}
//           </View>
//           {Boolean(fieldErrors.paymentMethod) && (
//             <Text style={styles.inlineFieldError}>{fieldErrors.paymentMethod}</Text>
//           )}

//           {values.paymentMethod === 'other' && (
//             <AppInput
//               label="Specify payment method *"
//               value={values.paymentMethodOther}
//               onChangeText={(t) => setField('paymentMethodOther', t)}
//               placeholder="e.g. Mobile wallet / POS"
//               error={fieldErrors.paymentMethodOther}
//             />
//           )}
//         </LegalDocFormSection>

//         {/* Section 03: Allocation & Delivery */}
//         <LegalDocFormSection
//           number="03"
//           title="Allocation & delivery"
//           description="Reference details, balance and email request"
//         >
//           <Text style={styles.fieldCaption}>Amount applied to</Text>
//           <View style={styles.segmentWrap}>
//             {RENT_RECEIPT_AMOUNT_APPLIED_OPTIONS.map((option) => {
//               const active = values.amountAppliedTo === option.value;
//               return (
//                 <TouchableOpacity
//                   key={option.value}
//                   style={[styles.segment, active && styles.segmentSelected]}
//                   onPress={() => setField('amountAppliedTo', option.value)}
//                   accessibilityRole="radio"
//                   accessibilityState={{ checked: active }}
//                   activeOpacity={0.8}
//                 >
//                   <Text
//                     style={[
//                       styles.segmentText,
//                       active && styles.segmentTextSelected,
//                     ]}
//                   >
//                     {option.label}
//                   </Text>
//                 </TouchableOpacity>
//               );
//             })}
//           </View>

//           {values.amountAppliedTo === 'other' && (
//             <AppInput
//               label="Specify payment purpose *"
//               value={values.amountAppliedToOther}
//               onChangeText={(t) => setField('amountAppliedToOther', t)}
//               placeholder="e.g. Service charge arrears"
//               error={fieldErrors.amountAppliedToOther}
//             />
//           )}

//           <LegalDocHalfRow>
//             <LegalDocHalf>
//               <AppInput
//                 label="Payment reference"
//                 value={values.paymentReference}
//                 onChangeText={(t) => setField('paymentReference', t)}
//                 placeholder="e.g. TRF-2026-001"
//               />
//             </LegalDocHalf>
//             <LegalDocHalf>
//               <AppInput
//                 label="Outstanding balance"
//                 value={values.outstandingBalance}
//                 onChangeText={(t) => setField('outstandingBalance', t)}
//                 placeholder="0"
//                 keyboardType="numeric"
//                 error={fieldErrors.outstandingBalance}
//               />
//             </LegalDocHalf>
//           </LegalDocHalfRow>

//           <LegalDocHalfRow>
//             <LegalDocHalf>
//               <AppInput
//                 label="Unit number (optional)"
//                 value={values.unitNumber}
//                 onChangeText={(t) => setField('unitNumber', t)}
//                 placeholder="e.g. Flat 4B"
//               />
//             </LegalDocHalf>
//             <LegalDocHalf>
//               <AppInput
//                 label="Company name (optional)"
//                 value={values.companyName}
//                 onChangeText={(t) => setField('companyName', t)}
//                 placeholder="e.g. Smith Properties"
//               />
//             </LegalDocHalf>
//           </LegalDocHalfRow>

//           <View style={styles.switchRow}>
//             <View style={{ flex: 1, paddingRight: 12 }}>
//               <Text style={styles.switchLabel}>
//                 Request backend email copy to tenant
//               </Text>
//               <Text style={styles.switchHint}>
//                 Sends `send_email: {values.sendEmail ? 'true' : 'false'}` to the backend receipt service.
//               </Text>
//             </View>
//             <Switch
//               value={values.sendEmail}
//               onValueChange={(val) => setField('sendEmail', val)}
//               trackColor={{ false: '#D1D5DB', true: C.tint }}
//               thumbColor={values.sendEmail ? C.green : '#F9FAFB'}
//             />
//           </View>
//         </LegalDocFormSection>
//       </ScrollView>

//       <LegalDocFooter
//         hint="Review all details before issuing the receipt."
//         actionLabel={isSubmitting ? 'Issuing receipt...' : 'Issue rent receipt'}
//         onPress={handleSubmit}
//         loading={isSubmitting}
//         disabled={isSubmitting}
//       />
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   flex: { flex: 1 },
//   scrollContent: {
//     paddingHorizontal: 22,
//     paddingBottom: 42,
//   },
//   fieldCaption: {
//     fontFamily: 'P500',
//     fontSize: 12,
//     color: C.ink,
//     marginBottom: 2,
//   },
//   segmentWrap: {
//     flexDirection: 'row',
//     gap: 8,
//   },
//   segment: {
//     flex: 1,
//     flexDirection: 'row',
//     gap: 6,
//     paddingHorizontal: 10,
//     paddingVertical: 12,
//     alignItems: 'center',
//     justifyContent: 'center',
//     borderWidth: 1,
//     borderColor: C.line,
//     backgroundColor: C.paper,
//     borderRadius: 9,
//   },
//   segmentSelected: {
//     borderColor: C.green,
//     backgroundColor: C.tint,
//   },
//   segmentText: {
//     fontFamily: 'P500',
//     fontSize: 12,
//     color: C.muted,
//   },
//   segmentTextSelected: {
//     fontFamily: 'P600',
//     color: C.green,
//   },
//   chipWrap: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     gap: 8,
//   },
//   pillChip: {
//     paddingHorizontal: 13,
//     paddingVertical: 9,
//     borderWidth: 1,
//     borderColor: C.line,
//     backgroundColor: C.paper,
//     borderRadius: 9,
//   },
//   pillChipSelected: {
//     borderColor: C.green,
//     backgroundColor: C.tint,
//   },
//   pillChipText: {
//     fontFamily: 'P500',
//     fontSize: 12,
//     color: C.muted,
//   },
//   pillChipTextSelected: {
//     fontFamily: 'P600',
//     color: C.green,
//   },
//   errorBanner: {
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     gap: 8,
//     backgroundColor: C.errorBg,
//     borderWidth: 1,
//     borderColor: C.errorBorder,
//     borderRadius: 10,
//     padding: 12,
//     marginBottom: 14,
//   },
//   errorBannerText: {
//     fontFamily: 'P500',
//     fontSize: 12,
//     color: C.error,
//     flex: 1,
//     lineHeight: 17,
//   },
//   loadingRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//     paddingVertical: 10,
//   },
//   loadingText: {
//     fontFamily: 'P500',
//     fontSize: 12,
//     color: C.muted,
//   },
//   stateBox: {
//     backgroundColor: C.canvas,
//     borderWidth: 1,
//     borderColor: C.line,
//     borderRadius: 10,
//     padding: 12,
//     gap: 6,
//   },
//   stateBoxTitle: {
//     fontFamily: 'P600',
//     fontSize: 13,
//     color: C.ink,
//   },
//   stateBoxText: {
//     fontFamily: 'P400',
//     fontSize: 12,
//     color: C.muted,
//     lineHeight: 18,
//   },
//   stateActionsRow: {
//     flexDirection: 'row',
//     gap: 16,
//     marginTop: 4,
//   },
//   inlineLinkBtn: {
//     paddingVertical: 4,
//   },
//   inlineLinkText: {
//     fontFamily: 'P600',
//     fontSize: 12,
//     color: C.green,
//   },
//   tenancyList: {
//     gap: 8,
//   },
//   tenancyOptionCard: {
//     flexDirection: 'row',
//     alignItems: 'flex-start',
//     gap: 10,
//     padding: 12,
//     borderRadius: 10,
//     backgroundColor: C.paper,
//     borderWidth: 1,
//     borderColor: C.line,
//   },
//   tenancyOptionCardActive: {
//     backgroundColor: C.tint,
//     borderColor: C.green,
//   },
//   tenancyOptionTitle: {
//     fontFamily: 'P600',
//     fontSize: 13,
//     color: C.ink,
//   },
//   tenancyOptionMeta: {
//     fontFamily: 'P400',
//     fontSize: 11,
//     color: C.muted,
//     marginTop: 2,
//   },
//   selectedPreviewBox: {
//     backgroundColor: C.tint,
//     borderRadius: 10,
//     padding: 11,
//   },
//   selectedPreviewText: {
//     fontFamily: 'P500',
//     fontSize: 12,
//     color: C.green,
//     lineHeight: 17,
//   },
//   chipsScroll: {
//     gap: 8,
//     paddingVertical: 4,
//   },
//   quickPickChip: {
//     paddingHorizontal: 12,
//     paddingVertical: 7,
//     borderRadius: 9,
//     backgroundColor: C.paper,
//     borderWidth: 1,
//     borderColor: C.line,
//     maxWidth: 220,
//   },
//   quickPickChipActive: {
//     backgroundColor: C.tint,
//     borderColor: C.green,
//   },
//   quickPickChipText: {
//     fontFamily: 'P500',
//     fontSize: 12,
//     color: C.ink,
//   },
//   quickPickChipTextActive: {
//     fontFamily: 'P600',
//     color: C.green,
//   },
//   expandOptionalBtn: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingVertical: 10,
//     paddingHorizontal: 12,
//     borderRadius: 9,
//     backgroundColor: C.canvas,
//     borderWidth: 1,
//     borderColor: C.line,
//   },
//   expandOptionalText: {
//     fontFamily: 'P600',
//     fontSize: 12,
//     color: C.green,
//   },
//   optionalGroup: {
//     gap: 8,
//   },
//   inlineFieldError: {
//     fontFamily: 'P400',
//     fontSize: 12,
//     color: C.error,
//   },
//   switchRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingVertical: 12,
//     paddingHorizontal: 12,
//     borderRadius: 10,
//     backgroundColor: C.canvas,
//     borderWidth: 1,
//     borderColor: C.line,
//   },
//   switchLabel: {
//     fontFamily: 'P600',
//     fontSize: 13,
//     color: C.ink,
//   },
//   switchHint: {
//     fontFamily: 'P400',
//     fontSize: 11,
//     color: C.muted,
//     marginTop: 2,
//   },
//   successContainer: {
//     alignItems: 'center',
//     paddingHorizontal: 22,
//     paddingVertical: 32,
//     gap: 14,
//   },
//   successIconCircle: {
//     width: 72,
//     height: 72,
//     borderRadius: 36,
//     backgroundColor: C.tint,
//     alignItems: 'center',
//     justifyContent: 'center',
//   },
//   successTitle: {
//     fontFamily: 'P700',
//     fontSize: 22,
//     color: C.ink,
//   },
//   successSubtitle: {
//     fontFamily: 'P400',
//     fontSize: 13,
//     color: C.muted,
//     textAlign: 'center',
//     lineHeight: 20,
//   },
//   infoNoteBanner: {
//     width: '100%',
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 8,
//     backgroundColor: C.tint,
//     borderRadius: 10,
//     padding: 11,
//   },
//   infoNoteText: {
//     fontFamily: 'P500',
//     fontSize: 12,
//     color: C.green,
//     flex: 1,
//   },
//   receiptSummaryCard: {
//     width: '100%',
//     backgroundColor: C.canvas,
//     borderWidth: 1,
//     borderColor: C.line,
//     borderRadius: 12,
//     padding: 14,
//     gap: 10,
//   },
//   summaryRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     gap: 8,
//   },
//   summaryColumnRow: {
//     gap: 2,
//   },
//   summaryLabel: {
//     fontFamily: 'P500',
//     fontSize: 12,
//     color: C.muted,
//   },
//   summaryValue: {
//     fontFamily: 'P600',
//     fontSize: 13,
//     color: C.ink,
//   },
//   summaryValueHighlight: {
//     fontFamily: 'P700',
//     fontSize: 13,
//     color: C.green,
//   },
//   summaryValueMono: {
//     fontFamily: 'P500',
//     fontSize: 11,
//     color: C.ink,
//   },
//   statusPill: {
//     backgroundColor: C.tint,
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     borderRadius: 6,
//   },
//   statusPillText: {
//     fontFamily: 'P700',
//     fontSize: 10,
//     color: C.green,
//   },
//   successActions: {
//     width: '100%',
//     gap: 10,
//     marginTop: 6,
//   },
//   ineligibleContainer: {
//     flex: 1,
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingHorizontal: 28,
//     gap: 12,
//   },
//   ineligibleTitle: {
//     fontFamily: 'P600',
//     fontSize: 18,
//     color: C.ink,
//   },
//   ineligibleText: {
//     fontFamily: 'P400',
//     fontSize: 13,
//     color: C.muted,
//     textAlign: 'center',
//     lineHeight: 20,
//     marginBottom: 8,
//   },
// });



import {
  LegalDocFooter,
  LegalDocFormSection,
  LegalDocHalf,
  LegalDocHalfRow
} from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { AppButton } from '@/components/ui/app-button';
import { AppInput } from '@/components/ui/app-input';
import { DatePickerField, parseIsoDateToLocal } from '@/components/ui/date-picker-field';
import { useRentReceipt } from '@/hooks/useRentReceipt';
import {
  formatTenancyOptionLabel,
  RENT_RECEIPT_AMOUNT_APPLIED_OPTIONS,
  RENT_RECEIPT_PAYMENT_METHOD_OPTIONS,
} from '@/utils/rentReceiptForm';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface RentReceiptFormViewProps {
  onDone: () => void;
}

export function RentReceiptFormView({ onDone }: RentReceiptFormViewProps) {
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
  } = useRentReceipt(true);

  const [showOptionalPartyFields, setShowOptionalPartyFields] = useState(false);

  const handleDone = () => {
    if (issuedDocument) {
      dismissSuccess();
    }
    onDone();
  };

  if (!isEligibleRole) {
    return (
      <View style={styles.ineligibleContainer}>
        <Ionicons name="lock-closed-outline" size={38} color={C.error} />
        <Text style={styles.ineligibleTitle}>Landlord or Agent access required</Text>
        <Text style={styles.ineligibleText}>
          Receipts can only be issued from a landlord or agent account. Your current account is set to {accountType}.
        </Text>
        <AppButton title="Back to documents" onPress={handleDone} />
      </View>
    );
  }

  if (issuedDocument) {
    const content = issuedDocument.content;
    return (
      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.successContainer}
      >
        <View style={styles.successIconCircle}>
          <Ionicons name="checkmark" size={28} color={C.paper} />
        </View>
        <Text style={styles.successEyebrow}>DOCUMENT CREATED</Text>
        <Text style={styles.successTitle}>Rent receipt issued</Text>
        <Text style={styles.successSubtitle}>
          Your receipt has been created and saved to your document vault.
        </Text>

        {emailRequestedOnSuccess && (
          <View style={styles.infoNoteBanner}>
            <Ionicons name="mail-outline" size={16} color={C.green} />
            <Text style={styles.infoNoteText}>
              A request to email a copy to the tenant has been sent.
            </Text>
          </View>
        )}

        <View style={styles.receiptSummaryCard}>
          <Text style={styles.summaryHeading}>Receipt details</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Receipt number</Text>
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
              <Text style={styles.summaryLabel}>Amount paid</Text>
              <Text style={styles.summaryValue}>
                ₦{content.amount_paid.toLocaleString()}
              </Text>
            </View>
          )}
          {Boolean(content?.amount_in_words) && (
            <View style={styles.summaryColumnRow}>
              <Text style={styles.summaryLabel}>Amount in words</Text>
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
              <Text style={styles.summaryLabel}>Verification hash</Text>
              <Text style={styles.summaryValueMono} numberOfLines={2}>
                {issuedDocument.verification_hash}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.successActions}>
          <AppButton title="Done" onPress={handleDone} />
          <AppButton
            title="Issue another receipt"
            variant="outline"
            onPress={resetForAnother}
          />
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.flex}>
      <ScrollView
        style={styles.flex}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >

        {Boolean(submitError) && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={18} color={C.error} />
            <Text style={styles.errorBannerText}>{submitError}</Text>
          </View>
        )}

        <View style={styles.pageIntro}>
          <View style={styles.introTopline}>
            <Ionicons name="receipt-outline" size={16} color={C.green} />
            <Text style={styles.eyebrow}>RENT RECEIPT</Text>
          </View>
          <Text style={styles.pageTitle}>Issue a receipt</Text>
          <Text style={styles.pageDescription}>
            Record a rent payment and create a receipt for your tenant.
          </Text>
          <View style={styles.introDivider} />
          <View style={styles.formMetaRow}>
            <Ionicons name="shield-checkmark-outline" size={15} color={C.muted} />
            <Text style={styles.formMetaText}>Your receipt will be saved to Documents</Text>
          </View>
        </View>

        {/* Section 01: Receipt Mode & Tenancy / Property & Tenant */}
        <LegalDocFormSection
          number="01"
          title={values.mode === 'tenancy' ? 'Tenancy selection' : 'Property & tenant details'}
          description="Choose a tenancy on RENTA or enter the details yourself."
        >
          <View style={styles.segmentWrap}>
            <TouchableOpacity
              style={[styles.segment, values.mode === 'tenancy' && styles.segmentSelected]}
              onPress={() => setMode('tenancy')}
              activeOpacity={0.8}
              accessibilityRole="radio"
              accessibilityState={{ checked: values.mode === 'tenancy' }}
            >
              <Ionicons
                name="link-outline"
                size={15}
                color={values.mode === 'tenancy' ? C.green : C.muted}
              />
              <Text
                style={[
                  styles.segmentText,
                  values.mode === 'tenancy' && styles.segmentTextSelected,
                ]}
              >
                Existing tenancy
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.segment, values.mode === 'manual' && styles.segmentSelected]}
              onPress={() => setMode('manual')}
              activeOpacity={0.8}
              accessibilityRole="radio"
              accessibilityState={{ checked: values.mode === 'manual' }}
            >
              <Ionicons
                name="create-outline"
                size={15}
                color={values.mode === 'manual' ? C.green : C.muted}
              />
              <Text
                style={[
                  styles.segmentText,
                  values.mode === 'manual' && styles.segmentTextSelected,
                ]}
              >
                Enter manually
              </Text>
            </TouchableOpacity>
          </View>

          {values.mode === 'tenancy' ? (
            <>
              <Text style={styles.fieldCaption}>Active tenancy *</Text>

              {!isLandlord ? (
                <View style={styles.stateBox}>
                  <Text style={styles.stateBoxTitle}>
                    Your tenancies aren’t available here
                  </Text>
                  <Text style={styles.stateBoxText}>
                    Tenancy selection is available for landlord accounts. You can still create a receipt by entering the details manually.
                  </Text>
                  <TouchableOpacity
                    style={styles.inlineLinkBtn}
                    onPress={() => setMode('manual')}
                  >
                    <Text style={styles.inlineLinkText}>
                      Enter details manually
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : isLoadingTenancies ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color={C.green} />
                  <Text style={styles.loadingText}>Loading active tenancies...</Text>
                </View>
              ) : isTenanciesError ? (
                <View style={styles.stateBox}>
                  <Text style={styles.stateBoxTitle}>Unable to load tenancies</Text>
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
                      <Text style={styles.inlineLinkText}>Enter details manually</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : activeTenancies.length === 0 ? (
                <View style={styles.stateBox}>
                  <Text style={styles.stateBoxTitle}>No active tenancies found</Text>
                  <Text style={styles.stateBoxText}>
                    No active tenancies were found. You can enter your property and tenant details manually instead.
                  </Text>
                  <TouchableOpacity
                    style={styles.inlineLinkBtn}
                    onPress={() => setMode('manual')}
                  >
                    <Text style={styles.inlineLinkText}>
                      Enter details manually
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
                          size={19}
                          color={isSelected ? C.green : C.subtle}
                        />
                        <View style={{ flex: 1 }}>
                          <Text style={styles.tenancyOptionTitle}>
                            {formatTenancyOptionLabel(item)}
                          </Text>
                          <Text style={styles.tenancyOptionMeta}>Tenancy ID: {id}</Text>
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
                  <Ionicons name="checkmark-circle-outline" size={18} color={C.green} />
                  <Text style={styles.selectedPreviewText}>
                    {selectedTenancy.tenant_name}’s tenancy is selected. Property, tenant and rent period details will be filled automatically.
                  </Text>
                </View>
              )}
            </>
          ) : (
            <>
              {isLoadingProperties ? (
                <View style={styles.loadingRow}>
                  <ActivityIndicator size="small" color={C.green} />
                  <Text style={styles.loadingText}>Loading your properties...</Text>
                </View>
              ) : availableProperties.length > 0 ? (
                <View>
                  <Text style={styles.fieldCaption}>
                    Choose a saved property (optional)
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
                placeholder="Select above or enter the property ID"
                error={fieldErrors.propertyId}
                autoCapitalize="none"
              />
              <AppInput
                label="Rental property address *"
                value={values.rentalPropertyAddress}
                onChangeText={(t) => setField('rentalPropertyAddress', t)}
                placeholder="12 Admiralty Way, Lekki Phase 1, Lagos"
                error={fieldErrors.rentalPropertyAddress}
              />

              {knownRecipients.length > 0 && (
                <View>
                  <Text style={styles.fieldCaption}>
                    Choose a saved tenant (optional)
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
                label="Recipient tenant ID *"
                value={values.recipientTenantId}
                onChangeText={(t) => setField('recipientTenantId', t)}
                placeholder="Select above or enter the tenant ID"
                error={fieldErrors.recipientTenantId}
                autoCapitalize="none"
              />
              <AppInput
                label="Tenant full name *"
                value={values.tenantName}
                onChangeText={(t) => setField('tenantName', t)}
                placeholder="Recipient’s full name"
                error={fieldErrors.tenantName}
              />
              <AppInput
                label="Landlord full name *"
                value={values.landlordName}
                onChangeText={(t) => setField('landlordName', t)}
                placeholder="Landlord’s full name"
                error={fieldErrors.landlordName}
              />

              <LegalDocHalfRow>
                <LegalDocHalf>
                  <DatePickerField
                    label="Period start *"
                    value={values.periodStart}
                    onChange={(d) => setField('periodStart', d)}
                    placeholder="Select date"
                    error={fieldErrors.periodStart}
                  />
                </LegalDocHalf>
                <LegalDocHalf>
                  <DatePickerField
                    label="Period end *"
                    value={values.periodEnd}
                    onChange={(d) => setField('periodEnd', d)}
                    minimumDate={parseIsoDateToLocal(values.periodStart)}
                    placeholder="Select date"
                    error={fieldErrors.periodEnd}
                  />
                </LegalDocHalf>
              </LegalDocHalfRow>

              <TouchableOpacity
                style={styles.expandOptionalBtn}
                onPress={() => setShowOptionalPartyFields((v) => !v)}
              >
                <Text style={styles.expandOptionalText}>
                  {showOptionalPartyFields
                    ? 'Hide contact information'
                    : 'Add contact information (optional)'}
                </Text>
                <Ionicons
                  name={showOptionalPartyFields ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={C.green}
                />
              </TouchableOpacity>

              {showOptionalPartyFields && (
                <View style={styles.optionalGroup}>
                  <AppInput
                    label="Tenant email (optional)"
                    value={values.tenantEmail}
                    onChangeText={(t) => setField('tenantEmail', t)}
                    placeholder="tenant@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                  <AppInput
                    label="Tenant phone (optional)"
                    value={values.tenantPhone}
                    onChangeText={(t) => setField('tenantPhone', t)}
                    placeholder="+234"
                    keyboardType="phone-pad"
                  />
                  <AppInput
                    label="Landlord address (optional)"
                    value={values.landlordAddress}
                    onChangeText={(t) => setField('landlordAddress', t)}
                    placeholder="Business or contact address"
                  />
                  <AppInput
                    label="Landlord phone (optional)"
                    value={values.landlordPhone}
                    onChangeText={(t) => setField('landlordPhone', t)}
                    placeholder="+234"
                    keyboardType="phone-pad"
                  />
                  <AppInput
                    label="Landlord email (optional)"
                    value={values.landlordEmail}
                    onChangeText={(t) => setField('landlordEmail', t)}
                    placeholder="landlord@example.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              )}
            </>
          )}
        </LegalDocFormSection>

        {/* Section 02: Payment Details */}
        <LegalDocFormSection
          number="02"
          title="Payment details"
          description="Enter the payment information as received."
        >
          <AppInput
            label={
              values.mode === 'manual'
                ? 'Amount paid (₦) *'
                : 'Amount paid (₦, optional)'
            }
            value={values.amountPaid}
            onChangeText={(t) => setField('amountPaid', t)}
            placeholder="e.g. 2500000"
            keyboardType="numeric"
            error={fieldErrors.amountPaid}
          />

          <LegalDocHalfRow>
            <LegalDocHalf>
              <DatePickerField
                label="Payment date *"
                value={values.paymentDate}
                onChange={(d) => setField('paymentDate', d)}
                placeholder="Select date"
                error={fieldErrors.paymentDate}
              />
            </LegalDocHalf>
            <LegalDocHalf>
              <DatePickerField
                label="Due date (optional)"
                value={values.dueDate}
                onChange={(d) => setField('dueDate', d)}
                placeholder="Select date"
                allowClear
                error={fieldErrors.dueDate}
              />
            </LegalDocHalf>
          </LegalDocHalfRow>

          <Text style={styles.fieldCaption}>Payment method *</Text>
          <View style={styles.chipWrap}>
            {RENT_RECEIPT_PAYMENT_METHOD_OPTIONS.map((option) => {
              const active = values.paymentMethod === option.value;
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.pillChip, active && styles.pillChipSelected]}
                  onPress={() => setField('paymentMethod', option.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.pillChipText,
                      active && styles.pillChipTextSelected,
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
              label="Specify payment method *"
              value={values.paymentMethodOther}
              onChangeText={(t) => setField('paymentMethodOther', t)}
              placeholder="e.g. Mobile wallet / POS"
              error={fieldErrors.paymentMethodOther}
            />
          )}
        </LegalDocFormSection>

        {/* Section 03: Allocation & Delivery */}
        <LegalDocFormSection
          number="03"
          title="Allocation & delivery"
          description="Add a reference, balance or email copy if needed."
        >
          <Text style={styles.fieldCaption}>Amount applied to</Text>
          <View style={styles.segmentWrap}>
            {RENT_RECEIPT_AMOUNT_APPLIED_OPTIONS.map((option) => {
              const active = values.amountAppliedTo === option.value;
              return (
                <TouchableOpacity
                  key={option.value}
                  style={[styles.segment, active && styles.segmentSelected]}
                  onPress={() => setField('amountAppliedTo', option.value)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.segmentText,
                      active && styles.segmentTextSelected,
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
              label="Specify payment purpose *"
              value={values.amountAppliedToOther}
              onChangeText={(t) => setField('amountAppliedToOther', t)}
              placeholder="e.g. Service charge arrears"
              error={fieldErrors.amountAppliedToOther}
            />
          )}

          <LegalDocHalfRow>
            <LegalDocHalf>
              <AppInput
                label="Payment reference"
                value={values.paymentReference}
                onChangeText={(t) => setField('paymentReference', t)}
                placeholder="e.g. TRF-2026-001"
              />
            </LegalDocHalf>
            <LegalDocHalf>
              <AppInput
                label="Outstanding balance"
                value={values.outstandingBalance}
                onChangeText={(t) => setField('outstandingBalance', t)}
                placeholder="0"
                keyboardType="numeric"
                error={fieldErrors.outstandingBalance}
              />
            </LegalDocHalf>
          </LegalDocHalfRow>

          <LegalDocHalfRow>
            <LegalDocHalf>
              <AppInput
                label="Unit number (optional)"
                value={values.unitNumber}
                onChangeText={(t) => setField('unitNumber', t)}
                placeholder="e.g. Flat 4B"
              />
            </LegalDocHalf>
            <LegalDocHalf>
              <AppInput
                label="Company name (optional)"
                value={values.companyName}
                onChangeText={(t) => setField('companyName', t)}
                placeholder="e.g. Smith Properties"
              />
            </LegalDocHalf>
          </LegalDocHalfRow>

          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text style={styles.switchLabel}>
                Email a copy to the tenant
              </Text>
              <Text style={styles.switchHint}>
                Request delivery by email after the receipt is issued.
              </Text>
            </View>
            <Switch
              value={values.sendEmail}
              onValueChange={(val) => setField('sendEmail', val)}
              trackColor={{ false: '#D1D5DB', true: C.tint }}
              thumbColor={values.sendEmail ? C.green : '#F9FAFB'}
            />
          </View>
        </LegalDocFormSection>
      </ScrollView>

      <LegalDocFooter
        hint="Please check the payment details before issuing."
        actionLabel={isSubmitting ? 'Issuing receipt...' : 'Issue rent receipt'}
        onPress={handleSubmit}
        loading={isSubmitting}
        disabled={isSubmitting}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.paper },
  scrollContent: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 44 },
  pageIntro: { paddingTop: 12, paddingBottom: 24 },
  introTopline: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 17 },
  eyebrow: { fontFamily: 'P600', fontSize: 10, letterSpacing: 1.65, color: C.green },
  pageTitle: { fontFamily: 'P700', fontSize: 27, lineHeight: 34, color: C.ink, letterSpacing: -0.6 },
  pageDescription: { fontFamily: 'P400', fontSize: 13, lineHeight: 21, color: C.muted, marginTop: 8, maxWidth: 310 },
  introDivider: { height: StyleSheet.hairlineWidth, backgroundColor: C.line, marginTop: 22, marginBottom: 14 },
  formMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  formMetaText: { fontFamily: 'P400', fontSize: 11, color: C.muted },
  fieldCaption: { fontFamily: 'P600', fontSize: 12, color: C.ink, marginBottom: 9 },
  segmentWrap: { flexDirection: 'row', gap: 9, marginBottom: 5 },
  segment: { flex: 1, minHeight: 46, flexDirection: 'row', gap: 7, paddingHorizontal: 10, paddingVertical: 11, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.line, backgroundColor: C.paper, borderRadius: 11 },
  segmentSelected: { borderColor: C.green, backgroundColor: C.tint },
  segmentText: { fontFamily: 'P500', fontSize: 12, color: C.muted, textAlign: 'center' },
  segmentTextSelected: { fontFamily: 'P600', color: C.green },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 2 },
  pillChip: { minHeight: 40, paddingHorizontal: 15, paddingVertical: 10, justifyContent: 'center', borderWidth: 1, borderColor: C.line, backgroundColor: C.paper, borderRadius: 10 },
  pillChipSelected: { borderColor: C.green, backgroundColor: C.tint },
  pillChipText: { fontFamily: 'P500', fontSize: 12, color: C.muted },
  pillChipTextSelected: { fontFamily: 'P600', color: C.green },
  errorBanner: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: C.errorBg, borderLeftWidth: 3, borderLeftColor: C.error, borderRadius: 8, padding: 15, marginBottom: 19 },
  errorBannerText: { fontFamily: 'P500', fontSize: 12, color: C.error, flex: 1, lineHeight: 19 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 22 },
  loadingText: { fontFamily: 'P400', fontSize: 12, color: C.muted },
  stateBox: { borderWidth: 1, borderColor: C.line, borderRadius: 11, padding: 17, gap: 9, backgroundColor: C.canvas },
  stateBoxTitle: { fontFamily: 'P600', fontSize: 13, lineHeight: 20, color: C.ink },
  stateBoxText: { fontFamily: 'P400', fontSize: 12, color: C.muted, lineHeight: 20 },
  stateActionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 18, marginTop: 6 },
  inlineLinkBtn: { paddingVertical: 7, alignSelf: 'flex-start' },
  inlineLinkText: { fontFamily: 'P600', fontSize: 12, color: C.green },
  tenancyList: { gap: 9 },
  tenancyOptionCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 15, paddingVertical: 16, minHeight: 66, borderRadius: 11, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line },
  tenancyOptionCardActive: { backgroundColor: C.tint, borderColor: C.green },
  tenancyOptionTitle: { fontFamily: 'P600', fontSize: 13, lineHeight: 19, color: C.ink },
  tenancyOptionMeta: { fontFamily: 'P400', fontSize: 11, color: C.muted, marginTop: 5 },
  selectedPreviewBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, backgroundColor: C.tint, borderRadius: 10, padding: 14, marginTop: 11 },
  selectedPreviewText: { fontFamily: 'P400', fontSize: 12, color: C.green, lineHeight: 19, flex: 1 },
  chipsScroll: { gap: 9, paddingVertical: 7 },
  quickPickChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 9, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, maxWidth: 230, minHeight: 39, justifyContent: 'center' },
  quickPickChipActive: { backgroundColor: C.tint, borderColor: C.green },
  quickPickChipText: { fontFamily: 'P500', fontSize: 12, color: C.ink },
  quickPickChipTextActive: { fontFamily: 'P600', color: C.green },
  expandOptionalBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, paddingHorizontal: 0, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line, marginTop: 5 },
  expandOptionalText: { fontFamily: 'P600', fontSize: 12, color: C.green, flex: 1, marginRight: 10 },
  optionalGroup: { gap: 9, paddingTop: 15 },
  inlineFieldError: { fontFamily: 'P400', fontSize: 12, color: C.error, marginTop: 5 },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 18, paddingHorizontal: 0, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.line, marginTop: 12 },
  switchLabel: { fontFamily: 'P600', fontSize: 13, color: C.ink, lineHeight: 19 },
  switchHint: { fontFamily: 'P400', fontSize: 11, color: C.muted, marginTop: 5, lineHeight: 17 },
  successContainer: { alignItems: 'flex-start', paddingHorizontal: 22, paddingTop: 45, paddingBottom: 55 },
  successIconCircle: { width: 54, height: 54, borderRadius: 27, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', marginBottom: 21 },
  successEyebrow: { fontFamily: 'P600', fontSize: 10, letterSpacing: 1.6, color: C.green, marginBottom: 9 },
  successTitle: { fontFamily: 'P700', fontSize: 26, letterSpacing: -0.5, color: C.ink, lineHeight: 33 },
  successSubtitle: { fontFamily: 'P400', fontSize: 13, color: C.muted, textAlign: 'left', lineHeight: 21, marginTop: 9, marginBottom: 18 },
  infoNoteBanner: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.tint, borderRadius: 9, padding: 14, marginBottom: 19 },
  infoNoteText: { fontFamily: 'P400', fontSize: 12, color: C.green, flex: 1, lineHeight: 19 },
  receiptSummaryCard: { width: '100%', borderTopWidth: 1, borderBottomWidth: 1, borderColor: C.line, paddingVertical: 18, marginTop: 7, gap: 16 },
  summaryHeading: { fontFamily: 'P600', fontSize: 15, color: C.ink, marginBottom: 6 },
  summaryRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 14 },
  summaryColumnRow: { gap: 7 },
  summaryLabel: { fontFamily: 'P400', fontSize: 12, color: C.muted, flexShrink: 1 },
  summaryValue: { fontFamily: 'P600', fontSize: 12, color: C.ink, flexShrink: 1, textAlign: 'right' },
  summaryValueHighlight: { fontFamily: 'P700', fontSize: 13, color: C.green, flexShrink: 1, textAlign: 'right' },
  summaryValueMono: { fontFamily: 'P500', fontSize: 11, color: C.ink, flexShrink: 1, textAlign: 'right' },
  statusPill: { borderWidth: 1, borderColor: C.line, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 6 },
  statusPillText: { fontFamily: 'P600', fontSize: 10, color: C.green },
  successActions: { width: '100%', gap: 11, marginTop: 31 },
  ineligibleContainer: { flex: 1, backgroundColor: C.paper, alignItems: 'flex-start', justifyContent: 'center', paddingHorizontal: 28, gap: 15 },
  ineligibleTitle: { fontFamily: 'P700', fontSize: 23, lineHeight: 30, color: C.ink },
  ineligibleText: { fontFamily: 'P400', fontSize: 13, color: C.muted, textAlign: 'left', lineHeight: 21, marginBottom: 12 },
});


