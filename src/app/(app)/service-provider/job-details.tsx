import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useJobDetails } from '@/hooks/useJobDetails';
import Ionicons from '@react-native-vector-icons/ionicons';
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

export default function JobDetailsScreen() {
  const {
    job,
    isApplied,
    appliedDate,
    proposedQuote,
    proposedNote,
    isSubmitting,
    handleApplySubmit,
    handleRevokeApplication,
    handleChatWithClient,
    handleGoBack,
  } = useJobDetails();

  const [quoteInput, setQuoteInput] = useState<string>('8,500');
  const [noteInput, setNoteInput] = useState<string>(
    'Available today at 2:00 PM. I will come with full diagnostic equipment.'
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={handleGoBack} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Job Details</Text>
        <TouchableOpacity onPress={handleChatWithClient} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="chatbubble-ellipses-outline" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Client Profile Banner */}
          <View style={styles.clientCard}>
            <Image source={{ uri: job.clientAvatar }} style={styles.clientAvatar} />
            <View style={styles.clientMetaFlex}>
              <View style={styles.clientNameRow}>
                <Text style={styles.clientName}>{job.clientName}</Text>
                <View style={styles.ratingBadge}>
                  <Ionicons name="star" size={12} color={Palette.accent.gold} />
                  <Text style={styles.ratingText}>{job.clientRating}</Text>
                </View>
              </View>
              <Text style={styles.clientSub}>
                Client • {job.clientReviewsCount} reviews • Member since {job.memberSince}
              </Text>
            </View>
          </View>

          {/* Job Overview Card */}
          <View style={styles.sectionCard}>
            <View style={styles.titleRow}>
              <Text style={styles.jobTitle}>{job.title}</Text>
              <View style={styles.timeBadge}>
                <Text style={styles.timeBadgeText}>{job.timeAgo}</Text>
              </View>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="pricetag-outline" size={16} color={Palette.primary.darkGreen} />
              <Text style={styles.priceLabel}>Client Budget:</Text>
              <Text style={styles.priceValue}>{job.priceRange}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={16} color={Palette.neutrals.ash} />
              <Text style={styles.locationText}>{job.location}</Text>
            </View>
          </View>

          {/* Scope of Work */}
          <View style={styles.sectionCard}>
            <Text style={styles.cardHeaderTitle}>Scope of Work</Text>
            <Text style={styles.descriptionText}>{job.description}</Text>

            <View style={styles.bulletList}>
              {job.scopeOfWork.map((item, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <Ionicons name="checkmark-circle" size={16} color={Palette.primary.darkGreen} />
                  <Text style={styles.bulletText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Application State Handling */}
          {!isApplied ? (
            /* Proposal Submission Card */
            <View style={styles.sectionCard}>
              <Text style={styles.cardHeaderTitle}>Submit Proposal & Apply</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>YOUR ESTIMATED FEE (₦)</Text>
                <TextInput
                  style={styles.textInput}
                  value={quoteInput}
                  onChangeText={setQuoteInput}
                  keyboardType="numeric"
                  placeholder="e.g. 8,500"
                  placeholderTextColor={Palette.neutrals.ash}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>AVAILABILITY & COVER NOTE</Text>
                <TextInput
                  style={[styles.textInput, styles.textArea]}
                  value={noteInput}
                  onChangeText={setNoteInput}
                  multiline
                  numberOfLines={3}
                  placeholder="Describe your availability and experience for this job..."
                  placeholderTextColor={Palette.neutrals.ash}
                />
              </View>

              <TouchableOpacity
                style={[styles.applyBtn, isSubmitting && { opacity: 0.6 }]}
                activeOpacity={0.85}
                disabled={isSubmitting}
                onPress={() => handleApplySubmit(quoteInput, noteInput)}
              >
                <Ionicons name="paper-plane-outline" size={18} color={Palette.neutrals.white} />
                <Text style={styles.applyBtnText}>
                  {isSubmitting ? 'Submitting...' : 'Submit Application'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Applied Status Card */
            <View style={styles.appliedCard}>
              <View style={styles.appliedHeaderRow}>
                <View style={styles.appliedBadge}>
                  <Ionicons name="checkmark-circle" size={18} color={Palette.primary.darkGreen} />
                  <Text style={styles.appliedBadgeText}>Application Submitted</Text>
                </View>

                <TouchableOpacity
                  style={styles.chatIconBtn}
                  onPress={handleChatWithClient}
                  activeOpacity={0.8}
                >
                  <Ionicons name="chatbubbles" size={18} color={Palette.primary.darkGreen} />
                  <Text style={styles.chatIconBtnText}>Chat</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.appliedMetaBox}>
                <Text style={styles.appliedDateText}>📅 {appliedDate}</Text>
                <Text style={styles.appliedQuoteText}>
                  Your Proposed Fee: <Text style={styles.appliedQuoteVal}>₦{proposedQuote}</Text>
                </Text>
                {proposedNote ? (
                  <Text style={styles.appliedNoteText}>"{proposedNote}"</Text>
                ) : null}
              </View>

              {/* Action CTAs */}
              <TouchableOpacity
                style={styles.chatMainBtn}
                activeOpacity={0.85}
                onPress={handleChatWithClient}
              >
                <Ionicons name="chatbubbles-outline" size={20} color={Palette.neutrals.white} />
                <Text style={styles.chatMainBtnText}>Chat with Client</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.revokeBtn}
                activeOpacity={0.85}
                onPress={handleRevokeApplication}
              >
                <Ionicons name="trash-outline" size={18} color={Palette.semantic.error} />
                <Text style={styles.revokeBtnText}>Revoke / Withdraw Application</Text>
              </TouchableOpacity>
            </View>
          )}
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
    backgroundColor: Palette.neutrals.offWhite,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  clientCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  clientAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  clientMetaFlex: {
    flex: 1,
    gap: 2,
  },
  clientNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clientName: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.accent.paleGold,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  ratingText: {
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.accent.darkGold,
  },
  clientSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    gap: SpacingScale.md,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  jobTitle: {
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.primary.darkGreen,
    flex: 1,
  },
  timeBadge: {
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  timeBadgeText: {
    fontFamily: 'P700',
    fontSize: 10,
    color: Palette.primary.darkGreen,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priceLabel: {
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  priceValue: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.primary.darkGreen,
  },
  locationText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
  },
  cardHeaderTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  descriptionText: {
    fontFamily: 'P400',
    fontSize: 13,
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  bulletList: {
    gap: 8,
    marginTop: 4,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletText: {
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ink,
    flex: 1,
    lineHeight: 16,
  },
  inputGroup: {
    gap: 4,
  },
  inputLabel: {
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.neutrals.ash,
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.neutrals.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  textArea: {
    minHeight: 70,
    textAlignVertical: 'top',
    fontFamily: 'P400',
  },
  applyBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4,
  },
  applyBtnText: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
  appliedCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: SpacingScale.md,
    borderWidth: 1.5,
    borderColor: Palette.primary.lightGreen,
    gap: SpacingScale.md,
  },
  appliedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  appliedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  appliedBadgeText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  chatIconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  chatIconBtnText: {
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.darkGreen,
  },
  appliedMetaBox: {
    backgroundColor: Palette.neutrals.lightGrey,
    borderRadius: 12,
    padding: SpacingScale.md,
    gap: 4,
  },
  appliedDateText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  appliedQuoteText: {
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.ink,
    marginTop: 2,
  },
  appliedQuoteVal: {
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  appliedNoteText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    fontStyle: 'italic',
    marginTop: 2,
  },
  chatMainBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  chatMainBtnText: {
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
  revokeBtn: {
    backgroundColor: Palette.semantic.errorBg,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  revokeBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.semantic.error,
  },
});
