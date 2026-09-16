import { PropertyGrid } from '@/components/home/PropertyGrid';
import { BatchInspectionSlotModal } from '@/components/landlord/BatchInspectionSlotModal';
import { PropertyGridSkeleton } from '@/components/ui/property-card-skeleton';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType } from '@/features/auth/authSelectors';
import { useListings } from '@/hooks/useListings';
import { Property } from '@/types/property';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';

export default function ListingsScreen() {
  const accountType = useSelector(selectAccountType);
  const isLandlordOrAgent = accountType === 'Landlord' || accountType === 'Agent';

  const {
    properties,
    isLoading,
    handlePropertyPress,
    handleCreatePress,
    router,
  } = useListings();

  // Batch inspection modal state
  const [selectedPropertyForSlots, setSelectedPropertyForSlots] = useState<Property | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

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
        <TouchableOpacity
          onPress={handleCreatePress}
          style={styles.iconBtn}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={24} color={Palette.neutrals.white} />
        </TouchableOpacity>
      </View>

      {/* Action Banner for Landlord / Agent */}
      {isLandlordOrAgent && properties.length > 0 ? (
        <View style={styles.banner}>
          <Ionicons name="calendar" size={20} color={Palette.primary.darkGreen} />
          <View style={styles.bannerTextContainer}>
            <Text style={styles.bannerTitle}>Inspection Slot Schedules</Text>
            <Text style={styles.bannerSubtitle}>
              Tap "Set Slots" on any property below to generate batch inspection slots for buyers & tenants.
            </Text>
          </View>
        </View>
      ) : null}

      <View style={styles.content}>
        {isLoading ? (
          <PropertyGridSkeleton count={6} />
        ) : (
          <View style={styles.gridWrapper}>
            <PropertyGrid
              properties={properties}
              onPropertyPress={(property) => {
                if (isLandlordOrAgent) {
                  handleOpenSlotModal(property);
                } else {
                  handlePropertyPress(property);
                }
              }}
            />
          </View>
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
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.primary.paleGreen,
    paddingHorizontal: SpacingScale.md,
    paddingVertical: 10,
    gap: SpacingScale.sm,
  },
  bannerTextContainer: {
    flex: 1,
  },
  bannerTitle: {
    ...Typography.caption,
    fontFamily: 'P700',
    color: Palette.primary.darkGreen,
  },
  bannerSubtitle: {
    ...Typography.caption,
    fontFamily: 'P400',
    color: Palette.neutrals.ink,
    fontSize: 10,
  },
  content: {
    flex: 1,
    backgroundColor: Palette.neutrals.white,
  },
  gridWrapper: {
    flex: 1,
  },
});
