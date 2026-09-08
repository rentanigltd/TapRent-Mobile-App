import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ProfileModalProps {
  visible: boolean;
  onClose: () => void;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  userAvatar?: string;
  accountType?: string;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  visible,
  onClose,
  userName = 'Mark Watchman',
  userEmail = 'username@gmail.com',
  userPhone = '09012345678',
  userAvatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80',
  accountType = 'Landlord/Agent',
}) => {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* Header Bar */}
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Profile</Text>
          <TouchableOpacity onPress={onClose} style={styles.iconBtn} activeOpacity={0.7}>
            <Ionicons name="checkmark-sharp" size={20} color={Palette.primary.forestGreen} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Avatar Hero */}
          <View style={styles.avatarSection}>
            <View style={styles.avatarWrapper}>
              <Image source={{ uri: userAvatar }} style={styles.avatarImage} />
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={16} color={Palette.primary.forestGreen} />
              </View>
            </View>
            <Text style={styles.userName}>{userName}</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Ionicons key={i} name="star" size={16} color="#F59E0B" />
              ))}
            </View>
          </View>

          {/* Basic Information Section */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Basic Information</Text>

            <View style={styles.infoRow}>
              <Ionicons name="person-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.infoText}>{userName}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.infoText}>{userPhone}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="mail-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.infoText}>{userEmail}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.infoText}>Agbowo, Ibadan, Oyo state</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="map-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.infoText}>Ibadan North-West</Text>
            </View>
          </View>

          {/* Professional Information Section */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Professional Information</Text>

            <View style={styles.infoRow}>
              <Ionicons name="briefcase-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.infoText}>{accountType}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="shield-checkmark-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.infoText}>KYC Identity Verified</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="time-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.infoText}>Active 8am - 8pm Daily</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="ribbon-outline" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.infoText}>12 Properties Managed</Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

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
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: SpacingScale.sm,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 8,
  },
  avatarImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: Palette.primary.darkGreen,
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },
  userName: {
    ...Typography.h2,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: 4,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 4,
  },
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
    marginBottom: 4,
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
  },
});
