import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ProfessionalInfoCardProps {
  accountType: string;
  verificationStatus: string;
  onVerificationPress: () => void;
}

export const ProfessionalInfoCard: React.FC<ProfessionalInfoCardProps> = ({
  accountType,
  verificationStatus,
  onVerificationPress,
}) => {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Professional Information</Text>

      <View style={styles.infoRow}>
        <Ionicons name="briefcase-outline" size={18} color={Palette.primary.darkGreen} />
        <Text style={styles.infoText}>{accountType}</Text>
      </View>

      <TouchableOpacity
        style={styles.infoRow}
        activeOpacity={0.7}
        onPress={onVerificationPress}
      >
        <Ionicons name="shield-checkmark-outline" size={18} color={Palette.primary.darkGreen} />
        <Text style={[styles.infoText, styles.linkText]}>{verificationStatus}</Text>
        <Ionicons name="chevron-forward" size={16} color={Palette.neutrals.ash} style={styles.rightIcon} />
      </TouchableOpacity>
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
  cardTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.primary.darkGreen,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
    paddingBottom: SpacingScale.xs,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
    flex: 1,
    textTransform: 'capitalize',
  },
  linkText: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P600',
  },
  rightIcon: {
    marginLeft: 'auto',
  },
});
