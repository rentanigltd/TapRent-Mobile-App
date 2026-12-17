import { BatchInspectionSlotModal } from '@/components/landlord/BatchInspectionSlotModal';
import { EmptyState } from '@/components/ui/empty-state';
import { PropertyGridSkeleton } from '@/components/ui/property-card-skeleton';
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from '@/constants/theme';
import { selectAccountType } from '@/features/auth/authSelectors';
import { useListings } from '@/hooks/useListings';
import { useDeletePropertyMutation, useRevalidatePropertyMutation } from '@/services/propertiesApi';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

const availabilityLabels: Record<string, string | undefined> = {
  available: 'Available',
  for_rent: 'Available',
  for_sale: 'Available',
  lease: 'Available',
  short_let: 'Available',
  rented: 'Rented',
  sold: 'Sold',
};

export default function ListingsScreen() {
  const { toast, modal } = useToast();
  const accountType = useSelector(selectAccountType);
  const isLandlordOrAgent = accountType === 'Landlord' || accountType === 'Agent';

  const {
    properties: allProperties,
    isLoading,
    isFetching,
    isError,
    refetch,
    handlePropertyPress,
    handleCreatePress,
    router,
  } = useListings();

  const [deletePropertyApi] = useDeletePropertyMutation();
  const [revalidatePropertyApi] = useRevalidatePropertyMutation();

  // Local overrides for deleted items
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'rented'>('all');
  const [revalidatingId, setRevalidatingId] = useState<string | null>(null);
  const [isBulkProcessing, setIsBulkProcessing] = useState(false);

  // Batch inspection modal state
  const [selectedPropertyForSlots, setSelectedPropertyForSlots] = useState<Property | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const visibleProperties = useMemo(() => {
    return allProperties.filter((p) => {
      if (deletedIds.includes(p.id)) return false;
      if (statusFilter === 'rented') return p.status === 'rented' || p.title.toLowerCase().includes('rented');
      return true;
    });
  }, [allProperties, deletedIds, statusFilter]);

  const allSelected = visibleProperties.length > 0 && selectedIds.length === visibleProperties.length;

  const handleToggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(visibleProperties.map((p) => p.id));
    }
  };

  const handleToggleSelectOne = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handleBulkValidate = () => {
    if (selectedIds.length === 0 || isBulkProcessing) return;
    const targetIds = [...selectedIds];
    modal.info({
      title: `Validate ${targetIds.length} ${targetIds.length === 1 ? 'Listing' : 'Listings'}`,
      message: `By approving this action, you confirm that all ${targetIds.length} selected ${targetIds.length === 1 ? 'property is' : 'properties are'} still available. This action will mark these properties as available.`,
      confirmLabel: 'Validate All',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        setIsBulkProcessing(true);
        try {
          const results = await Promise.allSettled(
            targetIds.map((id) => revalidatePropertyApi(id).unwrap())
          );
          const succeeded = results.filter((r) => r.status === 'fulfilled').length;
          const failed = results.length - succeeded;
          if (succeeded > 0) {
            toast.success(
              failed > 0
                ? `Validated ${succeeded} listings (${failed} failed).`
                : `Successfully validated ${succeeded} ${succeeded === 1 ? 'listing' : 'listings'}.`
            );
          } else {
            toast.error('Failed to validate selected listings. Please try again.');
          }
          setSelectedIds([]);
          refetch();
        } finally {
          setIsBulkProcessing(false);
        }
      },
    });
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0 || isBulkProcessing) return;
    const targetIds = [...selectedIds];
    modal.error({
      title: `Delete ${targetIds.length} ${targetIds.length === 1 ? 'Listing' : 'Listings'}`,
      message: `By selecting this button, you verify that all ${targetIds.length} selected ${targetIds.length === 1 ? 'property' : 'properties'} will be deleted from your account. Confirming this action is irreversible.`,
      confirmLabel: 'Delete All',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        setIsBulkProcessing(true);
        try {
          const results = await Promise.allSettled(
            targetIds.map((id) => deletePropertyApi(id).unwrap())
          );
          const removedIds: string[] = [];
          results.forEach((r, idx) => {
            if (r.status === 'fulfilled') removedIds.push(targetIds[idx]);
          });
          const failed = targetIds.length - removedIds.length;
          if (removedIds.length > 0) {
            setDeletedIds((prev) => [...prev, ...removedIds]);
            toast.success(
              failed > 0
                ? `Deleted ${removedIds.length} listings (${failed} failed).`
                : `Deleted ${removedIds.length} ${removedIds.length === 1 ? 'listing' : 'listings'}.`
            );
          } else {
            toast.error('Failed to delete selected listings. Please try again.');
          }
          setSelectedIds([]);
          refetch();
        } finally {
          setIsBulkProcessing(false);
        }
      },
    });
  };

  const handleDeleteProperty = (property: Property) => {
    modal.info({
      title: 'Remove Listing',
      message: `Are you sure you want to remove "${property.title}" from your active listings? This listing will be deactivated and hidden from public search.`,
      confirmLabel: 'Remove Listing',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          const res = await deletePropertyApi(property.id).unwrap();
          if ((res as any)?.error || (res as any)?.success === false) {
            modal.error({
              title: 'Removal Failed',
              message: (res as any)?.message || (res as any)?.error || `Failed to remove property "${property.title}".`,
            });
            return;
          }

          // Confirmed success: hide listing from view, remove from active selections, and refresh server cache
          setDeletedIds((prev) => [...prev, property.id]);
          setSelectedIds((prev) => prev.filter((i) => i !== property.id));
          toast.success((res as any)?.message || 'Listing removed successfully.');
          refetch();
        } catch (e: any) {
          const errorMessage =
            e?.data?.message ||
            e?.data?.error ||
            e?.message ||
            e?.error ||
            `Failed to remove property "${property.title}". Please try again.`;

          modal.error({
            title: 'Error',
            message: errorMessage,
          });
          // Card remains visible in visibleProperties and selectedIds are strictly preserved
        }
      },
    });
  };

  const handleEditProperty = (property: Property) => {

    router.push({
      pathname: '/(app)/property/create-listing' as any,
      params: { edit_id: property.id, title: property.title },
    });
  };

  const handleBoostListing = (property: Property) => {
    router.push({
      pathname: '/(app)/property/boost',
      params: { property_id: property.id },
    });
  };

  const formatRevalidationDate = (dateStr?: string) => {
    if (!dateStr) return null;
    const parsed = Date.parse(dateStr);
    if (!Number.isFinite(parsed)) return null;
    return new Date(parsed).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleRevalidateProperty = (property: Property) => {
    if (revalidatingId) return;

    modal.info({
      title: 'Revalidate Listing',
      message: `Confirm that "${property.title}" is still available on the market? Revalidating keeps your listing active in search results.`,
      confirmLabel: 'Revalidate',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        setRevalidatingId(property.id);
        try {
          const res = await revalidatePropertyApi(property.id).unwrap();
          if ((res as any)?.error || res?.success === false) {
            modal.error({
              title: 'Revalidation Failed',
              message:
                (res as any)?.error ||
                res?.message ||
                `Failed to revalidate property "${property.title}".`,
            });
            return;
          }

          const nextDue = formatRevalidationDate(res?.data?.revalidation_due_at);
          const successMsg = nextDue
            ? `${res?.message || 'Property listing successfully revalidated'}. Next due: ${nextDue}.`
            : res?.message || 'Property listing successfully revalidated.';
          toast.success(successMsg);
          refetch();
        } catch (e: any) {
          const errorMessage =
            e?.data?.error ||
            e?.data?.message ||
            e?.message ||
            e?.error ||
            `Failed to revalidate property "${property.title}". Please try again.`;

          modal.error({
            title: 'Revalidation Failed',
            message: errorMessage,
          });
        } finally {
          setRevalidatingId(null);
        }
      },
    });
  };

  const handleOpenSlotModal = (property: Property) => {
    setSelectedPropertyForSlots(property);
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar style="dark" />

      {/* Architectural Calm Light Header */}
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
        <Text style={styles.headerTitle} numberOfLines={1}>My Listings</Text>
        <TouchableOpacity
          onPress={handleCreatePress}
          style={styles.iconBtn}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Add new property listing"
        >
          <Ionicons name="add" size={24} color={Palette.primary.darkGreen} />
        </TouchableOpacity>
      </View>

      {/* Filter Chips Bar */}
      <View style={styles.filterBar}>
        {(['all', 'rented'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.filterChip, statusFilter === tab && styles.filterChipActive]}
            onPress={() => setStatusFilter(tab)}
            activeOpacity={0.8}
            accessibilityRole="radio"
            accessibilityLabel={`${tab.charAt(0).toUpperCase() + tab.slice(1)} listings`}
            accessibilityState={{ selected: statusFilter === tab }}
          >
            <Text style={[styles.filterChipText, statusFilter === tab && styles.filterChipTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Bulk Management Toolbar (Document Item 4.2) */}
      {isLandlordOrAgent && visibleProperties.length > 0 && (
        <View style={styles.selectionToolbar}>
          <TouchableOpacity
            style={styles.selectAllRow}
            onPress={handleToggleSelectAll}
            activeOpacity={0.7}
            accessibilityRole="checkbox"
            accessibilityLabel="Select all listings"
            accessibilityState={{ checked: allSelected }}
          >
            <Ionicons
              name={allSelected ? 'checkbox' : 'square-outline'}
              size={20}
              color={allSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
            />
            <Text style={styles.selectAllText}>
              Select All {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
            </Text>
          </TouchableOpacity>

          {selectedIds.length > 0 && (
            <View style={styles.bulkActionsRow}>
              <TouchableOpacity
                style={[styles.bulkValidateBtn, isBulkProcessing && { opacity: 0.6 }]}
                onPress={handleBulkValidate}
                disabled={isBulkProcessing}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Validate all selected listings"
              >
                <Ionicons name="checkmark-circle-outline" size={15} color={Palette.primary.forestGreen} />
                <Text style={styles.bulkValidateText}>Validate All</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.bulkDeleteBtn, isBulkProcessing && { opacity: 0.6 }]}
                onPress={handleBulkDelete}
                disabled={isBulkProcessing}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Delete all selected listings"
              >
                <Ionicons name="trash-outline" size={15} color={Palette.semantic.error} />
                <Text style={styles.bulkDeleteText}>Delete All</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Property Listings List */}
      <View style={styles.content}>
        {isLoading ? (
          <PropertyGridSkeleton count={4} />
        ) : isError && visibleProperties.length === 0 ? (
          <EmptyState
            variant="error"
            iconName="cloud-offline-outline"
            title="Unable to Load Listings"
            subtitle="We couldn't load your TAPRENT listings right now. Check your connection and try again."
            actionLabel={isFetching ? 'Retrying...' : 'Retry'}
            onAction={() => refetch()}
          />
        ) : visibleProperties.length === 0 ? (
          <EmptyState
            iconName="business-outline"
            title="No Listings Found"
            subtitle={
              statusFilter === 'all'
                ? "You haven't posted any property listings yet."
                : `No listings found in ${statusFilter} tab.`
            }
            actionLabel="+ Add New Property"
            onAction={handleCreatePress}
          />
        ) : (
          <FlatList
            data={visibleProperties}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              isError ? (
                <View style={styles.staleErrorBanner}>
                  <Ionicons name="cloud-offline-outline" size={18} color={Palette.semantic.error} />
                  <Text style={styles.staleErrorText}>
                    Unable to refresh listings. Showing last loaded items.
                  </Text>
                  <TouchableOpacity
                    style={styles.inlineRetryBtn}
                    onPress={() => refetch()}
                    disabled={isFetching}
                    activeOpacity={0.75}
                    accessibilityRole="button"
                    accessibilityLabel="Retry loading listings"
                  >
                    <Text style={styles.inlineRetryText}>
                      {isFetching ? 'Retrying...' : 'Retry'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : null
            }
            refreshControl={
              <RefreshControl
                refreshing={isFetching && !isLoading}
                onRefresh={refetch}
                tintColor={Palette.primary.darkGreen}
                colors={[Palette.primary.darkGreen]}
              />
            }
            renderItem={({ item }) => {
              const isSelected = selectedIds.includes(item.id);
              const isUnpublished = item.status === 'unpublished' || item.status === 'draft';
              const availabilityLabel = availabilityLabels[item.status ?? ''];
              const isUnavailable = item.status === 'rented' || item.status === 'sold' || item.status === 'deleted';
              const hasActiveBoost = Boolean(item.is_boosted);

              const displayTitle = (/^APT[-_]\d+[-_][a-zA-Z0-9]+/i.test(item.title))
                ? (item.location ? `Apartment • ${item.location.split(',')[0].trim()}` : 'Residential Apartment')
                : item.title;

              return (
                <View style={[styles.listingCard, isSelected && styles.listingCardSelected]}>
                  {/* Select Checkbox + Image + Details */}
                  <View style={styles.cardHeaderRow}>
                    {isLandlordOrAgent && (
                      <TouchableOpacity
                        onPress={() => handleToggleSelectOne(item.id)}
                        style={styles.checkboxTouchable}
                        accessibilityRole="checkbox"
                        accessibilityLabel={`Select ${displayTitle}`}
                        accessibilityState={{ checked: isSelected }}
                      >
                        <Ionicons
                          name={isSelected ? 'checkbox' : 'square-outline'}
                          size={22}
                          color={isSelected ? Palette.primary.darkGreen : Palette.neutrals.ash}
                        />
                      </TouchableOpacity>
                    )}

                    <TouchableOpacity
                      style={styles.cardContentTouchable}
                      activeOpacity={0.8}
                      onPress={() => handlePropertyPress(item)}
                      accessibilityRole="button"
                      accessibilityLabel={`View details for ${displayTitle}`}
                    >
                      <Image source={{ uri: item.imageUrl }} style={styles.propertyThumb} />

                      <View style={styles.propertyMetaCol}>
                        <View style={styles.statusBadgeRow}>
                          {availabilityLabel && (
                            <View
                              style={[
                                styles.statusBadge,
                                isUnavailable ? styles.statusBadgeUnavailable : styles.statusBadgeAvailable,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.statusBadgeText,
                                  isUnavailable ? styles.statusBadgeTextUnavailable : styles.statusBadgeTextAvailable,
                                ]}
                              >
                                {availabilityLabel}
                              </Text>
                            </View>
                          )}
                          {Boolean(item.listing_id || item.id) && (
                            <Text
                              selectable
                              numberOfLines={1}
                              style={{
                                fontSize: 10,
                                fontFamily: 'P600',
                                color: Palette.primary.forestGreen,
                                backgroundColor: Palette.primary.paleGreen,
                                paddingHorizontal: 6,
                                paddingVertical: 2,
                                borderRadius: 4,
                              }}
                            >
                              ID: {item.listing_id || item.id.slice(0, 8)}
                            </Text>
                          )}

                          {hasActiveBoost && !isUnpublished && !isUnavailable && (
                            <View style={styles.boostPill}>
                              <Ionicons name="flash" size={12} color={Palette.semantic.warning} />
                              <Text style={styles.boostPillText}>Boosted</Text>
                            </View>
                          )}

                          {item.revalidation_status && !isUnavailable && (
                            <View
                              style={[
                                styles.revalidationPill,
                                item.revalidation_status === 'validated'
                                  ? styles.revalidationPillValid
                                  : styles.revalidationPillDue,
                              ]}
                            >
                              <Ionicons
                                name={
                                  item.revalidation_status === 'validated'
                                    ? 'checkmark-circle'
                                    : 'time-outline'
                                }
                                size={12}
                                color={
                                  item.revalidation_status === 'validated'
                                    ? Palette.semantic.successGreen
                                    : Palette.semantic.warning
                                }
                              />
                              <Text
                                style={[
                                  styles.revalidationPillText,
                                  item.revalidation_status === 'validated'
                                    ? styles.revalidationPillTextValid
                                    : styles.revalidationPillTextDue,
                                ]}
                              >
                                {item.revalidation_status === 'validated'
                                  ? 'Validated'
                                  : 'Revalidation Due'}
                              </Text>
                            </View>
                          )}
                        </View>

                        <Text style={styles.propertyTitle} numberOfLines={1}>
                          {displayTitle}
                        </Text>
                        <Text style={styles.propertyLocation} numberOfLines={1}>
                          <Ionicons name="location-outline" size={12} color={Palette.neutrals.ash} />{' '}
                          {item.location}
                        </Text>
                        <View style={styles.priceInspectionRow}>
                          <Text style={styles.propertyPrice}>{item.price}</Text>
                          <Text style={styles.inspectionFeeTag}>
                            {typeof item.inspection_fee === 'number' && item.inspection_fee > 0
                              ? `Inspection: ₦${item.inspection_fee.toLocaleString()}`
                              : 'Inspection: Free'}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  </View>

                  {/* Clean Action Suite */}
                  <View style={styles.actionsRow}>
                    <View style={styles.actionsLeftGroup}>
                      <TouchableOpacity
                        style={styles.actionPillBtn}
                        onPress={() => handleEditProperty(item)}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${displayTitle}`}
                      >
                        <Ionicons name="create-outline" size={15} color={Palette.primary.darkGreen} />
                        <Text style={styles.actionPillText}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.actionPillBtn}
                        onPress={() => handleOpenSlotModal(item)}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel={`Configure inspection slots for ${displayTitle}`}
                      >
                        <Ionicons name="calendar-outline" size={15} color={Palette.primary.darkGreen} />
                        <Text style={styles.actionPillText}>Slots</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.actionPillBtn, styles.actionPillBoost]}
                        onPress={() => handleBoostListing(item)}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel={`Boost ${displayTitle}`}
                      >
                        <Ionicons name="flash-outline" size={15} color={Palette.semantic.warning} />
                        <Text style={[styles.actionPillText, { color: Palette.semantic.warning }]}>Boost</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.actionPillBtn, styles.actionPillRevalidate]}
                        onPress={() => handleRevalidateProperty(item)}
                        disabled={revalidatingId === item.id}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel={`Revalidate ${displayTitle}`}
                        accessibilityState={{ disabled: revalidatingId === item.id, busy: revalidatingId === item.id }}
                      >
                        {revalidatingId === item.id ? (
                          <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                        ) : (
                          <Ionicons
                            name="checkmark-done-outline"
                            size={15}
                            color={Palette.primary.darkGreen}
                          />
                        )}
                        <Text style={[styles.actionPillText, { color: Palette.primary.darkGreen }]}>
                          Revalidate
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={styles.actionsRightGroup}>
                      <TouchableOpacity
                        style={[styles.actionIconOnlyBtn, styles.actionIconDelete]}
                        onPress={() => handleDeleteProperty(item)}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel={`Remove ${displayTitle}`}
                      >
                        <Ionicons name="trash-outline" size={18} color={Palette.semantic.error} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            }}
          />
        )}
      </View>

      {/* Batch Inspection Slot Modal */}
      {selectedPropertyForSlots ? (
        <BatchInspectionSlotModal
          visible={modalVisible}
          onClose={() => {
            setModalVisible(false);
            setSelectedPropertyForSlots(null);
          }}
          propertyId={selectedPropertyForSlots.id}
          propertyTitle={selectedPropertyForSlots.title}
        />
      ) : null}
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
  },
  iconBtn: {
    width: TouchTarget.min,
    height: TouchTarget.min,
    borderRadius: Radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
    flex: 1,
    textAlign: 'center',
  },
  filterBar: {
    flexDirection: 'row',
    backgroundColor: Surface.card,
    paddingHorizontal: SpacingScale.base,
    paddingVertical: SpacingScale.sm,
    gap: SpacingScale.sm,
    borderBottomWidth: 1,
    borderBottomColor: Surface.hairline,
  },
  filterChip: {
    minHeight: TouchTarget.min,
    justifyContent: 'center',
    paddingHorizontal: SpacingScale.base,
    borderRadius: Radii.pill,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  filterChipActive: {
    backgroundColor: Palette.primary.darkGreen,
    borderColor: Palette.primary.darkGreen,
  },
  filterChipText: {
    ...Typography.labelM,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
  },
  filterChipTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  selectionToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SpacingScale.sm,
    backgroundColor: Surface.card,
    paddingHorizontal: SpacingScale.base,
    paddingVertical: SpacingScale.xs,
  },
  bulkActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.xs,
  },
  bulkValidateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 6,
    borderRadius: Radii.sm,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  bulkValidateText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.primary.forestGreen,
  },
  bulkDeleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 6,
    borderRadius: Radii.sm,
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
  },
  bulkDeleteText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
  selectAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TouchTarget.min,
    gap: SpacingScale.sm,
  },
  selectAllText: {
    ...Typography.labelL,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  content: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  listContent: {
    padding: SpacingScale.base,
    gap: SpacingScale.md,
  },
  staleErrorBanner: {
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
    borderRadius: Radii.md,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: SpacingScale.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  staleErrorText: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    flex: 1,
  },
  inlineRetryBtn: {
    minHeight: TouchTarget.min,
    minWidth: TouchTarget.min,
    paddingHorizontal: SpacingScale.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: Radii.sm,
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
  },
  inlineRetryText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
  listingCard: {
    backgroundColor: Surface.card,
    borderRadius: Radii.lg,
    padding: SpacingScale.base,
    borderWidth: 1,
    borderColor: Surface.hairline,
    gap: SpacingScale.md,
  },
  listingCardSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: Surface.tint,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  cardContentTouchable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SpacingScale.md,
  },
  checkboxTouchable: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -SpacingScale.sm,
  },
  propertyThumb: {
    width: 80,
    height: 80,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
  },
  propertyMetaCol: {
    flex: 1,
    gap: 4,
  },
  statusBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusBadge: {
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  statusBadgeAvailable: {
    backgroundColor: Palette.semantic.successBg,
  },
  statusBadgeUnavailable: {
    backgroundColor: Palette.semantic.errorBg,
  },
  statusBadgeText: {
    ...Typography.labelM,
    fontFamily: 'P600',
  },
  statusBadgeTextAvailable: {
    color: Palette.primary.darkGreen,
  },
  statusBadgeTextUnavailable: {
    color: Palette.semantic.error,
  },
  propertyTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  propertyLocation: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  propertyPrice: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  priceInspectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SpacingScale.xs,
  },
  inspectionFeeTag: {
    ...Typography.bodyS,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  boostPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Palette.semantic.warningBg,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  boostPillText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.semantic.warning,
  },
  revalidationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: SpacingScale.sm,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  revalidationPillValid: {
    backgroundColor: Palette.semantic.successLight,
  },
  revalidationPillDue: {
    backgroundColor: Palette.semantic.warningBg,
  },
  revalidationPillText: {
    ...Typography.labelM,
    fontFamily: 'P600',
  },
  revalidationPillTextValid: {
    color: Palette.semantic.successGreen,
  },
  revalidationPillTextDue: {
    color: Palette.semantic.warning,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
    paddingTop: SpacingScale.sm,
    gap: SpacingScale.sm,
  },
  actionsLeftGroup: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SpacingScale.sm,
  },
  actionsRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TouchTarget.min,
    gap: 5,
    paddingHorizontal: SpacingScale.md,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  actionPillBoost: {
    backgroundColor: Palette.semantic.warningLight,
    borderColor: Palette.semantic.warningBorder,
  },
  actionPillRevalidate: {
    backgroundColor: Surface.tint,
    borderColor: Palette.primary.lightGreen,
  },
  actionPillText: {
    ...Typography.labelM,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  actionIconOnlyBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    borderRadius: Radii.md,
    backgroundColor: Surface.subtle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconDelete: {
    backgroundColor: Palette.semantic.errorLight,
    borderWidth: 1,
    borderColor: Palette.semantic.errorBorder,
  },
});
