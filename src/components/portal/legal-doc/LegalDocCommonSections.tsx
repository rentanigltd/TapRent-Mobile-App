import {
  LegalDocFormSection,
  LegalDocHalf,
  LegalDocHalfRow,
} from '@/components/portal/legal-doc/LegalDocLayout';
import { AppInput } from '@/components/ui/app-input';
import { DatePickerField } from '@/components/ui/date-picker-field';
import { LocationPicker } from '@/components/ui/location-picker';
import React from 'react';

export function PropertyLocationSection({
  stateName,
  lga,
  statesList,
  lgasList,
  isLoadingStates,
  isLoadingLgas,
  onSelectState,
  onSelectLga,
  city,
  onChangeCity,
}: {
  stateName: string;
  lga: string;
  statesList: string[];
  lgasList: string[];
  isLoadingStates: boolean;
  isLoadingLgas: boolean;
  onSelectState: (val: string) => void;
  onSelectLga: (val: string) => void;
  city: string;
  onChangeCity: (val: string) => void;
}) {
  return (
    <LegalDocFormSection
      number="01"
      title="Property location"
      description="Where the document applies"
    >
      <LegalDocHalfRow>
        <LegalDocHalf>
          <LocationPicker
            label="State"
            value={stateName}
            placeholder="Select state"
            options={statesList}
            isLoading={isLoadingStates}
            onSelect={onSelectState}
          />
        </LegalDocHalf>
        <LegalDocHalf>
          <LocationPicker
            label="Local government"
            value={lga}
            placeholder="Select LGA"
            options={lgasList}
            isLoading={isLoadingLgas}
            onSelect={onSelectLga}
          />
        </LegalDocHalf>
      </LegalDocHalfRow>
      <AppInput
        label="City or town"
        value={city}
        onChangeText={onChangeCity}
        placeholder="e.g. Ikeja"
      />
    </LegalDocFormSection>
  );
}

export function RecipientDetailsSection({
  recipientName,
  onChangeRecipientName,
  recipientAddress,
  onChangeRecipientAddress,
  recipientPhone,
  onChangeRecipientPhone,
}: {
  recipientName: string;
  onChangeRecipientName: (val: string) => void;
  recipientAddress: string;
  onChangeRecipientAddress: (val: string) => void;
  recipientPhone: string;
  onChangeRecipientPhone: (val: string) => void;
}) {
  return (
    <LegalDocFormSection
      number="02"
      title="Recipient"
      description="Person receiving the document"
    >
      <AppInput
        label="Full name"
        value={recipientName}
        onChangeText={onChangeRecipientName}
        placeholder="Recipient’s full name"
      />
      <AppInput
        label="Address"
        value={recipientAddress}
        onChangeText={onChangeRecipientAddress}
        placeholder="Street, building and unit"
      />
      <AppInput
        label="Phone number"
        value={recipientPhone}
        onChangeText={onChangeRecipientPhone}
        keyboardType="phone-pad"
        placeholder="+234"
      />
    </LegalDocFormSection>
  );
}

export function PreparerDetailsSection({
  preparerName,
  onChangePreparerName,
  preparerAddress,
  onChangePreparerAddress,
  preparerPhone,
  onChangePreparerPhone,
}: {
  preparerName: string;
  onChangePreparerName: (val: string) => void;
  preparerAddress: string;
  onChangePreparerAddress: (val: string) => void;
  preparerPhone: string;
  onChangePreparerPhone: (val: string) => void;
}) {
  return (
    <LegalDocFormSection
      number="03"
      title="Prepared by"
      description="Landlord, property manager or authorised agent"
    >
      <AppInput
        label="Name or company"
        value={preparerName}
        onChangeText={onChangePreparerName}
        placeholder="Full name or registered company"
      />
      <AppInput
        label="Address"
        value={preparerAddress}
        onChangeText={onChangePreparerAddress}
        placeholder="Business or contact address"
      />
      <AppInput
        label="Phone number"
        value={preparerPhone}
        onChangeText={onChangePreparerPhone}
        keyboardType="phone-pad"
        placeholder="+234"
      />
    </LegalDocFormSection>
  );
}

export function FinalDetailsSection({
  sectionNumber,
  effectiveDate,
  onChangeEffectiveDate,
  notes,
  onChangeNotes,
}: {
  sectionNumber: string;
  effectiveDate: string;
  onChangeEffectiveDate: (val: string) => void;
  notes: string;
  onChangeNotes: (val: string) => void;
}) {
  return (
    <LegalDocFormSection
      number={sectionNumber}
      title="Final details"
      description="Date and any additional information"
    >
      <DatePickerField
        label="Effective date"
        value={effectiveDate}
        onChange={onChangeEffectiveDate}
        placeholder="Select date"
      />
      <AppInput
        label="Additional notes (optional)"
        value={notes}
        onChangeText={onChangeNotes}
        placeholder="Add any relevant details"
        multiline
        numberOfLines={3}
      />
    </LegalDocFormSection>
  );
}

