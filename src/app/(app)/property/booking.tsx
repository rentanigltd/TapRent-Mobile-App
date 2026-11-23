import { PaystackCheckoutModal } from '@/components/billing';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { DAYS_HEADER, usePropertyBooking } from '@/hooks/usePropertyBooking';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function InspectionBookingScreen() {
  const [safetyModalVisible, setSafetyModalVisible] = useState(false);
  const [escrowPolicyAccepted, setEscrowPolicyAccepted] = useState(false);
  const {
    router,
    monthTitle,
    calendarDays,
    isPrevDisabled,
    handlePrevMonth,
    handleNextMonth,
    selectedDay,
    selectedMonth,
    selectedYear,
    handleSelectDay,
    availableSlots,
    selectedSlotId,
    handleSelectSlot,
    formattedSummary,
    isLoadingAvailability,
    isAvailabilityError,
    availabilityErrorMessage,
    handleRetryAvailability,
    isBooking,
    handleConfirmSchedule,
    escrowModalVisible,
    setEscrowModalVisible,
    createdBookingDetails,
    propertyDetails,
    inspectionFeeNum,
    inspectionFeeDisplay,
    paystackModalVisible,
    paystackCheckoutUrl,
    paystackReference,
    handlePaystackSuccess,
    handlePaystackClose,
    handleVerifyInspectionPayment,
  } = usePropertyBooking();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Inspection Booking</Text>
        <TouchableOpacity
          style={styles.iconBtn}
          activeOpacity={0.7}
          onPress={() => setSafetyModalVisible(true)}
        >
          <Ionicons name="warning" size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Inspection Scheduling Banner */}
        <View style={styles.escrowBanner}>
          <Ionicons name="calendar-outline" size={20} color={Palette.primary.darkGreen} />
          <View style={styles.escrowTextContent}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
              <Text style={styles.escrowTitle}>Schedule Inspection</Text>
              <View
                style={{
                  backgroundColor: inspectionFeeNum > 0 ? '#FEF3C7' : '#D1FAE5',
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 12,
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontFamily: 'P700',
                    color: inspectionFeeNum > 0 ? '#B45309' : '#047857',
                  }}
                >
                  {inspectionFeeNum > 0 ? `Fee: ${inspectionFeeDisplay}` : 'Free Inspection'}
                </Text>
              </View>
            </View>
            <Text style={styles.escrowSubtext}>
              {propertyDetails?.title ? `${propertyDetails.title} • ` : ''}Select a date and an available daylight slot to visit and inspect the property.
            </Text>
          </View>
        </View>

        {/* Month Calendar Box */}
        <View style={styles.calendarCard}>
          <View style={styles.monthHeader}>
            <Text style={styles.monthTitle}>{monthTitle}</Text>
            <View style={styles.arrowRow}>
              <TouchableOpacity
                style={[styles.navBtn, isPrevDisabled && { opacity: 0.3 }]}
                onPress={handlePrevMonth}
                disabled={isPrevDisabled}
                activeOpacity={0.7}
              >
                <Ionicons name="chevron-back" size={18} color={Palette.neutrals.ink} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={handleNextMonth}
                activeOpacity={0.7}
              >
                <Ionicons name="chevron-forward" size={18} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Days Header */}
          <View style={styles.weekDaysRow}>
            {DAYS_HEADER.map((d, i) => (
              <Text key={i} style={styles.weekDayText}>{d}</Text>
            ))}
          </View>

          {/* Month Days Grid */}
          <View style={styles.daysGrid}>
            {calendarDays.map((item, idx) => {
              const isSelected =
                !item.isOtherMonth &&
                !item.isPast &&
                selectedDay === item.date &&
                selectedMonth === item.month &&
                selectedYear === item.year;

              return (
                <TouchableOpacity
                  key={idx}
                  activeOpacity={item.isPast ? 1 : 0.8}
                  disabled={item.isOtherMonth || item.isPast}
                  onPress={() => handleSelectDay(item)}
                  style={[
                    styles.dateCell,
                    item.isOtherMonth && styles.dateCellMuted,
                    item.isPast && styles.dateCellPast,
                    item.hasInspection && styles.dateCellHasInspection,
                    isSelected && styles.dateCellSelected,
                  ]}
                >
                  <Text
                    style={[
                      styles.dateCellText,
                      item.isOtherMonth && styles.dateCellTextMuted,
                      item.isPast && styles.dateCellTextPast,
                      item.hasInspection && styles.dateCellTextHasInspection,
                      isSelected && styles.dateCellTextSelected,
                    ]}
                  >
                    {item.date}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Legend */}
          <View style={styles.legendRow}>
            <View style={styles.legendSquare} />
            <Text style={styles.legendText}>
              The shaded date indicates that there is at least one inspection for the day
            </Text>
          </View>
        </View>

        {/* Time Slot Section */}
        <Text style={styles.sectionTitle}>Available Inspection Slots</Text>
        {isLoadingAvailability ? (
          <View style={styles.slotsLoadingWrap}>
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
            <Text style={styles.slotsLoadingText}>Checking available slots...</Text>
          </View>
        ) : isAvailabilityError ? (
          <View style={[styles.noSlotsWrap, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}>
            <Ionicons name="alert-circle-outline" size={24} color="#DC2626" />
            <Text style={[styles.noSlotsTitle, { color: '#991B1B' }]}>
              Unable to load inspection availability
            </Text>
            <Text style={[styles.noSlotsSubtext, { color: '#B91C1C' }]}>
              {availabilityErrorMessage || 'Could not retrieve inspection slots. Please try again.'}
            </Text>
            <TouchableOpacity
              onPress={handleRetryAvailability}
              activeOpacity={0.85}
              style={{
                marginTop: 8,
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 8,
                backgroundColor: '#DC2626',
              }}
            >
              <Text style={{ color: Palette.neutrals.white, fontFamily: 'P600', fontSize: 12 }}>
                Retry
              </Text>
            </TouchableOpacity>
          </View>
        ) : availableSlots.length === 0 ? (
          <View style={styles.noSlotsWrap}>
            <Ionicons name="calendar-outline" size={24} color="#9CA3AF" />
            <Text style={styles.noSlotsTitle}>No slots available for this date</Text>
            <Text style={styles.noSlotsSubtext}>
              All inspection slots for this date are booked or have passed. Please pick another date on the calendar.
            </Text>
          </View>
        ) : (
          <View style={styles.timeSlotsGrid}>
            {availableSlots.map((slot) => {
              const isSelected = selectedSlotId === slot.id;
              const slotLabel = slot.end_time
                ? `${slot.start_time} - ${slot.end_time}`
                : slot.start_time;
              return (
                <TouchableOpacity
                  key={slot.id}
                  activeOpacity={0.85}
                  onPress={() => handleSelectSlot(slot)}
                  style={[styles.timeBtn, isSelected && styles.timeBtnSelected]}
                >
                  <Text style={[styles.timeBtnText, isSelected && styles.timeBtnTextSelected]}>
                    {slotLabel}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Selected Summary Card */}
        {selectedSlotId ? (
          <Text style={styles.summaryText}>
            {formattedSummary} is your preferred time for inspection
          </Text>
        ) : (
          <Text style={styles.summaryText}>
            Select an available time slot above to proceed with booking
          </Text>
        )}

        {/* Pre-Confirmation Inspection Escrow & Protection Policy (M-15) */}
        {inspectionFeeNum > 0 && (
          <View style={styles.policyCard}>
            <View style={styles.policyHeaderRow}>
              <Ionicons name="shield-checkmark" size={18} color={Palette.primary.darkGreen} />
              <Text style={styles.policyTitle}>Inspection Escrow & Protection Policy</Text>
            </View>

            <View style={styles.policyBlock}>
              <Text style={styles.policyBlockHeading}>Escrow Protection</Text>
              <Text style={styles.policyBlockBody}>
                Your inspection fee of {inspectionFeeDisplay} is held securely in Renta Escrow. Funds are never released to the host upfront. Payout only happens after both you and the host confirm the inspection took place.
              </Text>
            </View>

            <View style={styles.policyBlock}>
              <Text style={styles.policyBlockHeading}>Non-Refundable Escrow & Community Rating</Text>
              <Text style={styles.policyBlockBody}>
                • In accordance with Renta platform rules, inspection fees are non-refundable once booked.{'\n'}
                • If a host does not show up, misrepresents the property, or cancels unfairly, funds remain locked in escrow against unauthorized payout.{'\n'}
                • You have direct platform enforcement: after your inspection window, submit a 1–10 Property Inventory Rating and review. Your rating directly alerts future renters, protects the community, and impacts the host&apos;s reputation.
              </Text>
            </View>

            <View style={styles.policyBlock}>
              <Text style={styles.policyBlockHeading}>Rescheduling</Text>
              <Text style={styles.policyBlockBody}>
                If your timing changes, please message the host in-app to agree on a new slot time before your scheduled window.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.policyCheckboxRow}
              activeOpacity={0.8}
              onPress={() => setEscrowPolicyAccepted((prev) => !prev)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: escrowPolicyAccepted }}
            >
              <View
                style={[
                  styles.policyCheckboxBox,
                  escrowPolicyAccepted && styles.policyCheckboxBoxChecked,
                ]}
              >
                {escrowPolicyAccepted && (
                  <Ionicons name="checkmark" size={14} color={Palette.neutrals.white} />
                )}
              </View>
              <Text style={styles.policyCheckboxLabel}>
                I understand that my inspection fee is held in escrow until dual confirmation and agree to Renta&apos;s Inspection & Rating Policy.
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Action Button */}
        <TouchableOpacity
          style={[
            styles.confirmBtn,
            (!selectedSlotId || isBooking || (inspectionFeeNum > 0 && !escrowPolicyAccepted)) &&
              styles.confirmBtnDisabled,
          ]}
          activeOpacity={0.85}
          disabled={!selectedSlotId || isBooking || (inspectionFeeNum > 0 && !escrowPolicyAccepted)}
          onPress={handleConfirmSchedule}
        >
          {isBooking ? (
            <ActivityIndicator color={Palette.neutrals.white} size="small" />
          ) : (
            <Text style={styles.confirmBtnText}>
              {inspectionFeeNum > 0
                ? `Pay ${inspectionFeeDisplay} & Confirm Booking`
                : 'Confirm Inspection Booking'}
            </Text>
          )}
        </TouchableOpacity>

        <Text style={styles.footnoteText}>
          Inspection Guidelines: Please arrive on time during your daylight appointment. Confirm attendance on your calendar once the host arrives.
        </Text>
      </ScrollView>

      {/* Safety Terms & Inspection Guidelines Modal */}
      <Modal
        visible={safetyModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setSafetyModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSafetyModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons name="shield-checkmark" size={22} color={Palette.primary.darkGreen} />
                <Text style={styles.modalTitle}>Inspection Safety Terms</Text>
              </View>
              <TouchableOpacity onPress={() => setSafetyModalVisible(false)}>
                <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 380 }}>
              <View style={styles.safetyItem}>
                <Ionicons name="sunny-outline" size={20} color="#D97706" style={styles.safetyIcon} />
                <View style={styles.safetyTextWrap}>
                  <Text style={styles.safetyItemTitle}>Daylight Inspections Only</Text>
                  <Text style={styles.safetyItemDesc}>
                    Always schedule and attend inspections during daytime hours (between 8:00 AM and 5:00 PM). Never inspect properties after dark.
                  </Text>
                </View>
              </View>

              <View style={styles.safetyItem}>
                <Ionicons name="lock-closed-outline" size={20} color={Palette.primary.darkGreen} style={styles.safetyIcon} />
                <View style={styles.safetyTextWrap}>
                  <Text style={styles.safetyItemTitle}>Never Pay Cash Directly</Text>
                  <Text style={styles.safetyItemDesc}>
                    All inspection fees and rent commitments must be transacted through TapRent Escrow. Never send funds to an agent or landlord&apos;s private bank account directly.
                  </Text>
                </View>
              </View>

              <View style={styles.safetyItem}>
                <Ionicons name="people-outline" size={20} color="#2563EB" style={styles.safetyIcon} />
                <View style={styles.safetyTextWrap}>
                  <Text style={styles.safetyItemTitle}>Go With A Companion</Text>
                  <Text style={styles.safetyItemDesc}>
                    Whenever possible, bring a friend, family member, or trusted partner along with you to the property inspection.
                  </Text>
                </View>
              </View>

              <View style={styles.safetyItem}>
                <Ionicons name="alert-circle-outline" size={20} color="#EF4444" style={styles.safetyIcon} />
                <View style={styles.safetyTextWrap}>
                  <Text style={styles.safetyItemTitle}>Report Suspicious Listings</Text>
                  <Text style={styles.safetyItemDesc}>
                    If the property does not match descriptions or the host demands unapproved fees, report the host immediately through TapRent.
                  </Text>
                </View>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setSafetyModalVisible(false)}
              activeOpacity={0.85}
            >
              <Text style={styles.modalCloseBtnText}>I Understand & Agree</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Inspection Booking Confirmation Modal */}
      <Modal
        visible={escrowModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setEscrowModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setEscrowModalVisible(false)}
        >
          <View style={styles.escrowCardContainer} onStartShouldSetResponder={() => true}>
            <View style={styles.escrowCardHeader}>
              <View style={styles.escrowIconBadge}>
                <Ionicons name="calendar-outline" size={24} color={Palette.primary.darkGreen} />
              </View>
              <TouchableOpacity onPress={() => setEscrowModalVisible(false)}>
                <Ionicons name="close" size={22} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.escrowCardTitle}>Inspection Scheduled</Text>

            <Text style={styles.escrowCardBody}>
              Your inspection for{' '}
              <Text style={{ fontFamily: 'P700', color: Palette.neutrals.ink }}>
                {createdBookingDetails?.formattedDateStr}
              </Text>{' '}
              has been submitted. The host will review your request.
            </Text>

            <View style={styles.escrowProtectionPill}>
              <Ionicons name="checkmark-circle" size={16} color="#059669" />
              <Text style={styles.escrowProtectionPillText}>
                Status: Pending Host Confirmation
              </Text>
            </View>

            {/* Two Equal-Width Well-Formatted Action Buttons */}
            <View style={styles.escrowActionRow}>
              <TouchableOpacity
                style={styles.escrowOutlineBtn}
                activeOpacity={0.8}
                onPress={() => setEscrowModalVisible(false)}
              >
                <Text style={styles.escrowOutlineBtnText}>Dismiss</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.escrowPrimaryBtn}
                activeOpacity={0.85}
                onPress={() => {
                  setEscrowModalVisible(false);
                  router.push('/(app)/profile/calendar');
                }}
              >
                <Text style={styles.escrowPrimaryBtnText}>View in Calendar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Paystack Checkout Modal for Paid Inspections */}
      <PaystackCheckoutModal
        visible={paystackModalVisible}
        checkoutUrl={paystackCheckoutUrl}
        initialReference={paystackReference}
        planName={`Inspection Fee: ${propertyDetails?.title || 'Property'}`}
        amountFormatted={inspectionFeeDisplay}
        onClose={handlePaystackClose}
        onCancel={handlePaystackClose}
        onSuccess={handlePaystackSuccess}
        onVerifyEntitlement={handleVerifyInspectionPayment}
      />
    </SafeAreaView >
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
    backgroundColor: Palette.neutrals.white,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  calendarCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: SpacingScale.md,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.md,
  },
  monthTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 16,
  },
  arrowRow: {
    flexDirection: 'row',
    gap: 12,
  },
  navBtn: {
    padding: 4,
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingBottom: 8,
    marginBottom: 8,
  },
  weekDayText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
    width: 36,
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
  },
  dateCell: {
    width: 38,
    height: 38,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 3,
  },
  dateCellMuted: {
    opacity: 0.3,
  },
  dateCellPast: {
    backgroundColor: '#F3F4F6',
    opacity: 0.3,
  },
  dateCellHasInspection: {
    backgroundColor: Palette.primary.darkGreen,
  },
  dateCellSelected: {
    borderWidth: 2,
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.neutrals.white,
  },
  dateCellText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ink,
  },
  dateCellTextPast: {
    color: '#9CA3AF',
    textDecorationLine: 'line-through',
  },
  dateCellTextMuted: {
    color: Palette.neutrals.ash,
  },
  dateCellTextHasInspection: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  dateCellTextSelected: {
    color: Palette.primary.darkGreen,
    fontFamily: 'P700',
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: SpacingScale.md,
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  legendSquare: {
    width: 16,
    height: 16,
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 3,
  },
  legendText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    flex: 1,
    fontSize: 11,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeBtn: {
    minWidth: '47%',
    flexGrow: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  timeBtnSelected: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  timeBtnText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  timeBtnTextSelected: {
    color: Palette.neutrals.white,
  },
  slotsLoadingWrap: {
    paddingVertical: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  slotsLoadingText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  noSlotsWrap: {
    padding: SpacingScale.lg,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginVertical: 4,
  },
  noSlotsTitle: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginTop: 4,
  },
  noSlotsSubtext: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 16,
  },
  summaryText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    marginVertical: 4,
  },
  policyCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    padding: SpacingScale.md,
    gap: 10,
  },
  policyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  policyTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    flexShrink: 1,
  },
  policyBlock: {
    gap: 3,
  },
  policyBlockHeading: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 12,
  },
  policyBlockBody: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    fontSize: 11.5,
    lineHeight: 17,
  },
  policyCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  policyCheckboxBox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Palette.neutrals.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  policyCheckboxBoxChecked: {
    backgroundColor: Palette.primary.darkGreen,
  },
  policyCheckboxLabel: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 11.5,
    lineHeight: 17,
    flex: 1,
  },
  confirmBtn: {
    backgroundColor: Palette.primary.darkGreen,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  confirmBtnDisabled: {
    backgroundColor: '#9CA3AF',
    opacity: 0.7,
  },
  confirmBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  footnoteText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 16,
    marginBottom: SpacingScale.lg,
  },
  escrowBanner: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 14,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  escrowTextContent: {
    flex: 1,
  },
  escrowTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  escrowSubtext: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    fontSize: 11,
    lineHeight: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  modalTitle: {
    ...Typography.h4,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  safetyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  safetyIcon: {
    marginTop: 2,
  },
  safetyTextWrap: {
    flex: 1,
  },
  safetyItemTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: 2,
  },
  safetyItemDesc: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  modalCloseBtn: {
    backgroundColor: Palette.primary.darkGreen,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  modalCloseBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
  escrowCardContainer: {
    width: '100%',
    backgroundColor: Palette.neutrals.white,
    borderRadius: 20,
    padding: 22,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  escrowCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  escrowIconBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Palette.primary.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  escrowCardTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
    marginBottom: 8,
  },
  escrowCardBody: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 20,
    marginBottom: 14,
  },
  escrowProtectionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    marginBottom: 20,
  },
  escrowProtectionPillText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: '#059669',
  },
  escrowActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  escrowOutlineBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  escrowOutlineBtnText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: '#374151',
  },
  escrowPrimaryBtn: {
    flex: 1.3,
    height: 46,
    borderRadius: 12,
    backgroundColor: Palette.primary.darkGreen,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  escrowPrimaryBtnText: {
    fontSize: 13,
    fontFamily: 'P700',
    color: Palette.neutrals.white,
  },
});
