import { Palette, Radii, SpacingScale, Surface, Typography } from '@/constants/theme';
import { Property } from '@/types/property';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export interface PropertySpecsRowProps {
  property: Property;
}

interface SpecItem {
  icon: any;
  label: string;
}

function formatSnake(str: string): string {
  return str
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');
}

export const PropertySpecsRow: React.FC<PropertySpecsRowProps> = ({ property }) => {
  const details = (property as any)?.details || (property as any)?.specifications || {};
  const listingType = property.listing_type || 'apartment';
  const specs: SpecItem[] = [];

  if (listingType === 'land') {
    const landSize = property.land_size_sqm || details.land_size_sqm;
    const plots = property.plots_count || details.plots_count;
    const acres = property.acres_count || details.acres_count;
    const titleType = property.title_type || details.title_type || (property as any)?.legal_disclosures?.title_type;
    const zoning = property.zoning || details.zoning;

    if (landSize) {
      specs.push({
        icon: 'crop-outline',
        label: `${landSize.toLocaleString()} SQM`,
      });
    }
    if (plots) {
      specs.push({
        icon: 'layers-outline',
        label: `${plots} Plot${plots > 1 ? 's' : ''}`,
      });
    } else if (acres) {
      specs.push({
        icon: 'layers-outline',
        label: `${acres} Acre${acres > 1 ? 's' : ''}`,
      });
    }
    if (titleType) {
      specs.push({
        icon: 'document-text-outline',
        label: titleType.replace(/_/g, ' ').toUpperCase(),
      });
    } else if (zoning) {
      specs.push({
        icon: 'business-outline',
        label: formatSnake(zoning),
      });
    }
  } else if (listingType === 'warehouse') {
    const coveredArea = property.total_covered_area_sqm || details.total_covered_area_sqm || property.floor_area_sqm || details.floor_area_sqm;
    const ceilingHeight = property.clear_ceiling_height_meters || details.clear_ceiling_height_meters;
    const hasThreePhase = property.has_three_phase_power ?? details.has_three_phase_power;
    const loadingDocks = property.loading_docks_count || details.loading_docks_count;

    if (coveredArea) {
      specs.push({
        icon: 'scan-outline',
        label: `${coveredArea.toLocaleString()} SQM`,
      });
    }
    if (ceilingHeight) {
      specs.push({
        icon: 'resize-outline',
        label: `${ceilingHeight}m Clear`,
      });
    }
    if (hasThreePhase !== undefined) {
      specs.push({
        icon: 'flash-outline',
        label: hasThreePhase ? '3-Phase Power' : '1-Phase Power',
      });
    } else if (loadingDocks) {
      specs.push({
        icon: 'cube-outline',
        label: `${loadingDocks} Docks`,
      });
    }
  } else if (listingType === 'office') {
    const floorArea = property.floor_area_sqm || details.floor_area_sqm;
    const workstations = property.workstation_capacity || details.workstation_capacity;
    const hasElevator = property.has_elevator ?? details.has_elevator;
    const meetingRooms = details.meeting_rooms;

    if (floorArea) {
      specs.push({
        icon: 'cube-outline',
        label: `${floorArea.toLocaleString()} SQM`,
      });
    }
    if (workstations) {
      specs.push({
        icon: 'people-outline',
        label: `${workstations} Desks`,
      });
    } else if (meetingRooms) {
      specs.push({
        icon: 'people-outline',
        label: `${meetingRooms} Meeting Rms`,
      });
    }
    if (hasElevator !== undefined) {
      specs.push({
        icon: 'swap-vertical-outline',
        label: hasElevator ? 'Elevator' : 'Stairs',
      });
    }
  } else if (listingType === 'commercial') {
    const floorArea = property.floor_area_sqm || details.floor_area_sqm || details.land_size_sqm;
    const hasFrontage = property.has_main_road_frontage ?? details.has_main_road_frontage;
    const commType = details.commercial_type || property.subtype;
    const power = property.powerSupply || details.power_backup;

    if (floorArea) {
      specs.push({
        icon: 'cube-outline',
        label: `${floorArea.toLocaleString()} SQM`,
      });
    }
    if (hasFrontage !== undefined) {
      specs.push({
        icon: 'trail-sign-outline',
        label: hasFrontage ? 'Main Road' : 'Commercial',
      });
    } else if (commType) {
      specs.push({
        icon: 'business-outline',
        label: formatSnake(commType),
      });
    }
    if (power) {
      specs.push({
        icon: 'flash-outline',
        label: formatSnake(power),
      });
    }
  } else {
    // Residential (Apartment or House)
    const beds = property.bedrooms ?? details.bedrooms;
    const baths = property.bathrooms ?? details.bathrooms;
    const toilets = property.toilets ?? details.toilets;
    const power = property.powerSupply || details.power_backup;
    const aptType = details.apartment_type || details.house_type;
    const sqMeters = property.square_meters || details.square_meters || details.plot_size_sqm;

    if (typeof beds === 'number' && beds > 0) {
      specs.push({
        icon: 'bed-outline',
        label: `${beds} Bed${beds > 1 ? 's' : ''}`,
      });
    } else if (aptType === 'studio' || aptType === 'self_contain') {
      specs.push({
        icon: 'bed-outline',
        label: formatSnake(aptType),
      });
    }

    if (typeof baths === 'number' && baths > 0) {
      specs.push({
        icon: 'water-outline',
        label: `${baths} Bath${baths > 1 ? 's' : ''}`,
      });
    } else if (typeof toilets === 'number' && toilets > 0) {
      specs.push({
        icon: 'water-outline',
        label: `${toilets} Toilet${toilets > 1 ? 's' : ''}`,
      });
    }

    if (sqMeters) {
      specs.push({
        icon: 'cube-outline',
        label: `${sqMeters} SQM`,
      });
    } else if (power && power !== 'None' && power !== 'none') {
      specs.push({
        icon: 'flash-outline',
        label: formatSnake(power),
      });
    } else if (details.is_serviced || (property as any).is_serviced) {
      specs.push({
        icon: 'shield-checkmark-outline',
        label: 'Serviced',
      });
    }
  }

  if (specs.length === 0) {
    return null;
  }

  return (
    <View style={styles.featuresRow}>
      {specs.map((item, index) => (
        <View key={index} style={styles.featureCard}>
          <Ionicons name={item.icon} size={20} color={Palette.primary.forestGreen} />
          <Text style={styles.featureText} numberOfLines={2}>
            {item.label}
          </Text>
        </View>
      ))}
    </View>
  );
};

export default PropertySpecsRow;

const styles = StyleSheet.create({
  featuresRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SpacingScale.lg,
    gap: SpacingScale.sm,
    marginBottom: SpacingScale.lg,
  },
  featureCard: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '28%',
    minWidth: 96,
    backgroundColor: Surface.canvas,
    paddingVertical: 12,
    paddingHorizontal: SpacingScale.sm,
    borderRadius: Radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderWidth: 1,
    borderColor: Surface.hairline,
  },
  featureText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 12,
    lineHeight: 16,
    color: Palette.neutrals.ink,
    textAlign: 'center',
  },
});
