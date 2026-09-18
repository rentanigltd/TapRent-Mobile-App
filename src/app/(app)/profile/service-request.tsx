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

const TRADE_CATEGORIES = [
  { id: 'plumbing', label: 'Plumbing & Water', icon: 'water-outline' },
  { id: 'electrical', label: 'Electrical & Wiring', icon: 'flash-outline' },
  { id: 'carpentry', label: 'Carpentry & Woodwork', icon: 'hammer-outline' },
  { id: 'ac', label: 'AC & Refrigeration', icon: 'snow-outline' },
  { id: 'painting', label: 'Painting & Decorating', icon: 'color-palette-outline' },
  { id: 'cleaning', label: 'Deep Cleaning', icon: 'sparkles-outline' },
  { id: 'generator', label: 'Generator Repair', icon: 'hardware-chip-outline' },
  { id: 'security', label: 'Locksmith & Locks', icon: 'key-outline' },
];

export default function ServiceRequestScreen() {
  const router = useRouter();
  const { toast } = useToast();

  const [selectedTrade, setSelectedTrade] = useState('plumbing');
  const [urgency, setUrgency] = useState<'normal' | 'urgent' | 'emergency'>('normal');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!description.trim()) {
      toast.error('Please enter a short description of the issue.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success('Service Request submitted! A verified artisan will reach out to you shortly.');
      router.back();
    }, 1200);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Submit Service Request</Text>
        <TouchableOpacity
          onPress={() => toast.info('Verified artisans in your LGA will be notified.')}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="information-circle-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Trade Selector */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Select Required Trade Service</Text>
          <View style={styles.tradeGrid}>
            {TRADE_CATEGORIES.map((cat) => {
              const isSelected = selectedTrade === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.tradeCard, isSelected && styles.tradeCardSelected]}
                  activeOpacity={0.8}
                  onPress={() => setSelectedTrade(cat.id)}
                >
                  <Ionicons
                    name={cat.icon as any}
                    size={22}
                    color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
                  />
                  <Text style={[styles.tradeLabel, isSelected && styles.tradeLabelSelected]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Urgency Picker */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Urgency Level</Text>
          <View style={styles.urgencyRow}>
            <TouchableOpacity
              style={[
                styles.urgencyBtn,
                urgency === 'normal' && { backgroundColor: Palette.primary.paleGreen, borderColor: Palette.primary.lightGreen },
              ]}
              onPress={() => setUrgency('normal')}
            >
              <Text style={[styles.urgencyBtnText, urgency === 'normal' && { color: Palette.primary.darkGreen }]}>
                Standard
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.urgencyBtn,
                urgency === 'urgent' && { backgroundColor: '#FEF3C7', borderColor: '#FCD34D' },
              ]}
              onPress={() => setUrgency('urgent')}
            >
              <Text style={[styles.urgencyBtnText, urgency === 'urgent' && { color: '#D97706' }]}>
                Urgent (24h)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.urgencyBtn,
                urgency === 'emergency' && { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' },
              ]}
              onPress={() => setUrgency('emergency')}
            >
              <Text style={[styles.urgencyBtnText, urgency === 'emergency' && { color: '#DC2626' }]}>
                Emergency
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Details Form */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Request Details</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Property Address / Location</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. Apt 4B, Victoria Island, Lagos"
              placeholderTextColor="#9CA3AF"
              value={address}
              onChangeText={setAddress}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Contact Phone Number</Text>
            <TextInput
              style={styles.textInput}
              placeholder="e.g. 08012345678"
              placeholderTextColor="#9CA3AF"
              keyboardType="phone-pad"
              value={contactPhone}
              onChangeText={setContactPhone}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Issue Description</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Describe the issue in detail (e.g. leaking sink under kitchen pipe, needs urgent seal)..."
              placeholderTextColor="#9CA3AF"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={description}
              onChangeText={setDescription}
            />
          </View>
        </View>

        {/* Upload Attachment Mock */}
        <TouchableOpacity
          style={styles.uploadCard}
          activeOpacity={0.8}
          onPress={() => toast.info('Photo attachment picker opened')}
        >
          <Ionicons name="camera-outline" size={26} color={Palette.primary.darkGreen} />
          <Text style={styles.uploadTitle}>Attach Photos / Videos of Issue</Text>
          <Text style={styles.uploadSub}>Tap to upload up to 3 photos (Optional)</Text>
        </TouchableOpacity>

        {/* Submit Action */}
        <TouchableOpacity
          style={[styles.submitBtn, isSubmitting && styles.submitBtnDisabled]}
          disabled={isSubmitting}
          activeOpacity={0.85}
          onPress={handleSubmit}
        >
          <Text style={styles.submitBtnText}>
            {isSubmitting ? 'Submitting Request...' : 'Send Request to Artisans'}
          </Text>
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
    gap: SpacingScale.md,
  },
  sectionTitle: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  tradeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tradeCard: {
    width: '48%',
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: SpacingScale.sm,
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  tradeCardSelected: {
    backgroundColor: Palette.primary.paleGreen,
    borderColor: Palette.primary.darkGreen,
  },
  tradeLabel: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ash,
    flex: 1,
  },
  tradeLabelSelected: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  urgencyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  urgencyBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  urgencyBtnText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  inputGroup: {
    gap: 6,
  },
  inputLabel: {
    fontFamily: 'P600',
    fontSize: 13,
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
  textArea: {
    height: 100,
  },
  uploadCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Palette.primary.lightGreen,
    borderStyle: 'dashed',
    gap: 4,
  },
  uploadTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.primary.darkGreen,
    marginTop: 4,
  },
  uploadSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  submitBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.xs,
    marginBottom: SpacingScale.lg,
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.white,
  },
});
