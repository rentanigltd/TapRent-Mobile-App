import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ReportOption {
  id: string;
  label: string;
  icon: string;
}

const REPORT_OPTIONS: ReportOption[] = [
  {
    id: 'fake_listing',
    label: 'Outdated or fake listings',
    icon: 'location-outline',
  },
  {
    id: 'hidden_costs',
    label: 'Hidden costs that surface late',
    icon: 'card-outline',
  },
  {
    id: 'slow_communication',
    label: 'Slow or unreliable communication with agents/landlords',
    icon: 'chatbubble-ellipses-outline',
  },
  {
    id: 'unclear_status',
    label: 'No clear status on where their application/inspection stands',
    icon: 'document-text-outline',
  },
  {
    id: 'fraud_account',
    label: 'Fraud Account',
    icon: 'close-circle-outline',
  },
];

export default function ReportScreen() {
  const router = useRouter();
  const { toast } = useToast();

  const [selectedOptionId, setSelectedOptionId] = useState<string>('fake_listing');
  const [customDescription, setCustomDescription] = useState<string>('');

  const handleSubmitReport = () => {
    const selectedOption = REPORT_OPTIONS.find((o) => o.id === selectedOptionId);
    toast.success(`Report submitted: ${selectedOption?.label || 'Custom issue'}`);
    router.back();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Description</Text>
        <View style={{ width: 22 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top Property Preview Banner Card */}
          <View style={styles.bannerContainer}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&auto=format&fit=crop&q=80' }}
              style={styles.bannerImage}
            />
            <View style={styles.handleBarWrapper}>
              <View style={styles.handleBar} />
            </View>
          </View>

          {/* Heading & Subtitle */}
          <View style={styles.headingSection}>
            <Text style={styles.mainTitle}>What’s the Issue?</Text>
            <Text style={styles.subtitle}>
              Help us to keep the community safe and report any unpleasant situation you encountered.
            </Text>
          </View>

          {/* Issue Options List */}
          <View style={styles.optionsContainer}>
            {REPORT_OPTIONS.map((item) => {
              const isSelected = selectedOptionId === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.85}
                  onPress={() => setSelectedOptionId(item.id)}
                  style={[
                    styles.optionPill,
                    isSelected && styles.optionPillSelected,
                  ]}
                >
                  <View style={styles.optionIconCircle}>
                    <Ionicons name={item.icon as any} size={18} color={Palette.neutrals.white} />
                  </View>
                  <Text style={styles.optionLabel}>{item.label}</Text>
                  {isSelected && (
                    <Ionicons name="checkmark-circle" size={18} color={Palette.primary.paleGreen} style={styles.checkIcon} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Custom Text Area Input */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.textArea}
              placeholder="Something else...."
              placeholderTextColor={Palette.neutrals.silver}
              multiline
              numberOfLines={3}
              value={customDescription}
              onChangeText={setCustomDescription}
            />
          </View>

          {/* Bottom Action Buttons Row */}
          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={styles.cancelBtn}
              activeOpacity={0.85}
              onPress={() => router.back()}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.submitBtn}
              activeOpacity={0.85}
              onPress={handleSubmitReport}
            >
              <Text style={styles.submitBtnText}>Submit</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    flexGrow: 1,
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.lg,
  },
  bannerContainer: {
    height: 140,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Palette.neutrals.lightGrey,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  handleBarWrapper: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  handleBar: {
    width: 60,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: 'rgba(5, 74, 41, 0.7)',
  },
  headingSection: {
    gap: 6,
  },
  mainTitle: {
    ...Typography.h2,
    fontFamily: 'P700',
    fontSize: 22,
    color: Palette.neutrals.ink,
  },
  subtitle: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    lineHeight: 20,
  },
  optionsContainer: {
    gap: 10,
  },
  optionPill: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionPillSelected: {
    borderWidth: 2,
    borderColor: Palette.primary.forestGreen,
  },
  optionIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
    flex: 1,
    fontSize: 13,
  },
  checkIcon: {
    marginLeft: 4,
  },
  inputContainer: {
    marginTop: 4,
  },
  textArea: {
    backgroundColor: Palette.neutrals.mist,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: 'P400',
    fontSize: 14,
    color: Palette.neutrals.ink,
    minHeight: 50,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: SpacingScale.md,
    marginTop: SpacingScale.md,
    marginBottom: SpacingScale.xl,
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  submitBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1.5,
    borderColor: Palette.neutrals.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
});
