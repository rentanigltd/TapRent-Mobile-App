import { Palette, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ServiceRequestHeaderProps {
  onBack: () => void;
  onInfoPress: () => void;
}

export function ServiceRequestHeader({ onBack, onInfoPress }: ServiceRequestHeaderProps) {
  return (
    <View style={styles.headerBar}>
      <TouchableOpacity onPress={onBack} style={styles.iconBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>Submit Service Request</Text>
      <TouchableOpacity onPress={onInfoPress} style={styles.iconBtn} activeOpacity={0.7}>
        <Ionicons name="information-circle-outline" size={22} color={Palette.neutrals.white} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
