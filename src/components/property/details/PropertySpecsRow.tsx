import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { Property } from '@/types/property';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export interface PropertySpecsRowProps {
  property: Property;
}

export const PropertySpecsRow: React.FC<PropertySpecsRowProps> = ({ property }) => {
  return (
    <View style={styles.featuresRow}>
      {property.listing_type === 'land' ? (
        <>
          <View style={styles.featureCard}>
            <Ionicons name="crop-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.land_size_sqm || 600} SQM</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="layers-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.plots_count || 1} Plot(s)</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="document-text-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{(property.title_type || 'C of O').toUpperCase()}</Text>
          </View>
        </>
      ) : property.listing_type === 'warehouse' ? (
        <>
          <View style={styles.featureCard}>
            <Ionicons name="scan-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.total_covered_area_sqm || 500} SQM</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="resize-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.clear_ceiling_height_meters || 8}m Clear</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="flash-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.has_three_phase_power ? '3-Phase' : 'Standard'}</Text>
          </View>
        </>
      ) : property.listing_type === 'office' ? (
        <>
          <View style={styles.featureCard}>
            <Ionicons name="cube-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.floor_area_sqm || 100} SQM</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="people-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.workstation_capacity || 10} Desks</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="swap-vertical-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.has_elevator ? 'Elevator' : 'Stairs'}</Text>
          </View>
        </>
      ) : property.listing_type === 'commercial' ? (
        <>
          <View style={styles.featureCard}>
            <Ionicons name="cube-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.floor_area_sqm || 100} SQM</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="trail-sign-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.has_main_road_frontage ? 'Main Road' : 'Commercial'}</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="flash-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.powerSupply ?? '24 Hours'}</Text>
          </View>
        </>
      ) : (
        <>
          <View style={styles.featureCard}>
            <Ionicons name="bed-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.bedrooms ?? 1} Bed</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="water-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.bathrooms ?? 1} Bath</Text>
          </View>
          <View style={styles.featureCard}>
            <Ionicons name="flash-outline" size={20} color={Palette.primary.darkGreen} />
            <Text style={styles.featureText}>{property.powerSupply ?? '22 Hours'}</Text>
          </View>
        </>
      )}
    </View>
  );
};

export default PropertySpecsRow;

const styles = StyleSheet.create({
  featuresRow: {
    flexDirection: 'row',
    paddingHorizontal: SpacingScale.lg,
    gap: SpacingScale.md,
    marginBottom: SpacingScale.lg,
  },
  featureCard: {
    flex: 1,
    backgroundColor: Palette.primary.paleGreen,
    paddingVertical: SpacingScale.md,
    paddingHorizontal: SpacingScale.sm,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  featureText: {
    ...Typography.caption,
    fontFamily: 'P600',
    color: Palette.primary.darkGreen,
  },
});
