import { LandlordApplicationReviewModal } from '@/components/profile/tenant-invitations/LandlordApplicationReviewModal';
import { TenantApplicationCard } from '@/components/profile/tenant-invitations/TenantApplicationCard';
import { TenantInviteFormCard } from '@/components/profile/tenant-invitations/TenantInviteFormCard';
import { ManageApplicationModal } from '@/components/property/details/ManageApplicationModal';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { useTenantInvitations } from '@/hooks/useTenantInvitations';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TenantInvitationsScreen() {
  const {
    router,
    isOwnerReviewer,
    isTenantViewer,
    applications,
    tenantApplications,
    selectedApplicationId,
    selectedMatchedProperty,
    isReviewModalVisible,
    selectedTenantApplicationId,
    selectedRawTenantApplication,
    isTenantDetailModalVisible,
    isLoading,
    isProcessing,
    errorInfo,
    handleNavigateToAssignTenant,
    handleOpenApplicationReview,
    handleCloseApplicationReview,
    handleOpenTenantApplication,
    handleCloseTenantApplication,
    handleUpdateStatus,
    handleAcceptApplication,
    handleRejectApplication,
    handleWithdrawTenantApplication,
    refetch,
  } = useTenantInvitations();

  // Role Guard 1: Block Service Providers and unsupported roles (e.g. legal_practitioner)
  if (!isOwnerReviewer && !isTenantViewer) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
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
          <Text style={styles.headerTitle} numberOfLines={1}>Tenancy Applications</Text>
          <View style={styles.headerPlaceholder} />
        </View>

        <View style={styles.restrictedWrapper}>
          <View style={styles.emptyCard}>
            <View style={[styles.emptyIconBox, { backgroundColor: Palette.semantic.errorBg }]}>
              <Ionicons
                name="lock-closed-outline"
                size={30}
                color={Palette.semantic.error}
              />
            </View>
            <Text style={styles.emptyTitle}>Workspace Restricted</Text>
            <Text style={styles.emptySub}>
              Tenancy application review and submission tracking are only available to
              Renter/Tenant, Landlord, and Agent accounts.
            </Text>
            <TouchableOpacity
              style={styles.primaryActionBtn}
              onPress={() => router.back()}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Go back"
            >
              <Text style={styles.primaryActionBtnText}>Go Back</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Role View 2: Tenant / Renter Submitted Applications List & Detail
  if (isTenantViewer) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar style="dark" />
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
          <Text style={styles.headerTitle} numberOfLines={1}>My Applications</Text>
          <TouchableOpacity
            onPress={refetch}
            style={styles.iconBtn}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Refresh applications"
          >
            <Ionicons name="refresh-outline" size={22} color={Palette.primary.darkGreen} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={refetch}
              tintColor={Palette.primary.darkGreen}
              colors={[Palette.primary.darkGreen]}
            />
          }
        >
          <View style={styles.listHeadingRow}>
            <Text style={styles.listHeading}>Submitted Tenancy Applications</Text>
            {tenantApplications.length > 0 && (
              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>{tenantApplications.length}</Text>
              </View>
            )}
          </View>

          {isLoading && tenantApplications.length === 0 ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
              <Text style={styles.loadingText}>Loading your applications...</Text>
            </View>
          ) : errorInfo ? (
            <View style={styles.emptyCard}>
              <View style={[styles.emptyIconBox, { backgroundColor: Palette.semantic.warningBg }]}>
                <Ionicons
                  name="alert-circle-outline"
                  size={30}
                  color={Palette.semantic.warning}
                />
              </View>
              <Text style={styles.emptyTitle}>{errorInfo.title}</Text>
              <Text style={styles.emptySub}>{errorInfo.message}</Text>
              {errorInfo.canRetry && (
                <TouchableOpacity
                  style={styles.primaryActionBtn}
                  onPress={refetch}
                  activeOpacity={0.85}
                >
                  <Ionicons
                    name="refresh-outline"
                    size={16}
                    color={Palette.neutrals.white}
                  />
                  <Text style={styles.primaryActionBtnText}>Retry</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : tenantApplications.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconBox}>
                <Ionicons
                  name="document-text-outline"
                  size={32}
                  color={Palette.primary.darkGreen}
                />
              </View>
              <Text style={styles.emptyTitle}>No Submitted Applications</Text>
              <Text style={styles.emptySub}>
                Properties you apply to rent will appear here so you can track their
                review status and view your submitted offer terms.
              </Text>
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={() => router.push('/(app)/(tabs)')}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="search-outline"
                  size={16}
                  color={Palette.neutrals.white}
                />
                <Text style={styles.primaryActionBtnText}>Browse Properties</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.appList}>
              {tenantApplications.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.tenantAppCard}
                  activeOpacity={0.85}
                  onPress={() => handleOpenTenantApplication(item.id)}
                >
                  <View style={styles.tenantAppTopRow}>
                    <View style={styles.tenantAppTitleCol}>
                      <Text style={styles.tenantAppPropertyTitle} numberOfLines={1}>
                        {item.propertyTitle}
                      </Text>
                      <Text style={styles.tenantAppLocation} numberOfLines={1}>
                        {item.propertyAddress || 'Property location not specified'}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.tenantStatusPill,
                        item.isPending && { backgroundColor: Palette.semantic.warningBg },
                        item.isAccepted && { backgroundColor: Palette.semantic.successBg },
                        item.isRejected && { backgroundColor: Palette.semantic.errorBg },
                        item.isWithdrawn && { backgroundColor: Palette.neutrals.mist },
                      ]}
                    >
                      <Text
                        style={[
                          styles.tenantStatusPillText,
                          item.isPending && { color: Palette.semantic.warning },
                          item.isAccepted && { color: Palette.semantic.successGreen },
                          item.isRejected && { color: Palette.semantic.error },
                          item.isWithdrawn && { color: Palette.neutrals.ash },
                        ]}
                      >
                        {item.statusLabel}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.tenantTermsGrid}>
                    <View style={styles.tenantTermItem}>
                      <Text style={styles.tenantTermLabel}>Offered Rent</Text>
                      <Text style={styles.tenantTermValue}>
                        {item.offeredRentDisplay}
                      </Text>
                    </View>
                    <View style={styles.tenantTermItem}>
                      <Text style={styles.tenantTermLabel}>Move-in Date</Text>
                      <Text style={styles.tenantTermValue}>
                        {item.proposedMoveInDisplay}
                      </Text>
                    </View>
                    <View style={styles.tenantTermItem}>
                      <Text style={styles.tenantTermLabel}>Duration</Text>
                      <Text style={styles.tenantTermValue}>
                        {item.leaseDurationDisplay}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.tenantAppFooter}>
                    <Text style={styles.tenantAppDate}>
                      Submitted: {item.submittedDateDisplay}
                    </Text>
                    <View style={styles.viewDetailLink}>
                      <Text style={styles.viewDetailLinkText}>View Details</Text>
                      <Ionicons
                        name="chevron-forward"
                        size={14}
                        color={Palette.primary.darkGreen}
                      />
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>

        <ManageApplicationModal
          visible={isTenantDetailModalVisible}
          onClose={handleCloseTenantApplication}
          applicationId={selectedTenantApplicationId}
          application={selectedRawTenantApplication}
          onWithdraw={handleWithdrawTenantApplication}
          isWithdrawing={isProcessing}
        />
      </SafeAreaView>
    );
  }

  // Role View 3: Landlord & Agent Application Review Experience
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />
      {/* Architectural Calm Light Header Bar */}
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
        <Text style={styles.headerTitle} numberOfLines={1}>Tenant Invitations</Text>
        <TouchableOpacity
          onPress={handleNavigateToAssignTenant}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Assign Tenant"
        >
          <Ionicons name="person-add-outline" size={22} color={Palette.primary.darkGreen} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={refetch}
            tintColor={Palette.primary.darkGreen}
            colors={[Palette.primary.darkGreen]}
          />
        }
      >
        {/* Tenant Onboarding Options */}
        <TenantInviteFormCard
          onNavigateToAssignTenant={handleNavigateToAssignTenant}
        />

        {/* Applications List Header */}
        <View style={styles.listHeadingRow}>
          <Text style={styles.listHeading}>Recent Applications</Text>
          {applications.length > 0 && (
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{applications.length}</Text>
            </View>
          )}
        </View>

        {isLoading && applications.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
            <Text style={styles.loadingText}>Loading applications...</Text>
          </View>
        ) : errorInfo ? (
          <View style={styles.emptyCard}>
            <View
              style={[
                styles.emptyIconBox,
                errorInfo.kind === 'forbidden'
                  ? { backgroundColor: Palette.semantic.errorBg }
                  : { backgroundColor: Palette.semantic.warningBg },
              ]}
            >
              <Ionicons
                name={
                  errorInfo.kind === 'forbidden'
                    ? 'shield-outline'
                    : 'alert-circle-outline'
                }
                size={30}
                color={
                  errorInfo.kind === 'forbidden'
                    ? Palette.semantic.error
                    : Palette.semantic.warning
                }
              />
            </View>
            <Text style={styles.emptyTitle}>{errorInfo.title}</Text>
            <Text style={styles.emptySub}>{errorInfo.message}</Text>
            {errorInfo.canRetry && (
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={refetch}
                activeOpacity={0.85}
              >
                <Ionicons
                  name="refresh-outline"
                  size={16}
                  color={Palette.neutrals.white}
                />
                <Text style={styles.primaryActionBtnText}>Retry</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : applications.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIconBox}>
              <Ionicons
                name="document-text-outline"
                size={32}
                color={Palette.primary.darkGreen}
              />
            </View>
            <Text style={styles.emptyTitle}>No Applications Yet</Text>
            <Text style={styles.emptySub}>
              Tenants who apply to your listings will appear here for review.
            </Text>
          </View>
        ) : (
          <View style={styles.appList}>
            {applications.map((app) => (
              <TenantApplicationCard
                key={app.id}
                app={app}
                onReviewApplication={handleOpenApplicationReview}
                onUpdateStatus={handleUpdateStatus}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* Authoritative Landlord/Agent Application Detail & Decision Gate Modal */}
      <LandlordApplicationReviewModal
        visible={isReviewModalVisible}
        applicationId={selectedApplicationId}
        matchedProperty={selectedMatchedProperty}
        isProcessingDecision={isProcessing}
        onClose={handleCloseApplicationReview}
        onAccept={handleAcceptApplication}
        onReject={handleRejectApplication}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  iconBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.pill,
  },
  headerPlaceholder: {
    width: TouchTarget.min,
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  restrictedWrapper: {
    flex: 1,
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    justifyContent: 'center',
  },
  scrollContent: {
    backgroundColor: Surface.canvas,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.lg,
    gap: SpacingScale.md,
    flexGrow: 1,
  },
  listHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  listHeading: {
    fontFamily: 'P700',
    fontSize: 16,
    color: Palette.neutrals.ink,
  },
  countBadge: {
    backgroundColor: Surface.tint,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: Radii.pill,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  countBadgeText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
  appList: {
    gap: SpacingScale.md,
    marginBottom: SpacingScale.lg,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: SpacingScale.xl,
  },
  loadingText: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  emptyCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 8,
    marginVertical: SpacingScale.sm,
  },
  emptyIconBox: {
    width: 60,
    height: 60,
    borderRadius: Radii.pill,
    backgroundColor: Surface.tint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
  emptySub: {
    ...Typography.caption,
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: SpacingScale.md,
  },
  primaryActionBtn: {
    marginTop: 8,
    minHeight: TouchTarget.min,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: Radii.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryActionBtnText: {
    fontFamily: 'P700',
    fontSize: 13,
    color: Palette.neutrals.white,
  },
  tenantAppCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 10,
  },
  tenantAppTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  tenantAppTitleCol: {
    flex: 1,
  },
  tenantAppPropertyTitle: {
    fontFamily: 'P700',
    fontSize: 14,
    color: Palette.neutrals.ink,
  },
  tenantAppLocation: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
    marginTop: 2,
  },
  tenantStatusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.sm,
  },
  tenantStatusPillText: {
    fontFamily: 'P700',
    fontSize: 12,
  },
  tenantTermsGrid: {
    flexDirection: 'row',
    backgroundColor: Surface.subtle,
    borderRadius: Radii.md,
    padding: 10,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: 8,
  },
  tenantTermItem: {
    flex: 1,
    gap: 2,
  },
  tenantTermLabel: {
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  tenantTermValue: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.neutrals.ink,
  },
  tenantAppFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  tenantAppDate: {
    fontFamily: 'P400',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  viewDetailLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  viewDetailLinkText: {
    fontFamily: 'P700',
    fontSize: 12,
    color: Palette.primary.darkGreen,
  },
});
