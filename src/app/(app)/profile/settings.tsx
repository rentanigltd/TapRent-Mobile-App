import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const router = useRouter();
  const { toast, modal } = useToast();

  const [pushEnabled, setPushEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);

  const handleDeleteAccount = () => {
    modal.error({
      title: 'Delete Account',
      message: 'Are you sure you want to request permanent account deletion? All saved listings, tenancy records, and wallet history will be erased.',
      confirmLabel: 'Request Deletion',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        toast.error('Account deletion request submitted to compliance team.');
      },
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Settings</Text>
        <TouchableOpacity
          onPress={() => toast.info('App Version 1.2.4 (Build 88)')}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="cog-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Notifications Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Notifications & Alerts</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingMeta}>
              <Text style={styles.settingTitle}>Push Notifications</Text>
              <Text style={styles.settingSub}>Instant alerts for match alerts & messages</Text>
            </View>
            <Switch
              value={pushEnabled}
              onValueChange={setPushEnabled}
              trackColor={{ false: '#D1D5DB', true: Palette.primary.lightGreen }}
              thumbColor={pushEnabled ? Palette.primary.darkGreen : '#F3F4F6'}
            />
          </View>

          <View style={styles.settingDivider} />

          <View style={styles.settingRow}>
            <View style={styles.settingMeta}>
              <Text style={styles.settingTitle}>Email Notifications</Text>
              <Text style={styles.settingSub}>Monthly rent statements & legal notices</Text>
            </View>
            <Switch
              value={emailEnabled}
              onValueChange={setEmailEnabled}
              trackColor={{ false: '#D1D5DB', true: Palette.primary.lightGreen }}
              thumbColor={emailEnabled ? Palette.primary.darkGreen : '#F3F4F6'}
            />
          </View>

          <View style={styles.settingDivider} />

          <View style={styles.settingRow}>
            <View style={styles.settingMeta}>
              <Text style={styles.settingTitle}>SMS Rent Reminders</Text>
              <Text style={styles.settingSub}>SMS alerts before rent & inspection dates</Text>
            </View>
            <Switch
              value={smsEnabled}
              onValueChange={setSmsEnabled}
              trackColor={{ false: '#D1D5DB', true: Palette.primary.lightGreen }}
              thumbColor={smsEnabled ? Palette.primary.darkGreen : '#F3F4F6'}
            />
          </View>
        </View>

        {/* Security Section */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Security & Privacy</Text>

          <View style={styles.settingRow}>
            <View style={styles.settingMeta}>
              <Text style={styles.settingTitle}>Biometric Authentication</Text>
              <Text style={styles.settingSub}>Use FaceID / Fingerprint to open app</Text>
            </View>
            <Switch
              value={biometricsEnabled}
              onValueChange={setBiometricsEnabled}
              trackColor={{ false: '#D1D5DB', true: Palette.primary.lightGreen }}
              thumbColor={biometricsEnabled ? Palette.primary.darkGreen : '#F3F4F6'}
            />
          </View>

          <View style={styles.settingDivider} />

          <TouchableOpacity
            style={styles.settingTouchRow}
            onPress={() => toast.info('Password change email sent to your registered address.')}
          >
            <View style={styles.settingMeta}>
              <Text style={styles.settingTitle}>Change Account Password</Text>
              <Text style={styles.settingSub}>Update security credentials</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* Legal & App Info */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>About & Legal</Text>

          <TouchableOpacity
            style={styles.settingTouchRow}
            onPress={() => toast.info('Opening Terms of Service...')}
          >
            <Text style={styles.settingTitle}>Terms of Service</Text>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>

          <View style={styles.settingDivider} />

          <TouchableOpacity
            style={styles.settingTouchRow}
            onPress={() => toast.info('Opening Privacy Policy...')}
          >
            <Text style={styles.settingTitle}>Privacy Policy</Text>
            <Ionicons name="chevron-forward" size={18} color="#9CA3AF" />
          </TouchableOpacity>

          <View style={styles.settingDivider} />

          <View style={styles.settingTouchRow}>
            <Text style={styles.settingTitle}>App Version</Text>
            <Text style={styles.versionText}>v1.2.4-beta (Build 88)</Text>
          </View>
        </View>

        {/* Danger Zone */}
        <TouchableOpacity
          style={styles.deleteAccountBtn}
          activeOpacity={0.85}
          onPress={handleDeleteAccount}
        >
          <Ionicons name="trash-outline" size={18} color="#EF4444" />
          <Text style={styles.deleteAccountBtnText}>Request Account Deletion</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.primary.darkGreen,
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
  },
  scrollContent: {
    backgroundColor: '#F7F9F7',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  sectionTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingTouchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  settingMeta: {
    flex: 1,
    paddingRight: SpacingScale.md,
  },
  settingTitle: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  settingSub: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  settingDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  versionText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  deleteAccountBtn: {
    backgroundColor: '#FEE2E2',
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: SpacingScale.sm,
    marginBottom: SpacingScale.lg,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  deleteAccountBtnText: {
    fontFamily: 'P700',
    fontSize: 14,
    color: '#EF4444',
  },
});
