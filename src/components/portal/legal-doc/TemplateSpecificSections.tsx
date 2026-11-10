import {
  LegalDocFormSection,
  LegalDocHalf,
  LegalDocHalfRow,
} from '@/components/portal/legal-doc/LegalDocLayout';
import { LEGAL_DOC_COLORS as C } from '@/components/portal/legal-doc/theme';
import { AppInput } from '@/components/ui/app-input';
import { DatePickerField, parseIsoDateToLocal } from '@/components/ui/date-picker-field';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export const NOTICE_DURATIONS = ['7 Days', '30 Days', '6 Months'] as const;
export type NoticeDuration = (typeof NOTICE_DURATIONS)[number];

export function AgreementTermsSection({
  rentAmount,
  onChangeRentAmount,
  cautionDeposit,
  onChangeCautionDeposit,
  leaseStart,
  onChangeLeaseStart,
  leaseEnd,
  onChangeLeaseEnd,
  landlordSignature,
  onChangeLandlordSignature,
  tenantSignature,
  onChangeTenantSignature,
}: {
  rentAmount: string;
  onChangeRentAmount: (val: string) => void;
  cautionDeposit: string;
  onChangeCautionDeposit: (val: string) => void;
  leaseStart: string;
  onChangeLeaseStart: (val: string) => void;
  leaseEnd: string;
  onChangeLeaseEnd: (val: string) => void;
  landlordSignature: string;
  onChangeLandlordSignature: (val: string) => void;
  tenantSignature: string;
  onChangeTenantSignature: (val: string) => void;
}) {
  return (
    <LegalDocFormSection
      number="04"
      title="Agreement terms"
      description="Rent, lease period and signatures"
    >
      <LegalDocHalfRow>
        <LegalDocHalf>
          <AppInput
            label="Annual rent"
            value={rentAmount}
            onChangeText={onChangeRentAmount}
            placeholder="₦2,500,000"
          />
        </LegalDocHalf>
        <LegalDocHalf>
          <AppInput
            label="Caution deposit"
            value={cautionDeposit}
            onChangeText={onChangeCautionDeposit}
            placeholder="₦250,000"
          />
        </LegalDocHalf>
      </LegalDocHalfRow>
      <LegalDocHalfRow>
        <LegalDocHalf>
          <DatePickerField
            label="Lease start"
            value={leaseStart}
            onChange={onChangeLeaseStart}
            placeholder="Select date"
          />
        </LegalDocHalf>
        <LegalDocHalf>
          <DatePickerField
            label="Lease end"
            value={leaseEnd}
            onChange={onChangeLeaseEnd}
            minimumDate={parseIsoDateToLocal(leaseStart)}
            placeholder="Select date"
          />
        </LegalDocHalf>
      </LegalDocHalfRow>
      <AppInput
        label="Landlord signature status"
        value={landlordSignature}
        onChangeText={onChangeLandlordSignature}
        placeholder="e.g. Pending signature"
      />
      <AppInput
        label="Tenant signature status"
        value={tenantSignature}
        onChangeText={onChangeTenantSignature}
        placeholder="e.g. Pending signature"
      />
    </LegalDocFormSection>
  );
}

export function NoticeDetailsSection({
  noticeDuration,
  onSelectNoticeDuration,
  quitReason,
  onChangeQuitReason,
}: {
  noticeDuration: NoticeDuration;
  onSelectNoticeDuration: (val: NoticeDuration) => void;
  quitReason: string;
  onChangeQuitReason: (val: string) => void;
}) {
  return (
    <LegalDocFormSection
      number="04"
      title="Notice details"
      description="Confirm the applicable notice period before serving"
    >
      <Text style={styles.fieldCaption}>Notice period</Text>
      <View style={styles.segmentWrap}>
        {NOTICE_DURATIONS.map((duration) => {
          const selected = noticeDuration === duration;
          return (
            <TouchableOpacity
              key={duration}
              style={[styles.segment, selected && styles.segmentSelected]}
              onPress={() => onSelectNoticeDuration(duration)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              activeOpacity={0.8}
            >
              <Text
                style={[styles.segmentText, selected && styles.segmentTextSelected]}
              >
                {duration}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <AppInput
        label="Reason for notice"
        value={quitReason}
        onChangeText={onChangeQuitReason}
        placeholder="State the reason, if applicable"
      />
      <Text style={styles.helperText}>
        Notice requirements depend on the tenancy and applicable law. These options do not determine legal validity.
      </Text>
    </LegalDocFormSection>
  );
}

export function GuarantorDetailsSection({
  guarantorName,
  onChangeGuarantorName,
  guarantorPhone,
  onChangeGuarantorPhone,
  guarantorEmployer,
  onChangeGuarantorEmployer,
  guarantorRelationship,
  onChangeGuarantorRelationship,
}: {
  guarantorName: string;
  onChangeGuarantorName: (val: string) => void;
  guarantorPhone: string;
  onChangeGuarantorPhone: (val: string) => void;
  guarantorEmployer: string;
  onChangeGuarantorEmployer: (val: string) => void;
  guarantorRelationship: string;
  onChangeGuarantorRelationship: (val: string) => void;
}) {
  return (
    <LegalDocFormSection
      number="04"
      title="Guarantor details"
      description="Person providing the undertaking"
    >
      <AppInput
        label="Full name"
        value={guarantorName}
        onChangeText={onChangeGuarantorName}
        placeholder="Guarantor’s full name"
      />
      <AppInput
        label="Phone number"
        value={guarantorPhone}
        onChangeText={onChangeGuarantorPhone}
        keyboardType="phone-pad"
        placeholder="+234"
      />
      <AppInput
        label="Employer or business"
        value={guarantorEmployer}
        onChangeText={onChangeGuarantorEmployer}
        placeholder="Company or occupation"
      />
      <AppInput
        label="Relationship to tenant"
        value={guarantorRelationship}
        onChangeText={onChangeGuarantorRelationship}
        placeholder="e.g. Employer"
      />
    </LegalDocFormSection>
  );
}

export function PaymentDemandDetailsSection({
  billType,
  onChangeBillType,
  overdueAmount,
  onChangeOverdueAmount,
  lateFee,
  onChangeLateFee,
  overdueDays,
  onChangeOverdueDays,
}: {
  billType: string;
  onChangeBillType: (val: string) => void;
  overdueAmount: string;
  onChangeOverdueAmount: (val: string) => void;
  lateFee: string;
  onChangeLateFee: (val: string) => void;
  overdueDays: string;
  onChangeOverdueDays: (val: string) => void;
}) {
  return (
    <LegalDocFormSection
      number="04"
      title="Payment details"
      description="Outstanding balance and charges"
    >
      <AppInput
        label="Bill description"
        value={billType}
        onChangeText={onChangeBillType}
        placeholder="Annual rent / service charge"
      />
      <LegalDocHalfRow>
        <LegalDocHalf>
          <AppInput
            label="Overdue amount"
            value={overdueAmount}
            onChangeText={onChangeOverdueAmount}
            placeholder="₦0"
          />
        </LegalDocHalf>
        <LegalDocHalf>
          <AppInput
            label="Late fee"
            value={lateFee}
            onChangeText={onChangeLateFee}
            placeholder="₦0"
          />
        </LegalDocHalf>
      </LegalDocHalfRow>
      <AppInput
        label="Overdue period"
        value={overdueDays}
        onChangeText={onChangeOverdueDays}
        placeholder="e.g. 14 days"
      />
    </LegalDocFormSection>
  );
}

export function MoveOutDetailsSection({
  vacateDate,
  onChangeVacateDate,
  vacateReason,
  onChangeVacateReason,
  keyReturnMethod,
  onChangeKeyReturnMethod,
  forwardingAddress,
  onChangeForwardingAddress,
}: {
  vacateDate: string;
  onChangeVacateDate: (val: string) => void;
  vacateReason: string;
  onChangeVacateReason: (val: string) => void;
  keyReturnMethod: string;
  onChangeKeyReturnMethod: (val: string) => void;
  forwardingAddress: string;
  onChangeForwardingAddress: (val: string) => void;
}) {
  return (
    <LegalDocFormSection
      number="04"
      title="Move-out details"
      description="Handover arrangements"
    >
      <DatePickerField
        label="Intended move-out date"
        value={vacateDate}
        onChange={onChangeVacateDate}
        placeholder="Select date"
      />
      <AppInput
        label="Reason for leaving"
        value={vacateReason}
        onChangeText={onChangeVacateReason}
        placeholder="Optional reason"
      />
      <AppInput
        label="Key return method"
        value={keyReturnMethod}
        onChangeText={onChangeKeyReturnMethod}
        placeholder="e.g. In-person handover"
      />
      <AppInput
        label="Forwarding address"
        value={forwardingAddress}
        onChangeText={onChangeForwardingAddress}
        placeholder="New contact address"
      />
    </LegalDocFormSection>
  );
}

const styles = StyleSheet.create({
  fieldCaption: {
    fontFamily: 'P500',
    fontSize: 12,
    color: C.ink,
    marginBottom: 2,
  },
  segmentWrap: {
    flexDirection: 'row',
    gap: 8,
  },
  segment: {
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.paper,
    borderRadius: 9,
  },
  segmentSelected: {
    borderColor: C.green,
    backgroundColor: C.tint,
  },
  segmentText: {
    fontFamily: 'P500',
    fontSize: 12,
    color: C.muted,
  },
  segmentTextSelected: {
    fontFamily: 'P600',
    color: C.green,
  },
  helperText: {
    fontFamily: 'P400',
    fontSize: 11,
    lineHeight: 17,
    color: C.muted,
  },
});

