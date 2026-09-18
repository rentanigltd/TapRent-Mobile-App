import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ProfessionalInfoCardProps {
  accountType: string;
  verificationStatus: string;
  onVerificationPress: () => void;
  displayName?: string;
  yearsExperience?: string;
  responseTime?: string;
  availableTime?: string;
  completedDeals?: string;
  activeCalendarPlans?: string;
  pricingRange?: string;
  onEditField?: (field: string) => void;
}

export const ProfessionalInfoCard: React.FC<ProfessionalInfoCardProps> = ({
  accountType,
  verificationStatus,
  onVerificationPress,
  displayName = 'Mardek',
  yearsExperience = '12 years',
  responseTime = '4 hours',
  availableTime = '8-6pm daily',
  completedDeals = '10 deals',
  activeCalendarPlans = '4 active plans',
  pricingRange = '₦3,500.00 - ₦20,000.00',
  onEditField,
}) => {
  const router = useRouter();
  const isServiceProvider = accountType === 'Service Provider';

  return (
    <View style={[styles.card, isServiceProvider && styles.cardServiceProvider]}>
      <Text style={styles.cardTitle}>Professional Information</Text>

      {/* Account Type */}
      <View style={styles.infoRow}>
        <Ionicons name="person-outline" size={18} color={Palette.primary.darkGreen} />
        <View style={styles.textStack}>
          <Text style={styles.labelTitle}>Account Type</Text>
          <Text style={styles.infoText}>{accountType}</Text>
        </View>
      </View>

      {isServiceProvider && (
        <>
          {/* Display Name */}
          <View style={styles.infoRow}>
            <Ionicons name="person-circle-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Display Name</Text>
              <Text style={styles.infoText}>{displayName}</Text>
            </View>
            <TouchableOpacity onPress={() => onEditField?.('displayName')}>
              <Ionicons name="pencil-outline" size={16} color={Palette.neutrals.ash} />
            </TouchableOpacity>
          </View>

          {/* Years of Experience */}
          <View style={styles.infoRow}>
            <Ionicons name="ribbon-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Years of Experience</Text>
              <Text style={styles.infoText}>{yearsExperience}</Text>
            </View>
            <TouchableOpacity onPress={() => onEditField?.('yearsExperience')}>
              <Ionicons name="pencil-outline" size={16} color={Palette.neutrals.ash} />
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Verification Status */}
      <TouchableOpacity
        style={styles.infoRow}
        activeOpacity={0.7}
        onPress={onVerificationPress}
      >
        <Ionicons name="shield-checkmark-outline" size={18} color={Palette.primary.darkGreen} />
        <View style={styles.textStack}>
          <Text style={styles.labelTitle}>Verification Status</Text>
          <Text style={[styles.infoText, styles.linkText]}>{verificationStatus}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color={Palette.neutrals.ash} style={styles.rightIcon} />
      </TouchableOpacity>

      {isServiceProvider && (
        <>
          {/* Response time */}
          <View style={styles.infoRow}>
            <Ionicons name="chatbubble-ellipses-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Response time</Text>
              <Text style={styles.infoText}>{responseTime}</Text>
            </View>
            <TouchableOpacity onPress={() => onEditField?.('responseTime')}>
              <Ionicons name="pencil-outline" size={16} color={Palette.neutrals.ash} />
            </TouchableOpacity>
          </View>

          {/* Available time */}
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Available time</Text>
              <Text style={styles.infoText}>{availableTime}</Text>
            </View>
            <TouchableOpacity onPress={() => onEditField?.('availableTime')}>
              <Ionicons name="pencil-outline" size={16} color={Palette.neutrals.ash} />
            </TouchableOpacity>
          </View>

          {/* Completed deals */}
          <View style={styles.infoRow}>
            <Ionicons name="briefcase-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Completed deals</Text>
              <Text style={styles.infoText}>{completedDeals}</Text>
            </View>
          </View>

          {/* My Calendar */}
          <TouchableOpacity
            style={styles.infoRow}
            activeOpacity={0.7}
            onPress={() => router.push('/(app)/profile/calendar')}
          >
            <Ionicons name="calendar-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>My Calendar</Text>
              <Text style={styles.infoText}>{activeCalendarPlans}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Palette.neutrals.ash} style={styles.rightIcon} />
          </TouchableOpacity>

          {/* Pricing */}
          <TouchableOpacity
            style={[styles.infoRow, { borderBottomWidth: 0 }]}
            activeOpacity={0.7}
            onPress={() => onEditField?.('pricing')}
          >
            <Ionicons name="wallet-outline" size={18} color={Palette.primary.darkGreen} />
            <View style={styles.textStack}>
              <Text style={styles.labelTitle}>Pricing</Text>
              <Text style={styles.infoText}>{pricingRange}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={Palette.neutrals.ash} style={styles.rightIcon} />
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.md,
  },
  cardServiceProvider: {
    borderWidth: 1.5,
    borderColor: '#2563EB',
  },
  cardTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
    marginBottom: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  textStack: {
    flex: 1,
  },
  labelTitle: {
    fontFamily: 'P400',
    fontSize: 10,
    color: Palette.neutrals.ash,
  },
  infoText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 13,
  },
  linkText: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  rightIcon: {
    marginLeft: 'auto',
  },
});
