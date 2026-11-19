import { BatchInspectionSlotModal } from '@/components/landlord/BatchInspectionSlotModal';
import { PropertyGridSkeleton } from '@/components/ui/property-card-skeleton';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType } from '@/features/auth/authSelectors';
import { useListings } from '@/hooks/useListings';
import { useDeletePropertyMutation, useRevalidatePropertyMutation } from '@/services/propertiesApi';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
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
      {/* Header Bar */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={22} color={Palette.neutrals.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Listings</Text>
        <TouchableOpacity onPress={handleCreatePress} style={styles.iconBtn} activeOpacity={0.7}>
          <Ionicons name="add" size={24} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      {/* Filter Chips Bar */}
      <View style={styles.filterBar}>
        {(['all', 'rented'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.filterChip, statusFilter === tab && styles.filterChipActive]}
            onPress={() => setStatusFilter(tab)}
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
        </View>
      )}

      {/* Property Listings List */}
      <View style={styles.content}>
        {isLoading ? (
          <PropertyGridSkeleton count={4} />
        ) : visibleProperties.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="business-outline" size={48} color={Palette.neutrals.ash} />
            <Text style={styles.emptyTitle}>No Listings Found</Text>
            <Text style={styles.emptySubtitle}>
              {statusFilter === 'all'
                ? "You haven't posted any property listings yet."
                : `No listings found in ${statusFilter} tab.`}
            </Text>
            <TouchableOpacity style={styles.addPropertyBtn} onPress={handleCreatePress}>
              <Text style={styles.addPropertyBtnText}>+ Add New Property</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={visibleProperties}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isLoading}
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

                          {hasActiveBoost && !isUnpublished && !isUnavailable && (
                            <View style={styles.boostPill}>
                              <Ionicons name="flash" size={10} color="#B45309" />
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
                                size={10}
                                color={
                                  item.revalidation_status === 'validated'
                                    ? '#047857'
                                    : '#B45309'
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
                      >
                        <Ionicons name="create-outline" size={14} color={Palette.primary.darkGreen} />
                        <Text style={styles.actionPillText}>Edit</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.actionPillBtn}
                        onPress={() => handleOpenSlotModal(item)}
                        activeOpacity={0.75}
                      >
                        <Ionicons name="calendar-outline" size={14} color={Palette.primary.darkGreen} />
                        <Text style={styles.actionPillText}>Slots</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.actionPillBtn, styles.actionPillBoost]}
                        onPress={() => handleBoostListing(item)}
                        activeOpacity={0.75}
                      >
                        <Ionicons name="flash-outline" size={14} color="#D97706" />
                        <Text style={[styles.actionPillText, { color: '#B45309' }]}>Boost</Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[styles.actionPillBtn, styles.actionPillRevalidate]}
                        onPress={() => handleRevalidateProperty(item)}
                        disabled={revalidatingId === item.id}
                        activeOpacity={0.75}
                      >
                        {revalidatingId === item.id ? (
                          <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                        ) : (
                          <Ionicons
                            name="checkmark-done-outline"
                            size={14}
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
                      >
                        <Ionicons name="trash-outline" size={16} color="#DC2626" />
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
  filterBar: {
    flexDirection: 'row',
    backgroundColor: Palette.neutrals.white,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  filterChipActive: {
    backgroundColor: Palette.primary.darkGreen,
  },
  filterChipText: {
    fontSize: 12,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  filterChipTextActive: {
    color: Palette.neutrals.white,
    fontFamily: 'P700',
  },
  selectionToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.neutrals.white,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  selectAllRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  selectAllText: {
    fontSize: 13,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  content: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  listContent: {
    padding: SpacingScale.md,
    gap: SpacingScale.md,
  },
  listingCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  listingCardSelected: {
    borderColor: Palette.primary.darkGreen,
    backgroundColor: '#F0FDF4',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  cardContentTouchable: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkboxTouchable: {
    padding: 4,
  },
  propertyThumb: {
    width: 80,
    height: 80,
    borderRadius: 12,
    backgroundColor: '#E5E7EB',
  },
  propertyMetaCol: {
    flex: 1,
    gap: 3,
  },
  statusBadgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusBadgeAvailable: {
    backgroundColor: '#D1FAE5',
  },
  statusBadgeUnavailable: {
    backgroundColor: '#FEE2E2',
  },
  statusBadgeText: {
    fontSize: 10,
    fontFamily: 'P600',
  },
  statusBadgeTextAvailable: {
    color: '#065F46',
  },
  statusBadgeTextUnavailable: {
    color: '#991B1B',
  },
  propertyTitle: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  propertyLocation: {
    fontSize: 12,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
  },
  propertyPrice: {
    fontSize: 14,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  priceInspectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  inspectionFeeTag: {
    fontSize: 11,
    fontFamily: 'P600',
    color: Palette.neutrals.ash,
  },
  boostPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  boostPillText: {
    fontSize: 10,
    fontFamily: 'P600',
    color: '#92400E',
  },
  revalidationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  revalidationPillValid: {
    backgroundColor: '#ECFDF5',
  },
  revalidationPillDue: {
    backgroundColor: '#FEF3C7',
  },
  revalidationPillText: {
    fontSize: 10,
    fontFamily: 'P600',
  },
  revalidationPillTextValid: {
    color: '#047857',
  },
  revalidationPillTextDue: {
    color: '#B45309',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 10,
    marginTop: 2,
    gap: 8,
  },
  actionsLeftGroup: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  actionsRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  actionPillBoost: {
    backgroundColor: '#FEF3C7',
  },
  actionPillRevalidate: {
    backgroundColor: '#ECFDF5',
  },
  actionPillText: {
    fontSize: 12,
    fontFamily: 'P600',
    color: Palette.neutrals.ink,
  },
  actionIconOnlyBtn: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconDelete: {
    backgroundColor: '#FEE2E2',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SpacingScale.xl,
    gap: 12,
  },
  emptyTitle: {
    ...Typography.h3,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  emptySubtitle: {
    fontSize: 13,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    textAlign: 'center',
  },
  addPropertyBtn: {
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  addPropertyBtnText: {
    color: Palette.neutrals.white,
    fontSize: 14,
    fontFamily: 'P700',
  },
});
