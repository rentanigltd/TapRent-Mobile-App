import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { LocationPicker } from '@/components/ui/location-picker';
import { Palette, SpacingScale, Typography } from '@/constants/theme';

interface StepOneLocationFormProps {
  category: string;
  setCategory: (val: string) => void;
  city: string;
  setCity: (val: string) => void;
  area: string;
  setArea: (val: string) => void;
  street: string;
  setStreet: (val: string) => void;
  nearestBusStop: string;
  setNearestBusStop: (val: string) => void;
  houseNumber: string;
  setHouseNumber: (val: string) => void;
  stateName: string;
  statesList: any[];
  isLoadingStates: boolean;
  handleStateSelect: (state: any) => void;
  lga: string;
  lgasList: any[];
  isLoadingLgas: boolean;
  setLga: (lga: any) => void;
  onNextStep: () => void;
}

const PROPERTY_CATEGORIES = [
  'Self-contain',
  'Flat / Apartment',
  'Duplex',
  'Bungalow',
  'Commercial Space',
  'Office',
  'Land / Plot',
  'Terraced House',
  'Shortlet',
];

export function StepOneLocationForm({
  category,
  setCategory,
  city,
  setCity,
  area,
  setArea,
  street,
  setStreet,
  nearestBusStop,
  setNearestBusStop,
  houseNumber,
  setHouseNumber,
  stateName,
  statesList,
  isLoadingStates,
  handleStateSelect,
  lga,
  lgasList,
  isLoadingLgas,
  setLga,
  onNextStep,
}: StepOneLocationFormProps) {
  return (
    <View style={styles.formContainer}>
      <Text style={styles.formSectionHeading}>Basic & Location Details</Text>

      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <LocationPicker
            label="Category"
            placeholder="Select Category"
            value={category}
            options={PROPERTY_CATEGORIES}
            onSelect={setCategory}
          />
        </View>
        <View style={styles.fieldHalf}>
          <LocationPicker
            label="State"
            placeholder="Select State"
            value={stateName}
            options={statesList}
            isLoading={isLoadingStates}
            onSelect={handleStateSelect}
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>City</Text>
          <TextInput
            style={styles.input}
            value={city}
            onChangeText={setCity}
            placeholder="e.g. Ibadan"
            placeholderTextColor="#9CA3AF"
          />
        </View>
        <View style={styles.fieldHalf}>
          <LocationPicker
            label="LGA"
            placeholder="Select LGA"
            value={lga}
            options={lgasList}
            isLoading={isLoadingLgas}
            onSelect={setLga}
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>Area</Text>
          <TextInput
            style={styles.input}
            value={area}
            onChangeText={setArea}
            placeholder="e.g. Agbowo"
            placeholderTextColor="#9CA3AF"
          />
        </View>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>Street</Text>
          <TextInput
            style={styles.input}
            value={street}
            onChangeText={setStreet}
            placeholder="e.g. Olorunsogo Street"
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <View style={styles.row}>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>Nearest Bus Stop</Text>
          <TextInput
            style={styles.input}
            value={nearestBusStop}
            onChangeText={setNearestBusStop}
            placeholder="e.g. Olorunsogo Junction"
            placeholderTextColor="#9CA3AF"
          />
        </View>
        <View style={styles.fieldHalf}>
          <Text style={styles.label}>House Number</Text>
          <TextInput
            style={styles.input}
            value={houseNumber}
            onChangeText={setHouseNumber}
            placeholder="e.g. 14"
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <TouchableOpacity
        style={styles.postBtn}
        onPress={onNextStep}
        activeOpacity={0.85}
      >
        <Text style={styles.postBtnText}>Proceed to Features & Pricing</Text>
        <Ionicons name="arrow-forward" size={18} color={Palette.neutrals.white} style={{ marginLeft: 6 }} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    gap: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  formSectionHeading: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: SpacingScale.xs,
  },
  row: {
    flexDirection: 'row',
    gap: SpacingScale.md,
  },
  fieldHalf: {
    flex: 1,
  },
  label: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: 4,
  },
  input: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  postBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.md,
  },
  postBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
