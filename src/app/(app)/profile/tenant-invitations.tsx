import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ApplicationItem {
  id: string;
  name: string;
  phone: string;
  property: string;
  status: 'Pending' | 'Verified' | 'Approved' | 'Declined';
  date: string;
}

const MOCK_APPLICATIONS: ApplicationItem[] = [
  {
    id: '1',
    name: 'Chinedu Okafor',
    phone: '0803 456 7890',
    property: 'Luxury 3 Bed Duplex, Lekki Phase 1',
    status: 'Verified',
    date: 'Yesterday, 4:30 PM',
  },
  {
    id: '2',
    name: 'Amina Bello',
    phone: '0812 345 6789',
    property: '2 Bedroom Apartment, Victoria Island',
    status: 'Pending',
    date: '16 Sep 2026',
  },
  {
    id: '3',
    name: 'Olumide Adebayo',
    phone: '0708 901 2345',
    property: 'Studio Apartment, Yaba',
    status: 'Approved',
    date: '10 Sep 2026',
  },
];

export default function TenantInvitationsScreen() {
  const router = useRouter();
  const { toast } = useToast();

  const [inviteInput, setInviteInput] = useState('');
  const [selectedProperty, setSelectedProperty] = useState('Luxury 3 Bed Duplex, Lekki Phase 1');
  const [applications, setApplications] = useState<ApplicationItem[]>(MOCK_APPLICATIONS);

  const handleSendInvite = () => {
    if (!inviteInput.trim()) {
      toast.error('Please enter an email address or phone number.');
      return;
    }

    toast.success(`Tenant invitation link sent to ${inviteInput}`);
    setInviteInput('');
  };

  const handleUpdateStatus = (id: string, newStatus: 'Approved' | 'Declined') => {
    setApplications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
    );
    toast.info(`Application ${newStatus.toLowerCase()} successfully.`);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tenant Applications</Text>
        <TouchableOpacity
          onPress={() => toast.info('Send direct digital lease invitations to your tenants.')}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="mail-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Send Invitation Card */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Invite Prospective Tenant</Text>
          <Text style={styles.sectionSub}>
            Send an invitation link to onboard your tenant, verify identity, and sign lease agreements digitally.
          </Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Tenant Phone Number or Email</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. tenant@example.com or 08012345678"
              placeholderTextColor="#9CA3AF"
              value={inviteInput}
              onChangeText={setInviteInput}
            />
          </View>

          <TouchableOpacity style={styles.sendBtn} activeOpacity={0.85} onPress={handleSendInvite}>
            <Ionicons name="paper-plane-outline" size={18} color={Palette.neutrals.white} />
            <Text style={styles.sendBtnText}>Send Invitation Link</Text>
          </TouchableOpacity>
        </View>

        {/* Applications List */}
        <Text style={styles.listHeading}>Recent Tenant Applications</Text>

        <View style={styles.appList}>
          {applications.map((app) => (
            <View key={app.id} style={styles.appCard}>
              <View style={styles.appHeader}>
                <View style={styles.appAvatarBox}>
                  <Ionicons name="person" size={20} color={Palette.primary.darkGreen} />
                </View>

                <View style={styles.appMeta}>
                  <Text style={styles.appName}>{app.name}</Text>
                  <Text style={styles.appPhone}>{app.phone}</Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    app.status === 'Approved' && { backgroundColor: '#D1FAE5' },
                    app.status === 'Declined' && { backgroundColor: '#FEE2E2' },
                    app.status === 'Verified' && { backgroundColor: Palette.primary.paleGreen },
                    app.status === 'Pending' && { backgroundColor: '#FEF3C7' },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      app.status === 'Approved' && { color: '#059669' },
                      app.status === 'Declined' && { color: '#DC2626' },
                      app.status === 'Verified' && { color: Palette.primary.darkGreen },
                      app.status === 'Pending' && { color: '#D97706' },
                    ]}
                  >
                    {app.status}
                  </Text>
                </View>
              </View>

              <View style={styles.appDivider} />

              <View style={styles.propertyInfoRow}>
                <Ionicons name="home-outline" size={16} color={Palette.neutrals.ash} />
                <Text style={styles.propertyText}>{app.property}</Text>
              </View>

              {app.status !== 'Approved' && app.status !== 'Declined' && (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={styles.approveBtn}
                    onPress={() => handleUpdateStatus(app.id, 'Approved')}
                  >
                    <Ionicons name="checkmark-circle-outline" size={16} color="#FFFFFF" />
                    <Text style={styles.approveBtnText}>Approve Lease</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.declineBtn}
                    onPress={() => handleUpdateStatus(app.id, 'Declined')}
                  >
                    <Text style={styles.declineBtnText}>Decline</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </View>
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
    gap: SpacingScale.sm,
  },
  sectionTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  sectionSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    lineHeight: 18,
  },
  inputGroup: {
    gap: 6,
    marginTop: 4,
  },
  inputLabel: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
  },
  textInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 12,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  sendBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  sendBtnText: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
  listHeading: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 6,
  },
  appList: {
    gap: SpacingScale.md,
    marginBottom: SpacingScale.lg,
  },
  appCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 18,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: SpacingScale.sm,
  },
  appHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  appAvatarBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appMeta: {
    flex: 1,
  },
  appName: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  appPhone: {
    fontFamily: 'P400',
    fontSize: 11,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  statusText: {
    fontFamily: 'P700',
    fontSize: 11,
  },
  appDivider: {
    height: 1,
    backgroundColor: '#F3F4F6',
  },
  propertyInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  propertyText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ink,
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  approveBtn: {
    flex: 2,
    backgroundColor: Palette.primary.darkGreen,
    height: 40,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  approveBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  declineBtn: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineBtnText: {
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
});
