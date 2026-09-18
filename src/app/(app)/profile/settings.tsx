import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const router = useRouter();
  const { toast, modal } = useToast();

  const handleChangePassword = () => {
    toast.info('Password reset instructions sent to your email.');
  };

  const handleDeleteAccount = () => {
    modal.error({
      title: 'Delete Account',
      message: 'Are you sure you want to request account deletion?',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        toast.error('Account deletion request submitted.');
      },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Dark Green Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Security Settings Section */}
        <View style={styles.sectionGroup}>
          <Text style={styles.sectionHeading}>Security Settings</Text>
          <TouchableOpacity
            style={styles.settingItem}
            activeOpacity={0.7}
            onPress={handleChangePassword}
          >
            <Text style={styles.itemText}>Change your password</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.divider} />

        {/* Account Settings Section */}
        <View style={styles.sectionGroup}>
          <Text style={styles.sectionHeading}>Account Settings</Text>
          <TouchableOpacity
            style={styles.settingItem}
            activeOpacity={0.7}
            onPress={handleDeleteAccount}
          >
            <Text style={styles.itemText}>Delete Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
  headerBar: {
    height: 56,
    backgroundColor: Palette.primary.darkGreen,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
  },
  iconBtn: {
    padding: 6,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
    fontSize: 18,
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.lg,
    paddingVertical: SpacingScale.xl,
    gap: SpacingScale.lg,
  },
  sectionGroup: {
    gap: 4,
  },
  sectionHeading: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  settingItem: {
    paddingVertical: 6,
  },
  itemText: {
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ash,
  },
  divider: {
    height: 1,
    backgroundColor: Palette.neutrals.border,
  },
});
