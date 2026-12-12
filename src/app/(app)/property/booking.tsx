import { PaystackCheckoutModal } from '@/components/billing';
import { EmptyState } from '@/components/ui/empty-state';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
import { DAYS_HEADER, usePropertyBooking } from '@/hooks/usePropertyBooking';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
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
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export default function InspectionBookingScreen() {
  const [safetyModalVisible, setSafetyModalVisible] = useState(false);
  const [escrowPolicyAccepted, setEscrowPolicyAccepted] = useState(false);
  const insets = useSafeAreaInsets();
  const bottomBarPadding = Math.max(insets.bottom, SpacingScale.md);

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
    isMissingPropertyId,
    isLoadingProperty,
    isPropertyError,
    handleRetryProperty,
    isListingUnavailable,
    unavailableReason,
    inspectionFeeNum,
    inspectionFeeDisplay,
    paymentMethod,
    setPaymentMethod,
    walletBalance,
    isWalletFrozen,
    canPayWithWallet,
    isLoadingWallet,
    paystackModalVisible,
    paystackCheckoutUrl,
    paystackReference,
    handlePaystackSuccess,
    handlePaystackClose,
    handleVerifyInspectionPayment,
  } = usePropertyBooking();

  const headerRightAction = (
    <TouchableOpacity
      style={styles.safetyHeaderBtn}
      activeOpacity={0.75}
      onPress={() => setSafetyModalVisible(true)}
      accessibilityRole="button"
      accessibilityLabel="Inspection safety guidelines"
    >
      <Ionicons name="shield-checkmark-outline" size={20} color={Palette.primary.forestGreen} />
    </TouchableOpacity>
  );

  if (isMissingPropertyId) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <ScreenHeader title="Book Inspection" variant="light" onBack={() => router.back()} />
        <View style={styles.unavailableContainer}>
          <EmptyState
            variant="empty"
            iconName="home-outline"
            title="Property Not Selected"
            subtitle="Choose a property listing first before scheduling an inspection."
            actionLabel="Go Back"
            onAction={() => router.back()}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (isLoadingProperty && !propertyDetails) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <ScreenHeader title="Book Inspection" variant="light" onBack={() => router.back()} />
        <View style={styles.unavailableContainer}>
          <ActivityIndicator size="large" color={Palette.primary.forestGreen} />
          <Text style={styles.slotsLoadingText}>Loading property details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (isPropertyError || !propertyDetails) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <ScreenHeader title="Book Inspection" variant="light" onBack={() => router.back()} />
        <View style={styles.unavailableContainer}>
          <EmptyState
            variant="error"
            iconName="cloud-offline-outline"
            title="Unable to Load Property"
            subtitle="We couldn't verify this listing's details or inspection fee. Please check your connection and try again."
            actionLabel="Retry"
            onAction={handleRetryProperty}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (isListingUnavailable) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
        <ScreenHeader title="Book Inspection" variant="light" onBack={() => router.back()} />
        <View style={styles.unavailableContainer}>
          <EmptyState
            variant="empty"
            iconName="ban-outline"
            title={
              unavailableReason === 'sold'
                ? 'Property Sold'
                : unavailableReason === 'rented'
                  ? 'Property Rented'
                  : 'Listing Unavailable'
            }
            subtitle={
              unavailableReason === 'sold'
                ? 'This property has been sold and is no longer accepting inspection bookings.'
                : unavailableReason === 'rented'
                  ? 'This property has been rented and is no longer accepting inspection bookings.'
                  : 'This listing is currently unavailable for inspection bookings.'
            }
            actionLabel="Back to Listing"
            onAction={() => router.back()}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      <ScreenHeader
        title="Book Inspection"
        variant="light"
        onBack={() => router.back()}
        rightAction={headerRightAction}
      />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 112 + bottomBarPadding },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Property & Fee Context Card */}
        <View style={styles.propertyContextCard}>
          <View style={styles.propertyContextTop}>
            <View style={styles.propertyContextMeta}>
              <Text style={styles.propertyContextEyebrow}>Property to Inspect</Text>
              <Text style={styles.propertyContextTitle} numberOfLines={2}>
                {propertyDetails?.title || 'Property Inspection'}
              </Text>
              {Boolean(propertyDetails?.location) && (
                <View style={styles.propertyLocationRow}>
                  <Ionicons name="location-outline" size={13} color={Palette.neutrals.ash} />
                  <Text style={styles.propertyLocationText} numberOfLines={1}>
                    {propertyDetails?.location}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <View style={styles.feeDivider} />

          <View style={styles.feeSummaryRow}>
            <View style={styles.feeSummaryLeft}>
              <Text style={styles.feeSummaryLabel}>Inspection Fee</Text>
              <Text style={styles.feeSummarySub}>
                {inspectionFeeNum > 0
                  ? 'Held in TAPRENT Escrow until dual confirmation'
                  : 'No charge for this inspection'}
              </Text>
            </View>
            <View
              style={[
                styles.feePill,
                inspectionFeeNum > 0 ? styles.feePillPaid : styles.feePillFree,
              ]}
            >
              <Text
                style={[
                  styles.feePillText,
                  inspectionFeeNum > 0 ? styles.feePillTextPaid : styles.feePillTextFree,
                ]}
              >
                {inspectionFeeNum > 0 ? inspectionFeeDisplay : 'Free'}
              </Text>
            </View>
          </View>
        </View>

        {/* Step 1: Select Date */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Select Date
          </Text>
        </View>

        <View style={styles.calendarCard}>
          <View style={styles.monthHeader}>
            <Text style={styles.monthTitle}>{monthTitle}</Text>
            <View style={styles.arrowRow}>
              <TouchableOpacity
                style={[styles.navBtn, isPrevDisabled && styles.navBtnDisabled]}
                onPress={handlePrevMonth}
                disabled={isPrevDisabled}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Previous month"
              >
                <Ionicons name="chevron-back" size={18} color={Palette.neutrals.ink} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.navBtn}
                onPress={handleNextMonth}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel="Next month"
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
                <View key={idx} style={styles.dateCellSlot}>
                  <TouchableOpacity
                    activeOpacity={item.isPast ? 1 : 0.75}
                    disabled={item.isOtherMonth || item.isPast}
                    onPress={() => handleSelectDay(item)}
                    style={[
                      styles.dateCell,
                      item.isOtherMonth && styles.dateCellMuted,
                      item.isPast && styles.dateCellPast,
                      item.hasInspection && !isSelected && styles.dateCellHasInspection,
                      isSelected && styles.dateCellSelected,
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected, disabled: item.isOtherMonth || item.isPast }}
                  >
                    <Text
                      style={[
                        styles.dateCellText,
                        item.isOtherMonth && styles.dateCellTextMuted,
                        item.isPast && styles.dateCellTextPast,
                        item.hasInspection && !isSelected && styles.dateCellTextHasInspection,
                        isSelected && styles.dateCellTextSelected,
                      ]}
                    >
                      {item.date}
                    </Text>
                    {item.hasInspection && (
                      <View
                        style={[
                          styles.availabilityDot,
                          isSelected && styles.availabilityDotSelected,
                        ]}
                      />
                    )}
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>

          {/* Clear Legend */}
          <View style={styles.legendRow}>
            <View style={styles.legendDot} />
            <Text style={styles.legendText}>
              Dates with a green dot have available inspection slots
            </Text>
          </View>
        </View>

        {/* Step 2: Available Time Slots */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            Available Inspection Slots
          </Text>
        </View>

        {isLoadingAvailability ? (
          <View style={styles.slotsLoadingWrap}>
            <ActivityIndicator size="small" color={Palette.primary.forestGreen} />
            <Text style={styles.slotsLoadingText}>Checking available slots...</Text>
          </View>
        ) : isAvailabilityError ? (
          <View style={styles.errorSlotsWrap}>
            <Ionicons name="cloud-offline-outline" size={24} color={Palette.semantic.error} />
            <Text style={styles.errorSlotsTitle}>
              Unable to load inspection availability
            </Text>
            <Text style={styles.errorSlotsSubtext}>
              {availabilityErrorMessage || 'Could not retrieve inspection slots. Please try again.'}
            </Text>
            <TouchableOpacity
              onPress={handleRetryAvailability}
              activeOpacity={0.85}
              style={styles.retrySlotsBtn}
              accessibilityRole="button"
              accessibilityLabel="Retry loading availability"
            >
              <Text style={styles.retrySlotsBtnText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : availableSlots.length === 0 ? (
          <View style={styles.noSlotsWrap}>
            <Ionicons name="calendar-outline" size={24} color={Palette.neutrals.silver} />
            <Text style={styles.noSlotsTitle}>No slots available for this date</Text>
            <Text style={styles.noSlotsSubtext}>
              All inspection slots for this date are booked or have passed. Select another date with a green dot above.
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
                  activeOpacity={0.8}
                  onPress={() => handleSelectSlot(slot)}
                  style={[styles.timeBtn, isSelected && styles.timeBtnSelected]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                >
                  <Ionicons
                    name={isSelected ? 'checkmark-circle' : 'time-outline'}
                    size={15}
                    color={isSelected ? Palette.neutrals.white : Palette.neutrals.ash}
                  />
                  <Text style={[styles.timeBtnText, isSelected && styles.timeBtnTextSelected]}>
                    {slotLabel}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Selected Appointment Summary */}
        {selectedSlotId ? (
          <View style={styles.selectedSummaryCard}>
            <Ionicons name="calendar-outline" size={18} color={Palette.primary.forestGreen} />
            <View style={styles.selectedSummaryBody}>
              <Text style={styles.selectedSummaryLabel}>Selected Appointment</Text>
              <Text style={styles.selectedSummaryValue}>{formattedSummary}</Text>
            </View>
          </View>
        ) : (
          <Text style={styles.summaryHintText}>
            Select an available time slot above to continue
          </Text>
        )}

        {/* Pre-Confirmation Inspection Escrow & Protection Policy (M-15) */}
        {inspectionFeeNum > 0 && (
          <View style={styles.policyCard}>
            <View style={styles.policyHeaderRow}>
              <Ionicons name="shield-checkmark" size={18} color={Palette.primary.forestGreen} />
              <Text style={styles.policyTitle}>Inspection Escrow & Protection Policy</Text>
            </View>

            <View style={styles.policyBlock}>
              <Text style={styles.policyBlockHeading}>Escrow Protection</Text>
              <Text style={styles.policyBlockBody}>
                Your inspection fee of {inspectionFeeDisplay} is held securely in TAPRENT Escrow. Funds are never released to the host upfront. Payout only happens after both you and the host confirm the inspection took place.
              </Text>
            </View>

            <View style={styles.policyBlock}>
              <Text style={styles.policyBlockHeading}>Inspection Refund Policy &amp; Community Rating</Text>
              <Text style={styles.policyBlockBody}>
                • Inspection fees are refundable ONLY if the inspection did not take place, subject to admin review and confirmation.{'\n'}
                • Approved refunds are processed back to your TAPRENT wallet only.{'\n'}
                • If a host does not show up or cancels unfairly, funds remain locked in escrow and you can submit a refund request directly from your Calendar.{'\n'}
                • After your inspection window, submit a 1–10 Property Inventory Rating and review to help protect the TAPRENT community.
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
                I understand that my inspection fee is held in escrow until dual confirmation and agree to TAPRENT&apos;s Inspection & Rating Policy.
              </Text>
            </TouchableOpacity>

            {/* Payment Method Selector (Wallet vs Paystack) */}
            <View style={styles.paymentMethodSection}>
              <Text style={styles.paymentMethodHeading}>Payment Method</Text>
              <View style={styles.paymentMethodOptions}>
                <TouchableOpacity
                  style={[
                    styles.paymentMethodCard,
                    paymentMethod === 'paystack' && styles.paymentMethodCardActive,
                  ]}
                  activeOpacity={0.8}
                  onPress={() => setPaymentMethod('paystack')}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: paymentMethod === 'paystack' }}
                >
                  <View style={styles.paymentMethodLeft}>
                    <View
                      style={[
                        styles.paymentMethodIconWrap,
                        paymentMethod === 'paystack' && styles.paymentMethodIconWrapActive,
                      ]}
                    >
                      <Ionicons
                        name="card-outline"
                        size={18}
                        color={
                          paymentMethod === 'paystack'
                            ? Palette.primary.forestGreen
                            : Palette.neutrals.slate
                        }
                      />
                    </View>
                    <View style={styles.paymentMethodTextWrap}>
                      <Text style={styles.paymentMethodTitle}>Paystack Checkout</Text>
                      <Text style={styles.paymentMethodSubtitle}>
                        Card, Bank Transfer, or USSD
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.paymentMethodRadio,
                      paymentMethod === 'paystack' && styles.paymentMethodRadioActive,
                    ]}
                  >
                    {paymentMethod === 'paystack' && <View style={styles.paymentMethodRadioDot} />}
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.paymentMethodCard,
                    paymentMethod === 'wallet' && styles.paymentMethodCardActive,
                    !canPayWithWallet && !isLoadingWallet && styles.paymentMethodCardDisabled,
                  ]}
                  activeOpacity={canPayWithWallet ? 0.8 : 1}
                  disabled={!canPayWithWallet}
                  onPress={() => {
                    if (canPayWithWallet) setPaymentMethod('wallet');
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{
                    selected: paymentMethod === 'wallet',
                    disabled: !canPayWithWallet,
                  }}
                >
                  <View style={styles.paymentMethodLeft}>
                    <View
                      style={[
                        styles.paymentMethodIconWrap,
                        paymentMethod === 'wallet' && styles.paymentMethodIconWrapActive,
                      ]}
                    >
                      <Ionicons
                        name="wallet-outline"
                        size={18}
                        color={
                          paymentMethod === 'wallet'
                            ? Palette.primary.forestGreen
                            : Palette.neutrals.slate
                        }
                      />
                    </View>
                    <View style={styles.paymentMethodTextWrap}>
                      <Text style={styles.paymentMethodTitle}>TAPRENT Wallet</Text>
                      <Text
                        style={[
                          styles.paymentMethodSubtitle,
                          !canPayWithWallet && !isLoadingWallet && styles.paymentMethodWarning,
                        ]}
                      >
                        {isLoadingWallet
                          ? 'Checking balance...'
                          : isWalletFrozen
                            ? 'Wallet is currently frozen'
                            : canPayWithWallet
                              ? `Available: ₦${walletBalance.toLocaleString()}`
                              : `Insufficient balance (₦${walletBalance.toLocaleString()})`}
                      </Text>
                    </View>
                  </View>
                  <View
                    style={[
                      styles.paymentMethodRadio,
                      paymentMethod === 'wallet' && styles.paymentMethodRadioActive,
                    ]}
                  >
                    {paymentMethod === 'wallet' && <View style={styles.paymentMethodRadioDot} />}
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        <Text style={styles.footnoteText}>
          Arrive on time during your daylight appointment and confirm attendance on your calendar once the host arrives.
        </Text>
      </ScrollView>

      {/* Safe-Area Aware Sticky Confirm Bar */}
      <View style={[styles.stickyFooter, { paddingBottom: bottomBarPadding }]}>
        <TouchableOpacity
          style={[
            styles.confirmBtn,
            (!selectedSlotId || isBooking || (inspectionFeeNum > 0 && !escrowPolicyAccepted)) &&
              styles.confirmBtnDisabled,
          ]}
          activeOpacity={0.85}
          disabled={!selectedSlotId || isBooking || (inspectionFeeNum > 0 && !escrowPolicyAccepted)}
          onPress={handleConfirmSchedule}
          accessibilityRole="button"
        >
          {isBooking ? (
            <ActivityIndicator color={Palette.neutrals.white} size="small" />
          ) : (
            <Text style={styles.confirmBtnText}>
              {inspectionFeeNum > 0
                ? paymentMethod === 'wallet'
                  ? `Pay ${inspectionFeeDisplay} from Wallet & Confirm`
                  : `Pay ${inspectionFeeDisplay} & Confirm Booking`
                : 'Confirm Inspection Booking'}
            </Text>
          )}
        </TouchableOpacity>
      </View>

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
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleRow}>
                <Ionicons name="shield-checkmark" size={20} color={Palette.primary.forestGreen} />
                <Text style={styles.modalTitle}>Inspection Safety Guidelines</Text>
              </View>
              <TouchableOpacity
                style={styles.modalCloseIconBtn}
                onPress={() => setSafetyModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Close safety guidelines"
              >
                <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScroll}>
              <View style={styles.safetyItem}>
                <Ionicons name="sunny-outline" size={20} color="#B45309" style={styles.safetyIcon} />
                <View style={styles.safetyTextWrap}>
                  <Text style={styles.safetyItemTitle}>Daylight Inspections Only</Text>
                  <Text style={styles.safetyItemDesc}>
                    Always schedule and attend inspections during daytime hours (between 8:00 AM and 5:00 PM). Never inspect properties after dark.
                  </Text>
                </View>
              </View>

              <View style={styles.safetyItem}>
                <Ionicons name="lock-closed-outline" size={20} color={Palette.primary.forestGreen} style={styles.safetyIcon} />
                <View style={styles.safetyTextWrap}>
                  <Text style={styles.safetyItemTitle}>Never Pay Cash Directly</Text>
                  <Text style={styles.safetyItemDesc}>
                    All inspection fees and rent commitments must be transacted through TAPRENT Escrow. Never send funds to an agent or landlord&apos;s private bank account directly.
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
                <Ionicons name="alert-circle-outline" size={20} color={Palette.semantic.error} style={styles.safetyIcon} />
                <View style={styles.safetyTextWrap}>
                  <Text style={styles.safetyItemTitle}>Report Suspicious Listings</Text>
                  <Text style={styles.safetyItemDesc}>
                    If the property does not match descriptions or the host demands unapproved fees, report the host immediately through TAPRENT.
                  </Text>
                </View>
              </View>
            </ScrollView>

            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={() => setSafetyModalVisible(false)}
              activeOpacity={0.85}
              accessibilityRole="button"
            >
              <Text style={styles.modalCloseBtnText}>Got It</Text>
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
                <Ionicons name="checkmark-circle" size={26} color={Palette.primary.forestGreen} />
              </View>
              <TouchableOpacity
                style={styles.modalCloseIconBtn}
                onPress={() => setEscrowModalVisible(false)}
                accessibilityRole="button"
                accessibilityLabel="Close confirmation"
              >
                <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>

            <Text style={styles.escrowCardTitle}>Inspection Scheduled</Text>

            <Text style={styles.escrowCardBody}>
              Your inspection for{' '}
              <Text style={styles.escrowCardDateHighlight}>
                {createdBookingDetails?.formattedDateStr}
              </Text>{' '}
              has been submitted. The host will review and confirm your appointment.
            </Text>

            <View style={styles.escrowProtectionPill}>
              <Ionicons name="time-outline" size={16} color={Palette.primary.forestGreen} />
              <Text style={styles.escrowProtectionPillText}>
                {createdBookingDetails?.status === 'confirmed'
                  ? 'Status: Confirmed'
                  : 'Status: Pending Host Confirmation'}
              </Text>
            </View>

            <View style={styles.escrowActionRow}>
              <TouchableOpacity
                style={styles.escrowOutlineBtn}
                activeOpacity={0.8}
                onPress={() => setEscrowModalVisible(false)}
                accessibilityRole="button"
              >
                <Text style={styles.escrowOutlineBtnText}>Done</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.escrowPrimaryBtn}
                activeOpacity={0.85}
                onPress={() => {
                  setEscrowModalVisible(false);
                  router.push('/(app)/profile/calendar');
                }}
                accessibilityRole="button"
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  safetyHeaderBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unavailableContainer: {
    flex: 1,
    backgroundColor: Surface.canvas,
    justifyContent: 'center',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  scrollContent: {
    flexGrow: 1,
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    gap: SpacingScale.md,
  },
  propertyContextCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
    gap: SpacingScale.sm,
  },
  propertyContextTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  propertyContextMeta: {
    flex: 1,
    gap: 2,
  },
  propertyContextEyebrow: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.neutrals.ash,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  propertyContextTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    fontSize: 16,
    lineHeight: 22,
    color: Palette.neutrals.ink,
  },
  propertyLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  propertyLocationText: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    flex: 1,
  },
  feeDivider: {
    height: 1,
    backgroundColor: Surface.hairline,
  },
  feeSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  feeSummaryLeft: {
    flex: 1,
    gap: 2,
  },
  feeSummaryLabel: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  feeSummarySub: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  feePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radii.pill,
  },
  feePillFree: {
    backgroundColor: Surface.tint,
  },
  feePillPaid: {
    backgroundColor: '#FEF3C7',
  },
  feePillText: {
    fontSize: 13,
    fontFamily: 'P700',
  },
  feePillTextFree: {
    color: Palette.primary.forestGreen,
  },
  feePillTextPaid: {
    color: '#92400E',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sectionTitle: {
    ...Typography.h4,
    fontFamily: 'P700',
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  calendarCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.sm,
  },
  monthTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 16,
  },
  arrowRow: {
    flexDirection: 'row',
    gap: SpacingScale.xs,
  },
  navBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navBtnDisabled: {
    opacity: 0.35,
  },
  weekDaysRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    paddingBottom: SpacingScale.sm,
    marginBottom: SpacingScale.sm,
  },
  weekDayText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.neutrals.ash,
    width: '14.2857%',
    textAlign: 'center',
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dateCellSlot: {
    width: '14.2857%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 2,
  },
  dateCell: {
    width: 40,
    height: 40,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateCellMuted: {
    opacity: 0.25,
  },
  dateCellPast: {
    opacity: 0.35,
  },
  dateCellHasInspection: {
    backgroundColor: Surface.tint,
  },
  dateCellSelected: {
    backgroundColor: Palette.primary.forestGreen,
  },
  dateCellText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.ink,
  },
  dateCellTextPast: {
    color: Palette.neutrals.silver,
  },
  dateCellTextMuted: {
    color: Palette.neutrals.ash,
  },
  dateCellTextHasInspection: {
    color: Palette.primary.forestGreen,
    fontFamily: 'P700',
  },
  dateCellTextSelected: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  availabilityDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Palette.primary.forestGreen,
    marginTop: 2,
  },
  availabilityDotSelected: {
    backgroundColor: Palette.neutrals.white,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.md,
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Palette.primary.forestGreen,
  },
  legendText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    flex: 1,
    fontSize: 12,
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
  },
  timeBtn: {
    minWidth: '47%',
    flexGrow: 1,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.inputBorder,
    backgroundColor: Surface.card,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 10,
  },
  timeBtnSelected: {
    backgroundColor: Palette.primary.forestGreen,
    borderColor: Palette.primary.forestGreen,
  },
  timeBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 13,
  },
  timeBtnTextSelected: {
    color: Palette.neutrals.white,
  },
  slotsLoadingWrap: {
    paddingVertical: SpacingScale.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpacingScale.sm,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  slotsLoadingText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 13,
    color: Palette.neutrals.ash,
  },
  errorSlotsWrap: {
    padding: SpacingScale.lg,
    borderRadius: Radii.lg,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  errorSlotsTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: '#991B1B',
    textAlign: 'center',
  },
  errorSlotsSubtext: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: '#B91C1C',
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
  },
  retrySlotsBtn: {
    marginTop: SpacingScale.xs,
    minHeight: 40,
    paddingHorizontal: SpacingScale.lg,
    borderRadius: Radii.md,
    backgroundColor: Palette.semantic.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retrySlotsBtnText: {
    color: Palette.neutrals.white,
    fontFamily: 'P600',
    fontSize: 13,
  },
  noSlotsWrap: {
    padding: SpacingScale.lg,
    borderRadius: Radii.lg,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  noSlotsTitle: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  noSlotsSubtext: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
  },
  selectedSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    borderRadius: Radii.md,
    padding: SpacingScale.md,
  },
  selectedSummaryBody: {
    flex: 1,
    gap: 2,
  },
  selectedSummaryLabel: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.primary.forestGreen,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  selectedSummaryValue: {
    ...Typography.bodyS,
    fontFamily: 'P600',
    fontSize: 13,
    color: Palette.neutrals.ink,
    lineHeight: 18,
  },
  summaryHintText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  policyCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    padding: SpacingScale.md,
    gap: 12,
  },
  policyHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  policyTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
    flexShrink: 1,
  },
  policyBlock: {
    gap: 3,
  },
  policyBlockHeading: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    fontSize: 12.5,
  },
  policyBlockBody: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    fontSize: 12,
    lineHeight: 18,
  },
  policyCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingTop: SpacingScale.sm,
    minHeight: TouchTarget.min,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  policyCheckboxBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Surface.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  policyCheckboxBoxChecked: {
    backgroundColor: Palette.primary.forestGreen,
  },
  policyCheckboxLabel: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  footnoteText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
  },
  stickyFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Surface.card,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
    paddingHorizontal: SpacingScale.md,
    paddingTop: 12,
  },
  confirmBtn: {
    backgroundColor: Palette.primary.forestGreen,
    minHeight: 48,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.md,
  },
  confirmBtnDisabled: {
    backgroundColor: Palette.neutrals.silver,
  },
  confirmBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    fontSize: 15,
    color: Palette.neutrals.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SpacingScale.md,
    paddingBottom: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
    flex: 1,
  },
  modalTitle: {
    ...Typography.h4,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flexShrink: 1,
  },
  modalCloseIconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -SpacingScale.sm,
  },
  modalScroll: {
    maxHeight: 380,
  },
  safetyItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: SpacingScale.md,
  },
  safetyIcon: {
    marginTop: 2,
  },
  safetyTextWrap: {
    flex: 1,
  },
  safetyItemTitle: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: 2,
  },
  safetyItemDesc: {
    ...Typography.caption,
    fontFamily: 'P400',
    fontSize: 12.5,
    color: Palette.neutrals.charcoal,
    lineHeight: 18,
  },
  modalCloseBtn: {
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: Radii.md,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SpacingScale.sm,
  },
  modalCloseBtnText: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  escrowCardContainer: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  escrowCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SpacingScale.sm,
  },
  escrowIconBadge: {
    width: 48,
    height: 48,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  escrowCardTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    marginBottom: SpacingScale.xs,
  },
  escrowCardBody: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.charcoal,
    lineHeight: 20,
    marginBottom: SpacingScale.md,
  },
  escrowCardDateHighlight: {
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  escrowProtectionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Surface.tint,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radii.md,
    marginBottom: SpacingScale.lg,
  },
  escrowProtectionPillText: {
    fontSize: 12.5,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  escrowActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  escrowOutlineBtn: {
    flex: 1,
    minHeight: 46,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.sm,
  },
  escrowOutlineBtnText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  escrowPrimaryBtn: {
    flex: 1.3,
    minHeight: 46,
    borderRadius: Radii.md,
    backgroundColor: Palette.primary.forestGreen,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.sm,
  },
  escrowPrimaryBtnText: {
    fontSize: 14,
    fontFamily: 'P600',
    color: Palette.neutrals.white,
  },
  paymentMethodSection: {
    marginTop: SpacingScale.md,
    paddingTop: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  paymentMethodHeading: {
    fontSize: 13.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    marginBottom: SpacingScale.sm,
  },
  paymentMethodOptions: {
    gap: SpacingScale.sm,
  },
  paymentMethodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    backgroundColor: Palette.neutrals.white,
  },
  paymentMethodCardActive: {
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Surface.tint,
  },
  paymentMethodCardDisabled: {
    opacity: 0.55,
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  paymentMethodIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentMethodIconWrapActive: {
    backgroundColor: Palette.neutrals.white,
  },
  paymentMethodTextWrap: {
    flex: 1,
  },
  paymentMethodTitle: {
    fontSize: 13.5,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  paymentMethodSubtitle: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.slate,
    marginTop: 2,
  },
  paymentMethodWarning: {
    color: Palette.semantic.error,
  },
  paymentMethodRadio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Surface.inputBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paymentMethodRadioActive: {
    borderColor: Palette.primary.forestGreen,
  },
  paymentMethodRadioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Palette.primary.forestGreen,
  },
});
