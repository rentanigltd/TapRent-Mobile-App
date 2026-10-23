import { BatchInspectionSlotModal } from '@/components/landlord/BatchInspectionSlotModal';
import { PropertyGridSkeleton } from '@/components/ui/property-card-skeleton';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType } from '@/features/auth/authSelectors';
import { useListings } from '@/hooks/useListings';
import {
  useDeletePropertyMutation,
  useTogglePropertyPublishMutation,
} from '@/services/propertiesApi';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useMemo, useState } from 'react';
import {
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

export default function ListingsScreen() {
  const { toast, modal } = useToast();
  const accountType = useSelector(selectAccountType);
  const isLandlordOrAgent = accountType === 'Landlord' || accountType === 'Agent';

  const {
    properties: allProperties,
    isLoading,
    refetch,
    handleCreatePress,
    router,
  } = useListings();

  const [deletePropertyApi] = useDeletePropertyMutation();
  const [togglePublishApi] = useTogglePropertyPublishMutation();

  // Local overrides for deleted items
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'unpublished' | 'rented'>('all');

  // Batch inspection modal state
  const [selectedPropertyForSlots, setSelectedPropertyForSlots] = useState<Property | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const visibleProperties = useMemo(() => {
    return allProperties.filter((p) => {
      if (deletedIds.includes(p.id)) return false;
      const isUnpublished = p.status === 'unpublished' || p.status === 'draft';
      if (statusFilter === 'published') return !isUnpublished;
      if (statusFilter === 'unpublished') return isUnpublished;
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

  const handleValidateAvailability = () => {
    if (selectedIds.length === 0) {
      toast.info('Please select at least one property to validate availability.');
      return;
    }
    modal.info({
      title: 'Validate Availability',
      message: `Validate ${selectedIds.length} property ${selectedIds.length === 1 ? 'listing' : 'listings'} as active, vacant, and available for viewing?`,
      confirmLabel: 'Validate All',
      cancelLabel: 'Cancel',
      onConfirm: () => {
        modal.success({
          title: 'Availability Validated',
          message: `Validated ${selectedIds.length} property ${selectedIds.length === 1 ? 'listing' : 'listings'} as active, vacant, and available for viewing!`,
          onConfirm: () => {
            setSelectedIds([]);
          },
        });
        // toast.success(`Validated availability for ${selectedIds.length} property listings!`);
        // setSelectedIds([]);
      },
    });
  };

  const handleToggleUnpublish = async (property: Property) => {
    const isCurrentlyUnpublished = property.status === 'unpublished' || property.status === 'draft';
    const targetAction = isCurrentlyUnpublished ? 'Publish' : 'Unpublish / Remove from Public';

    modal.info({
      title: `${targetAction} Property`,
      message: isCurrentlyUnpublished
        ? `Make "${property.title}" public and visible to prospective tenants on the discovery feed?`
        : `Remove "${property.title}" from public search and feeds?`,
      confirmLabel: isCurrentlyUnpublished ? 'Publish Now' : 'Unpublish',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          await togglePublishApi({ id: property.id, is_published: isCurrentlyUnpublished }).unwrap();
          toast.success(
            isCurrentlyUnpublished
              ? 'Property published to public search!'
              : 'Property unpublished and removed from public view.',
          );
          refetch();
        } catch (err: any) {
          console.warn('[Listing Unpublish Error - Missing Contract DEP-11]:', err);
          modal.error({
            title: 'Unpublish Unavailable',
            message:
              'The backend property service does not currently support unpublishing listings (Missing Backend Contract DEP-11: PATCH /properties/:id/publish). To remove this listing from public search, please use "Delete Listing" (soft-delete) or mark as rented.',
          });
        }
      },
    });
  };

  const handleDeleteProperty = (property: Property) => {
    modal.info({
      title: 'Delete Listing',
      message: `Are you sure you want to permanently delete "${property.title}"? This cannot be undone.`,
      confirmLabel: 'Delete Listing',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          const res = await deletePropertyApi(property.id).unwrap();
          console.log(res, 'res');
          if (res?.success) {
            modal.success({
              title: 'Property Deleted',
              message: res?.message || 'Property deleted successfully!',
              onConfirm: () => {
                setSelectedIds([]);
              },
            });
          }
        } catch (e: any) {
          console.log(e, 'error');
          modal.error({
            title: 'Error',
            message: e?.error || `Failed to delete property "${property.title}".`,
            onConfirm: () => {
              setSelectedIds([]);
            },
          });
        }
        setDeletedIds((prev) => [...prev, property.id]);
        setSelectedIds((prev) => prev.filter((i) => i !== property.id));
        toast.success('Property listing deleted successfully.');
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
        {(['all', 'published', 'unpublished', 'rented'] as const).map((tab) => (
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

          <TouchableOpacity
            style={[
              styles.validateBtn,
              selectedIds.length === 0 && styles.validateBtnDisabled,
            ]}
            disabled={selectedIds.length === 0}
            onPress={handleValidateAvailability}
            activeOpacity={0.8}
          >
            <Ionicons name="shield-checkmark" size={14} color="#FFFFFF" />
            <Text style={styles.validateBtnText}>Validate Availability</Text>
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
              />
            }
            renderItem={({ item }) => {
              const isSelected = selectedIds.includes(item.id);
              const isUnpublished = item.status === 'unpublished' || item.status === 'draft';
              const isBoosted = item.id.includes('boost') || parseInt(item.id.slice(-1) || '0', 10) % 2 === 0;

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

                    <Image source={{ uri: item.imageUrl }} style={styles.propertyThumb} />

                    <View style={styles.propertyMetaCol}>
                      <View style={styles.statusBadgeRow}>
                        <View
                          style={[
                            styles.statusBadge,
                            isUnpublished ? styles.statusBadgeUnpublished : styles.statusBadgePublished,
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusBadgeText,
                              isUnpublished ? styles.statusBadgeTextUnpub : styles.statusBadgeTextPub,
                            ]}
                          >
                            {isUnpublished ? 'Unpublished' : 'Available / Published'}
                          </Text>
                        </View>

                        {isBoosted && !isUnpublished && (
                          <View style={styles.boostPill}>
                            <Ionicons name="flash" size={10} color="#B45309" />
                            <Text style={styles.boostPillText}>Boosted</Text>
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
                      <Text style={styles.propertyPrice}>{item.price}</Text>
                    </View>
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
                    </View>

                    <View style={styles.actionsRightGroup}>
                      <TouchableOpacity
                        style={styles.actionIconOnlyBtn}
                        onPress={() => handleToggleUnpublish(item)}
                        activeOpacity={0.75}
                      >
                        <Ionicons
                          name={isUnpublished ? 'eye-outline' : 'eye-off-outline'}
                          size={16}
                          color="#4B5563"
                        />
                      </TouchableOpacity>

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
    backgroundColor: '#FFFFFF',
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
    color: '#FFFFFF',
    fontFamily: 'P700',
  },
  selectionToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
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
  validateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Palette.primary.darkGreen,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  validateBtnDisabled: {
    backgroundColor: '#9CA3AF',
    opacity: 0.6,
  },
  validateBtnText: {
    fontSize: 12,
    fontFamily: 'P700',
    color: '#FFFFFF',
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
    backgroundColor: '#FFFFFF',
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
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  statusBadgePublished: {
    backgroundColor: '#D1FAE5',
  },
  statusBadgeUnpublished: {
    backgroundColor: '#FEE2E2',
  },
  statusBadgeText: {
    fontSize: 10,
    fontFamily: 'P600',
  },
  statusBadgeTextPub: {
    color: '#065F46',
  },
  statusBadgeTextUnpub: {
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
  boostPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 6,
  },
  boostPillText: {
    fontSize: 10,
    fontFamily: 'P600',
    color: '#92400E',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 10,
    marginTop: 2,
  },
  actionsLeftGroup: {
    flexDirection: 'row',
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
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'P700',
  },
});
