import { PaystackCheckoutModal } from '@/components/billing/PaystackCheckoutModal';
import { BoostPackageCard } from '@/components/property/boost/BoostPackageCard';
import { AppButton } from '@/components/ui/app-button';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useBoostListing } from '@/hooks/useBoostListing';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function BoostListingScreen() {
  const {
    router,
    modal,
    boostPackages,
    isCatalogLoading,
    isCatalogError,
    refetchCatalog,
    selectedPackage,
    setSelectedPackage,
    activePkg,
    selectedProperty,
    selectedPropertyId,
    setSelectedPropertyId,
    isSelectedPropertyInvalid,
    myProperties,
    isPropertiesLoading,
    isPropertiesError,
    refetchMyProperties,
    isRefreshing,
    handleRefresh,
    boostStatus,
    isInitiatingCheckout,
    isPrimeUser,
    primeCreditsRemaining,
    isPrimeCreditsExhausted,
    isWalletLoaded,
    walletAvailableBalance,
    isWalletFrozen,
    isApplyingPrimeBoost,
    handleApplyPrimeBoost,
    isCheckoutModalVisible,
    checkoutUrl,
    checkoutReference,
    verifyEntitlement,
    handleApplyBoost,
    handleCheckoutSuccess,
    handleCheckoutCancel,
    handleCloseCheckoutModal,
  } = useBoostListing();

  const [isPropertyPickerOpen, setIsPropertyPickerOpen] = useState(false);

  const hasValidPropertySelection = Boolean(
    selectedPropertyId && selectedProperty && !isSelectedPropertyInvalid
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />

      {/* Architectural Calm Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.ink} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} accessibilityRole="header">
          Boost a Listing
        </Text>
        <TouchableOpacity
          onPress={() =>
            modal.info({
              title: 'Boost a Listing',
              message:
                'Boosted listings appear at the top of search results and receive more tenant inquiries.',
            })
          }
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Boost listing information"
        >
          <Ionicons
            name="information-circle-outline"
            size={21}
            color={Palette.neutrals.ink}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={Palette.primary.forestGreen}
            colors={[Palette.primary.forestGreen]}
          />
        }
      >
        {/* Read-Only Authoritative Wallet Balance Context (shown only when loaded) */}
        {isWalletLoaded && (
          <TouchableOpacity
            style={styles.walletContextStrip}
            activeOpacity={0.8}
            onPress={() => router.push('/(app)/wallet')}
            accessibilityRole="button"
            accessibilityLabel="Open TAPRENT Wallet"
          >
            <View style={styles.walletContextLeft}>
              <Ionicons
                name="wallet-outline"
                size={16}
                color={
                  isWalletFrozen
                    ? Palette.semantic.error
                    : Palette.primary.forestGreen
                }
              />
              <Text style={styles.walletContextText} numberOfLines={1}>
                {isWalletFrozen
                  ? 'TAPRENT Wallet Frozen'
                  : `TAPRENT Wallet: ₦${walletAvailableBalance.toLocaleString('en-NG', {
                    minimumFractionDigits: 2,
                  })}`}
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={Palette.neutrals.ash}
            />
          </TouchableOpacity>
        )}

        {/* Selected Property Card / Selector */}
        <View style={styles.propertyCardSection}>
          <Text style={styles.propertySectionLabel}>Listing to Boost</Text>

          {isPropertiesError && myProperties.length === 0 ? (
            <View style={styles.stateSurface}>
              <EmptyState
                variant="error"
                iconName="cloud-offline-outline"
                title="Could Not Load Your Listings"
                subtitle="We couldn't retrieve your eligible properties. Please check your connection and retry."
                actionLabel="Retry"
                onAction={() => {
                  void refetchMyProperties();
                }}
                style={styles.embeddedEmptyState}
              />
            </View>
          ) : (
            <TouchableOpacity
              style={[
                styles.propertySelectorBox,
                hasValidPropertySelection && styles.propertySelectorBoxSelected,
                !hasValidPropertySelection && styles.propertySelectorBoxUnselected,
              ]}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel={
                selectedProperty?.title
                  ? `Selected listing: ${selectedProperty.title}`
                  : 'Select a listing to boost'
              }
              onPress={() => {
                if (myProperties.length > 0) {
                  setIsPropertyPickerOpen(true);
                } else if (!isPropertiesLoading) {
                  modal.info({
                    title: 'No Listings Found',
                    message:
                      'You have not published any properties yet. Create a listing first before applying a boost.',
                  });
                }
              }}
            >
              <View
                style={[
                  styles.propertyIconCircle,
                  hasValidPropertySelection && styles.propertyIconCircleSelected,
                ]}
              >
                <Ionicons
                  name="business-outline"
                  size={20}
                  color={
                    hasValidPropertySelection
                      ? Palette.primary.forestGreen
                      : Palette.neutrals.ash
                  }
                />
              </View>
              <View style={styles.propertyDetailsColumn}>
                <Text
                  style={[
                    styles.propertyTitleText,
                    !hasValidPropertySelection && styles.propertyTitlePlaceholder,
                  ]}
                  numberOfLines={1}
                >
                  {selectedProperty?.title ||
                    (isPropertiesLoading
                      ? 'Loading your properties...'
                      : 'Select a listing to boost')}
                </Text>
                <Text style={styles.propertyLocationText} numberOfLines={1}>
                  {selectedProperty?.location ||
                    (myProperties.length > 0
                      ? `Choose from ${myProperties.length} owned listing${myProperties.length > 1 ? 's' : ''}`
                      : isPropertiesLoading
                        ? 'Please wait...'
                        : 'No eligible properties found')}
                </Text>
              </View>
              {myProperties.length > 0 ? (
                <Ionicons
                  name="chevron-down"
                  size={18}
                  color={Palette.neutrals.ash}
                />
              ) : null}
            </TouchableOpacity>
          )}

          {/* Invalidated Property Selection Warning After Refresh */}
          {isSelectedPropertyInvalid && (
            <View style={styles.invalidSelectionBanner} accessibilityRole="alert">
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color={Palette.semantic.warning}
              />
              <Text style={styles.invalidSelectionText}>
                The previously selected listing is no longer available in your eligible listings. Please choose another property.
              </Text>
            </View>
          )}

          {/* Active Boost Status Pill if already boosted */}
          {hasValidPropertySelection && boostStatus?.is_boosted && (
            <View style={styles.activeBoostPill}>
              <Ionicons
                name="flash"
                size={14}
                color={Palette.primary.forestGreen}
              />
              <Text style={styles.activeBoostPillText}>
                Currently Boosted{' '}
                {boostStatus.days_remaining
                  ? `(${boostStatus.days_remaining}d remaining)`
                  : ''}
              </Text>
            </View>
          )}
        </View>

        {/* Prime Member 1-Click Boost Option (Verified Prime Contract) */}
        {isPrimeUser && (
          <View style={styles.primeCard}>
            <View style={styles.primeHeaderRow}>
              <View style={styles.primeBadge}>
                <Ionicons
                  name="flash"
                  size={13}
                  color={Palette.primary.forestGreen}
                />
                <Text style={styles.primeBadgeText}>PRIME BENEFIT</Text>
              </View>
              <Text style={styles.primeFreeTag}>
                {primeCreditsRemaining !== null
                  ? `${primeCreditsRemaining} Credit${primeCreditsRemaining === 1 ? '' : 's'} Remaining`
                  : 'Prime Boost'}
              </Text>
            </View>
            <Text style={styles.primeTitle}>Prime Listing Boost</Text>
            <Text style={styles.primeDescription}>
              {isPrimeCreditsExhausted
                ? 'You have used all available Prime boost credits for your current billing period. Choose a boost package below to promote another listing.'
                : 'As a verified Prime member, apply an available Prime boost credit to feature your listing at ₦0.'}
            </Text>
            <TouchableOpacity
              style={[
                styles.primeBoostBtn,
                (isApplyingPrimeBoost ||
                  !hasValidPropertySelection ||
                  isPrimeCreditsExhausted) &&
                styles.primeBoostBtnDisabled,
              ]}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Apply Prime Boost"
              onPress={() => {
                if (isPrimeCreditsExhausted) {
                  handleApplyPrimeBoost();
                  return;
                }
                if (!hasValidPropertySelection) {
                  if (myProperties.length > 0) {
                    setIsPropertyPickerOpen(true);
                  } else {
                    modal.error({
                      title: 'No Property Selected',
                      message: 'Please choose a property listing to boost.',
                    });
                  }
                  return;
                }
                handleApplyPrimeBoost();
              }}
              disabled={isApplyingPrimeBoost}
            >
              {isApplyingPrimeBoost ? (
                <ActivityIndicator size="small" color={Palette.neutrals.white} />
              ) : (
                <Ionicons
                  name={
                    isPrimeCreditsExhausted ? 'alert-circle-outline' : 'flash'
                  }
                  size={16}
                  color={Palette.neutrals.white}
                />
              )}
              <Text style={styles.primeBoostBtnText}>
                {isApplyingPrimeBoost
                  ? 'Applying Boost...'
                  : isPrimeCreditsExhausted
                    ? 'Prime Boost Credits Used'
                    : !hasValidPropertySelection
                      ? 'Select Listing to Boost'
                      : 'Apply Prime Boost (₦0)'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Dynamic Catalog Packages Section */}
        <Text style={styles.sectionHeader}>
          {isPrimeUser ? 'Additional Boost Packages' : 'Choose a Boost Package'}
        </Text>

        {isCatalogLoading ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator
              size="small"
              color={Palette.primary.forestGreen}
            />
            <Text style={styles.loadingText}>
              Fetching current boost packages...
            </Text>
          </View>
        ) : isCatalogError && boostPackages.length === 0 ? (
          <View style={styles.stateSurface}>
            <EmptyState
              variant="error"
              iconName="cloud-offline-outline"
              title="Could Not Load Boost Packages"
              subtitle="Unable to retrieve boost pricing from the server. Please retry."
              actionLabel="Retry"
              onAction={() => {
                void refetchCatalog();
              }}
              style={styles.embeddedEmptyState}
            />
          </View>
        ) : boostPackages.length > 0 ? (
          boostPackages.map((pkg) => (
            <BoostPackageCard
              key={pkg.id}
              pkg={pkg}
              isSelected={selectedPackage === pkg.id}
              onSelect={setSelectedPackage}
            />
          ))
        ) : (
          <View style={styles.stateSurface}>
            <EmptyState
              variant="empty"
              iconName="rocket-outline"
              title="No Boost Packages Available"
              subtitle="No additional boost packages are available at this time."
              style={styles.embeddedEmptyState}
            />
          </View>
        )}

        {/* Action Button for Wallet / Paystack checkout */}
        {boostPackages.length > 0 && activePkg && (
          <View style={styles.actionBtnContainer}>
            <AppButton
              title={
                !hasValidPropertySelection
                  ? 'Select a Listing to Proceed'
                  : `Proceed to Payment (${activePkg.price})`
              }
              disabled={!hasValidPropertySelection || isInitiatingCheckout}
              onPress={() => {
                if (!hasValidPropertySelection) {
                  if (myProperties.length > 0) {
                    setIsPropertyPickerOpen(true);
                  } else {
                    modal.error({
                      title: 'No Property Selected',
                      message: 'Please choose a property listing to boost.',
                    });
                  }
                  return;
                }
                handleApplyBoost();
              }}
              loading={isInitiatingCheckout}
            />
          </View>
        )}
      </ScrollView>

      {/* Property Picker Modal */}
      <Modal
        visible={isPropertyPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsPropertyPickerOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setIsPropertyPickerOpen(false)}
        >
          <View style={styles.pickerModalContent}>
            <View style={styles.pickerHeader}>
              <Text style={styles.pickerTitle}>Select Listing to Boost</Text>
              <TouchableOpacity
                onPress={() => setIsPropertyPickerOpen(false)}
                style={styles.closePickerBtn}
                accessibilityRole="button"
                accessibilityLabel="Close listing picker"
              >
                <Ionicons name="close" size={20} color={Palette.neutrals.ink} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.pickerList}>
              {myProperties.length === 0 ? (
                <EmptyState
                  variant="empty"
                  iconName="home-outline"
                  title="No Listings Found"
                  subtitle="You have no property listings to boost."
                  style={styles.embeddedEmptyState}
                />
              ) : (
                myProperties.map((p) => {
                  const isSelected = p.id === selectedPropertyId;
                  return (
                    <TouchableOpacity
                      key={p.id}
                      style={[
                        styles.pickerItem,
                        isSelected && styles.pickerItemSelected,
                      ]}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      onPress={() => {
                        setSelectedPropertyId(p.id);
                        setIsPropertyPickerOpen(false);
                      }}
                    >
                      <Ionicons
                        name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                        size={20}
                        color={
                          isSelected
                            ? Palette.primary.forestGreen
                            : Palette.neutrals.ash
                        }
                      />
                      <View style={styles.pickerItemCopy}>
                        <Text
                          style={[
                            styles.pickerItemTitle,
                            isSelected && styles.pickerItemTitleSelected,
                          ]}
                          numberOfLines={1}
                        >
                          {p.title}
                        </Text>
                        <Text style={styles.pickerItemSub} numberOfLines={1}>
                          {p.location} · {p.price}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* In-App Paystack Hosted Checkout Modal */}
      <PaystackCheckoutModal
        visible={isCheckoutModalVisible}
        checkoutUrl={checkoutUrl}
        initialReference={checkoutReference}
        planName={activePkg?.title || 'Property Boost'}
        amountFormatted={activePkg?.price}
        onClose={handleCloseCheckoutModal}
        onSuccess={handleCheckoutSuccess}
        onCancel={handleCheckoutCancel}
        onVerifyEntitlement={verifyEntitlement}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Surface.card,
  },
  headerBar: {
    minHeight: 56,
    backgroundColor: Surface.card,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 6,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    color: Palette.neutrals.ink,
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.md,
    paddingBottom: SpacingScale.xl,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  walletContextStrip: {
    minHeight: TouchTarget.min,
    backgroundColor: Surface.card,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingHorizontal: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  walletContextLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    minWidth: 0,
  },
  walletContextText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
    flexShrink: 1,
  },
  propertyCardSection: {
    gap: 8,
  },
  propertySectionLabel: {
    fontFamily: 'P600',
    fontSize: 11.5,
    color: Palette.neutrals.ash,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginLeft: 4,
  },
  propertySelectorBox: {
    minHeight: 68,
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  propertySelectorBoxSelected: {
    borderWidth: 1.5,
    borderColor: Palette.primary.forestGreen,
  },
  propertySelectorBoxUnselected: {
    borderStyle: 'dashed',
  },
  propertyIconCircle: {
    width: 40,
    height: 40,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  propertyIconCircleSelected: {
    backgroundColor: Surface.tint,
  },
  propertyDetailsColumn: {
    flex: 1,
    minWidth: 0,
  },
  propertyTitleText: {
    fontFamily: 'P600',
    fontSize: 14.5,
    color: Palette.neutrals.ink,
  },
  propertyTitlePlaceholder: {
    color: Palette.neutrals.ash,
  },
  propertyLocationText: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  invalidSelectionBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: Palette.semantic.warningBg,
    borderWidth: 1,
    borderColor: Palette.semantic.warningBorder,
    borderRadius: Radii.md,
    padding: 12,
  },
  invalidSelectionText: {
    flex: 1,
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    lineHeight: 17,
  },
  activeBoostPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    alignSelf: 'flex-start',
  },
  activeBoostPillText: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.forestGreen,
  },
  primeCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    padding: SpacingScale.md,
    gap: 10,
  },
  primeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  primeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Surface.tint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  primeBadgeText: {
    fontFamily: 'P700',
    fontSize: 11,
    color: Palette.primary.forestGreen,
    letterSpacing: 0.4,
  },
  primeFreeTag: {
    fontFamily: 'P600',
    fontSize: 12,
    color: Palette.primary.forestGreen,
  },
  primeTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  primeDescription: {
    fontFamily: 'P400',
    fontSize: 12.5,
    lineHeight: 18,
    color: Palette.neutrals.slate,
  },
  primeBoostBtn: {
    minHeight: TouchTarget.min + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.primary.forestGreen,
    borderRadius: Radii.md,
    paddingHorizontal: 16,
    marginTop: 2,
  },
  primeBoostBtnDisabled: {
    opacity: 0.55,
  },
  primeBoostBtnText: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.white,
  },
  sectionHeader: {
    fontFamily: 'P600',
    fontSize: 11.5,
    color: Palette.neutrals.ash,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginLeft: 4,
    marginTop: 4,
  },
  loadingCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
    paddingVertical: SpacingScale.xl,
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    fontFamily: 'P500',
    fontSize: 12.5,
    color: Palette.neutrals.ash,
  },
  stateSurface: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  embeddedEmptyState: {
    paddingVertical: SpacingScale.lg,
    paddingHorizontal: SpacingScale.md,
  },
  actionBtnContainer: {
    marginTop: SpacingScale.xs,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  pickerModalContent: {
    backgroundColor: Surface.card,
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    padding: SpacingScale.lg,
    gap: SpacingScale.md,
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pickerTitle: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  closePickerBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerList: {
    maxHeight: 340,
  },
  pickerItem: {
    minHeight: TouchTarget.min + 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    marginBottom: 8,
  },
  pickerItemSelected: {
    borderColor: Palette.primary.forestGreen,
    backgroundColor: Surface.tint,
  },
  pickerItemCopy: {
    flex: 1,
    minWidth: 0,
  },
  pickerItemTitle: {
    fontFamily: 'P600',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  pickerItemTitleSelected: {
    color: Palette.primary.forestGreen,
  },
  pickerItemSub: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
});
