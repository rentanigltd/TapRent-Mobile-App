import { Palette } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, View } from 'react-native';

export const OtpIllustration: React.FC = () => {
  return (
    <View style={styles.illustrationWrapper}>
      {/* Background document card */}
      <View style={styles.documentCardBack} />

      {/* Foreground document card with avatar line placeolders */}
      <View style={styles.documentCardFront}>
        <View style={styles.avatarPlaceholder} />
        <View style={styles.linesGroup}>
          <View style={[styles.dummyLine, { width: '80%' }]} />
          <View style={[styles.dummyLine, { width: '60%' }]} />
          <View style={[styles.dummyLine, { width: '75%' }]} />
        </View>
      </View>

      {/* Person character illustration */}
      <View style={styles.personBody}>
        <View style={styles.personHead} />
        <View style={styles.personTorso} />
        <View style={styles.personLegsRow}>
          <View style={styles.personLeg} />
          <View style={styles.personLeg} />
        </View>
      </View>

      {/* Security Lock Badge */}
      <View style={styles.lockBadge}>
        <Ionicons name="lock-closed" size={24} color="#FFFFFF" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  illustrationWrapper: {
    width: 240,
    height: 120,
    marginVertical: 12,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentCardBack: {
    position: 'absolute',
    width: 160,
    height: 80,
    right: 15,
    top: 5,
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  documentCardFront: {
    position: 'absolute',
    width: 170,
    height: 85,
    right: 0,
    top: 20,
    backgroundColor: Palette.neutrals.white,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
  },
  linesGroup: {
    flex: 1,
    gap: 4,
  },
  dummyLine: {
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
  },
  personBody: {
    position: 'absolute',
    left: 20,
    bottom: 5,
    alignItems: 'center',
  },
  personHead: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Palette.primary.darkGreen,
    marginBottom: 2,
  },
  personTorso: {
    width: 24,
    height: 32,
    borderRadius: 8,
    backgroundColor: Palette.primary.darkGreen,
  },
  personLegsRow: {
    flexDirection: 'row',
    gap: 4,
    marginTop: 2,
  },
  personLeg: {
    width: 6,
    height: 24,
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 3,
  },
  lockBadge: {
    position: 'absolute',
    left: 70,
    top: 40,
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
