import { Palette, SpacingScale } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface JobLoadingStateProps {
  message?: string;
}

export function JobLoadingState({ message = 'Fetching job listing details...' }: JobLoadingStateProps) {
  return (
    <View style={styles.centerBox}>
      <ActivityIndicator size="large" color={Palette.primary.paleGreen} />
      <Text style={styles.loadingText}>{message}</Text>
    </View>
  );
}

interface JobErrorStateProps {
  onRetry: () => void;
  title?: string;
  subtitle?: string;
}

export function JobErrorState({
  onRetry,
  title = 'Unable to Load Job',
  subtitle = 'Could not load details for this listing. Please check your connection.',
}: JobErrorStateProps) {
  return (
    <View style={styles.centerBox}>
      <Ionicons name="alert-circle-outline" size={48} color={Palette.semantic.error} />
      <Text style={styles.errorTitle}>{title}</Text>
      <Text style={styles.errorSub}>{subtitle}</Text>
      <TouchableOpacity style={styles.retryBtn} onPress={onRetry}>
        <Text style={styles.retryBtnText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  centerBox: {
    flex: 1,
    backgroundColor: Palette.neutrals.offWhite,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SpacingScale.xl,
    gap: SpacingScale.sm,
  },
  loadingText: {
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ash,
    marginTop: 8,
  },
  errorTitle: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
    marginTop: 8,
  },
  errorSub: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.ash,
    textAlign: 'center',
    lineHeight: 18,
  },
  retryBtn: {
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 8,
  },
  retryBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
});
