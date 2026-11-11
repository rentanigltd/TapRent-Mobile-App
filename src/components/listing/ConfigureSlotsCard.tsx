import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { InspectionSlot } from '@/types/inspection';
import {
  DraftInspectionSlotConfig,
  formatTimeDisplay12h,
  summarizeDraftSlotConfig,
  summarizeSlotOverview,
} from '@/utils/listingSlots';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export interface ConfigureSlotsCardProps {
  isEditMode?: boolean;
  draftSlots: readonly DraftInspectionSlotConfig[];
  persistedSlots?: readonly InspectionSlot[];
  availableSlotsCount?: number;
  isLoadingSlots?: boolean;
  isSlotsError?: boolean;
  isDeletingSlotId?: string | null;
  onRetryLoadSlots?: () => void;
  onOpenAddSlot: () => void;
  onEditDraftSlot: (slot: DraftInspectionSlotConfig) => void;
  onRemoveDraftSlot: (tempId: string) => void;
  onDeletePersistedSlot?: (slotId: string) => void;
}

const MAX_VISIBLE_LIVE_SLOTS = 6;

const ConfigureSlotsCardComponent = ({
  isEditMode = false,
  draftSlots,
  persistedSlots = [],
  availableSlotsCount,
  isLoadingSlots = false,
  isSlotsError = false,
  isDeletingSlotId = null,
  onRetryLoadSlots,
  onOpenAddSlot,
  onEditDraftSlot,
  onRemoveDraftSlot,
  onDeletePersistedSlot,
}: ConfigureSlotsCardProps) => {
  const overview = useMemo(
    () => summarizeSlotOverview(draftSlots, persistedSlots),
    [draftSlots, persistedSlots]
  );

  const visiblePersistedSlots = useMemo(
    () => persistedSlots.slice(0, MAX_VISIBLE_LIVE_SLOTS),
    [persistedSlots]
  );
  const hiddenPersistedCount = Math.max(0, persistedSlots.length - MAX_VISIBLE_LIVE_SLOTS);

  return (
    <View style={styles.sectionCard}>
      <View style={styles.cardHeaderRow}>
        <View style={styles.cardTitleGroup}>
          <Ionicons name="calendar-outline" size={20} color={Palette.primary.darkGreen} />
          <Text style={styles.cardTitle}>Inspection Availability Slots</Text>
        </View>
        <View
          style={[
            styles.statusPill,
            overview.hasAnySlots ? styles.statusPillActive : styles.statusPillOptional,
          ]}
        >
          <Text
            style={[
              styles.statusPillText,
              overview.hasAnySlots ? styles.statusPillTextActive : styles.statusPillTextOptional,
            ]}
          >
            {overview.hasAnySlots ? 'Configured' : 'Optional'}
          </Text>
        </View>
      </View>

      <Text style={styles.helperText}>
        {isEditMode
          ? 'View live inspection windows on this property, remove unbooked slots, or publish additional viewing schedules.'
          : 'Pre-configure viewing dates and time windows now. Selected schedules are saved cleanly in your draft and created automatically once the listing publishes.'}
      </Text>

      {/* Edit Mode: Live Backend Slots */}
      {isEditMode && isLoadingSlots ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
          <Text style={styles.loadingText}>Loading live inspection slots...</Text>
        </View>
      ) : null}

      {isEditMode && isSlotsError ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle-outline" size={18} color={Palette.semantic.error} />
          <Text style={styles.errorBannerText}>
            Could not load existing inspection slots.
          </Text>
          {onRetryLoadSlots ? (
            <TouchableOpacity
              onPress={onRetryLoadSlots}
              style={styles.retryChipBtn}
              activeOpacity={0.8}
            >
              <Text style={styles.retryChipText}>Retry</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}

      {isEditMode && !isLoadingSlots && !isSlotsError ? (
        persistedSlots.length > 0 ? (
          <View style={styles.listContainer}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>
                {persistedSlots.length} live slot{persistedSlots.length === 1 ? '' : 's'}
                {typeof availableSlotsCount === 'number'
                  ? ` (${availableSlotsCount} available)`
                  : ''}
              </Text>
            </View>

            {visiblePersistedSlots.map((slot) => {
              const slotDate = slot.slot_date || slot.date || 'Scheduled';
              const isBooked = slot.is_available === false || slot.status === 'booked';
              const isDeleting = isDeletingSlotId === slot.id;

              return (
                <View key={slot.id} style={styles.slotItemRow}>
                  <View style={styles.slotItemInfo}>
                    <View style={styles.slotItemTopRow}>
                      <Text style={styles.slotItemDate}>{slotDate}</Text>
                      <View
                        style={[
                          styles.modeTag,
                          isBooked ? styles.bookedTag : styles.availableTag,
                        ]}
                      >
                        <Text
                          style={[
                            styles.modeTagText,
                            isBooked ? styles.bookedTagText : styles.availableTagText,
                          ]}
                        >
                          {isBooked ? 'Booked' : 'Open'}
                        </Text>
                      </View>
                    </View>
                    <Text style={styles.slotItemSub}>
                      {formatTimeDisplay12h(slot.start_time)} -{' '}
                      {formatTimeDisplay12h(slot.end_time)}
                    </Text>
                  </View>

                  {onDeletePersistedSlot && !isBooked ? (
                    <TouchableOpacity
                      onPress={() => onDeletePersistedSlot(slot.id)}
                      disabled={Boolean(isDeletingSlotId)}
                      style={styles.iconActionBtn}
                      accessibilityLabel="Delete inspection slot"
                      activeOpacity={0.75}
                    >
                      {isDeleting ? (
                        <ActivityIndicator size="small" color={Palette.semantic.error} />
                      ) : (
                        <Ionicons name="trash-outline" size={18} color={Palette.semantic.error} />
                      )}
                    </TouchableOpacity>
                  ) : null}
                </View>
              );
            })}

            {hiddenPersistedCount > 0 ? (
              <Text style={styles.moreSlotsNote}>
                + {hiddenPersistedCount} more live slot{hiddenPersistedCount === 1 ? '' : 's'} on this property
              </Text>
            ) : null}
          </View>
        ) : (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyBoxText}>
              No active inspection slots yet on this property.
            </Text>
          </View>
        )
      ) : null}

      {/* New Listing Mode: Draft Schedules */}
      {!isEditMode && draftSlots.length > 0 ? (
        <View style={styles.listContainer}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{overview.headline}</Text>
          </View>

          {draftSlots.map((item) => (
            <View key={item.tempId} style={styles.slotItemRow}>
              <View style={styles.slotItemInfo}>
                <View style={styles.slotItemTopRow}>
                  <View style={styles.modeTag}>
                    <Text style={styles.modeTagText}>
                      {item.mode === 'batch' ? 'Batch Window' : 'Single Slot'}
                    </Text>
                  </View>
                </View>
                <Text style={styles.slotItemSub} numberOfLines={2}>
                  {summarizeDraftSlotConfig(item)}
                </Text>
              </View>

              <View style={styles.rowActions}>
                <TouchableOpacity
                  onPress={() => onEditDraftSlot(item)}
                  style={styles.iconActionBtn}
                  accessibilityLabel="Edit slot schedule"
                  activeOpacity={0.75}
                >
                  <Ionicons name="create-outline" size={18} color={Palette.primary.darkGreen} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => onRemoveDraftSlot(item.tempId)}
                  style={styles.iconActionBtn}
                  accessibilityLabel="Remove slot schedule"
                  activeOpacity={0.75}
                >
                  <Ionicons name="trash-outline" size={18} color={Palette.semantic.error} />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      <TouchableOpacity
        style={styles.configureBtn}
        onPress={onOpenAddSlot}
        activeOpacity={0.85}
      >
        <Ionicons
          name={overview.hasAnySlots ? 'add-circle-outline' : 'calendar-clear-outline'}
          size={19}
          color={Palette.primary.darkGreen}
        />
        <Text style={styles.configureBtnText}>
          {isEditMode
            ? 'Add New Viewing Slots'
            : draftSlots.length > 0
            ? 'Add Another Slot Schedule'
            : 'Configure Inspection Slots'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export const ConfigureSlotsCard = React.memo(ConfigureSlotsCardComponent);

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: Palette.neutrals.white,
    borderRadius: 16,
    padding: SpacingScale.md,
    gap: SpacingScale.sm + 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  cardTitle: {
    ...Typography.bodyM,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusPillOptional: {
    backgroundColor: '#F3F4F6',
  },
  statusPillActive: {
    backgroundColor: Palette.primary.paleGreen,
  },
  statusPillText: {
    fontSize: 11,
    fontFamily: 'P600',
  },
  statusPillTextOptional: {
    color: Palette.neutrals.ash,
  },
  statusPillTextActive: {
    color: Palette.primary.darkGreen,
  },
  helperText: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ash,
    lineHeight: 18,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  loadingText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  errorBannerText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.semantic.error,
    flex: 1,
  },
  retryChipBtn: {
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: Palette.semantic.error,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  retryChipText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.semantic.error,
  },
  emptyBox: {
    backgroundColor: Palette.neutrals.offWhite,
    borderRadius: 10,
    padding: SpacingScale.sm + 2,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  emptyBoxText: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
  },
  listContainer: {
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  slotItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    backgroundColor: Palette.neutrals.offWhite,
    borderRadius: 12,
    padding: SpacingScale.sm + 2,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  slotItemInfo: {
    flex: 1,
    gap: 4,
  },
  slotItemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  slotItemDate: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.neutrals.ink,
  },
  modeTag: {
    backgroundColor: Palette.primary.paleGreen,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  modeTagText: {
    fontSize: 10,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  availableTag: {
    backgroundColor: '#ECFDF5',
  },
  availableTagText: {
    color: '#065F46',
  },
  bookedTag: {
    backgroundColor: '#FEF3C7',
  },
  bookedTagText: {
    color: '#92400E',
  },
  slotItemSub: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.charcoal,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  iconActionBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: Palette.neutrals.white,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moreSlotsNote: {
    ...Typography.caption,
    fontFamily: 'P500',
    color: Palette.neutrals.ash,
    paddingLeft: 2,
  },
  configureBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Palette.primary.paleGreen,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  configureBtnText: {
    ...Typography.bodyS,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
});

