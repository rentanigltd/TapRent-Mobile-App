import { Palette, Radii, SpacingScale, Surface, Typography } from '@/constants/theme';
import { Property } from '@/types/property';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface PropertyCardProps {
  property: Property;
  onPress?: (property: Property) => void;
  onToggleFavorite?: (propertyId: string) => void;
}

function resolveListingBadge(property: Property): { label: string; isSponsored: boolean } | null {
  if (property.is_sponsored || property.is_boosted) {
    return { label: 'Sponsored', isSponsored: true };
  }
  const raw = (property.status || '').toLowerCase().trim();
  if (raw === 'for_rent') return { label: 'For Rent', isSponsored: false };
  if (raw === 'for_sale') return { label: 'For Sale', isSponsored: false };
  if (raw === 'short_let') return { label: 'Short Let', isSponsored: false };
  if (raw === 'lease') return { label: 'Lease', isSponsored: false };
  return null;
}

export const PropertyCard: React.FC<PropertyCardProps> = React.memo(
  ({ property, onPress, onToggleFavorite }) => {
    const isFav = Boolean(property.isFavorite);
    const scaleAnim = useRef(new Animated.Value(1)).current;
    const [imageError, setImageError] = useState(false);

    const handleFavPress = (e?: { stopPropagation?: () => void }) => {
      e?.stopPropagation?.();
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.28,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 4,
          tension: 45,
          useNativeDriver: true,
        }),
      ]).start();

      onToggleFavorite?.(property.id);
    };

    const titleDisplay =
      typeof property.title === 'string' && property.title.trim().length > 0
        ? property.title.trim()
        : 'Property Listing';

    const priceDisplay =
      typeof property.price === 'string' && property.price.trim().length > 0
        ? property.price
        : typeof property.price === 'number'
          ? `₦${(property.price as number).toLocaleString()}`
          : 'Price on request';

    const isShortLet =
      property.status === 'short_let' ||
      property.listing_type === 'short_let' ||
      property.category === 'Short Let';

    const locationDisplay = useMemo(() => {
      if (typeof property.location === 'string' && property.location.trim().length > 0) {
        return property.location.trim();
      }
      const addr = property.address;
      if (addr && typeof addr === 'object') {
        const joined = [addr.area, addr.city, addr.state].filter(Boolean).join(', ');
        if (joined) return joined;
      }
      return '';
    }, [property.location, property.address]);

    const specsSummary = useMemo(() => {
      const parts: string[] = [];
      if (typeof property.bedrooms === 'number' && property.bedrooms > 0) {
        parts.push(`${property.bedrooms} ${property.bedrooms === 1 ? 'Bed' : 'Beds'}`);
      }
      if (typeof property.bathrooms === 'number' && property.bathrooms > 0) {
        parts.push(`${property.bathrooms} ${property.bathrooms === 1 ? 'Bath' : 'Baths'}`);
      }
      if (parts.length === 0 && typeof property.category === 'string' && property.category.trim()) {
        parts.push(property.category.trim());
      }
      if (typeof property.available_units === 'number' && property.available_units > 1) {
        parts.push(`${property.available_units} units available`);
      }
      if (typeof property.timePosted === 'string' && property.timePosted.trim()) {
        parts.push(property.timePosted.trim());
      }
      return parts.join(' · ');
    }, [property.bedrooms, property.bathrooms, property.category, property.available_units, property.timePosted]);

    const agentNameDisplay =
      typeof property.agentName === 'string' && property.agentName.trim().length > 0
        ? property.agentName.trim()
        : '';

    const hasValidImage =
      !imageError && typeof property.imageUrl === 'string' && property.imageUrl.trim().length > 0;
    const badge = resolveListingBadge(property);
    const showImageCount = typeof property.imageCount === 'number' && property.imageCount > 1;

    return (
      <TouchableOpacity
        activeOpacity={0.92}
        style={styles.cardContainer}
        onPress={() => onPress?.(property)}
        accessibilityRole="button"
        accessibilityLabel={`${titleDisplay}, ${priceDisplay}${locationDisplay ? `, ${locationDisplay}` : ''}`}
      >
        {/* Photography Container */}
        <View style={styles.imageContainer}>
          {hasValidImage ? (
            <Image
              source={{ uri: property.imageUrl }}
              style={styles.propertyImage}
              resizeMode="cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="home-outline" size={32} color={Palette.neutrals.silver} />
              <Text style={styles.imagePlaceholderText}>Photo unavailable</Text>
            </View>
          )}

          {/* Minimal Top-Left Context Badge */}
          {badge && (
            <View
              style={[
                styles.statusPill,
                badge.isSponsored ? styles.sponsoredPill : styles.standardPill,
              ]}
            >
              <Text
                style={[
                  styles.statusPillText,
                  badge.isSponsored ? styles.sponsoredPillText : styles.standardPillText,
                ]}
              >
                {badge.label}
              </Text>
            </View>
          )}

          {/* Top-Right Accessible Favourite Button */}
          {onToggleFavorite && (
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.favoriteButton}
              onPress={handleFavPress}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel={
                isFav
                  ? `Remove ${titleDisplay} from favorites`
                  : `Save ${titleDisplay} to favorites`
              }
              accessibilityState={{ selected: isFav }}
            >
              <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
                <Ionicons
                  name={isFav ? 'heart' : 'heart-outline'}
                  size={19}
                  color={isFav ? Palette.semantic.error : Palette.neutrals.ink}
                />
              </Animated.View>
            </TouchableOpacity>
          )}

          {/* Bottom-Right Photo Count (only when multiple photos exist) */}
          {showImageCount && (
            <View style={styles.imageCountBadge}>
              <Ionicons name="images-outline" size={12} color={Palette.neutrals.white} />
              <Text style={styles.imageCountText}>{property.imageCount}</Text>
            </View>
          )}
        </View>

        {/* Architectural Calm Details Box */}
        <View style={styles.detailsContainer}>
          {/* Price Row (graceful scaling for very large amounts) */}
          <View style={styles.priceRow}>
            <View style={styles.priceGroup}>
              <Text
                style={styles.price}
                numberOfLines={1}
                ellipsizeMode="tail"
                adjustsFontSizeToFit
                minimumFontScale={0.85}
              >
                {priceDisplay}
              </Text>
              {isShortLet || property.pricing_model === 'daily' ? (
                <Text style={styles.priceUnit}>/day</Text>
              ) : property.pricing_model === 'monthly' ? (
                <Text style={styles.priceUnit}>/mo</Text>
              ) : property.pricing_model === 'quarterly' ? (
                <Text style={styles.priceUnit}>/3 mos</Text>
              ) : property.pricing_model === 'biannual' ? (
                <Text style={styles.priceUnit}>/6 mos</Text>
              ) : property.pricing_model === 'per_sqm_per_annum' ? (
                <Text style={styles.priceUnit}>/sqm/yr</Text>
              ) : property.status !== 'for_sale' ? (
                <Text style={styles.priceUnit}>/yr</Text>
              ) : null}
            </View>
            {Boolean(property.listing_id) && (
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 10,
                  fontFamily: 'P600',
                  color: Palette.primary.forestGreen,
                  backgroundColor: Palette.primary.paleGreen,
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 4,
                  marginLeft: 6,
                }}
              >
                {property.listing_id}
              </Text>
            )}
          </View>

          {/* Readable Property Title */}
          <Text style={styles.title} numberOfLines={2} ellipsizeMode="tail">
            {titleDisplay}
          </Text>

          {/* Location */}
          {Boolean(locationDisplay) && (
            <View style={styles.locationRow}>
              <Ionicons
                name="location-outline"
                size={14}
                color={Palette.neutrals.ash}
              />
              <Text style={styles.locationText} numberOfLines={1}>
                {property.landmark
                  ? `${locationDisplay} • Near ${property.landmark}`
                  : locationDisplay}
              </Text>
            </View>
          )}

          {/* Metadata Footer (real specs & host/agent name when available) */}
          {(Boolean(specsSummary) || Boolean(agentNameDisplay)) && (
            <View style={styles.metaFooter}>
              {Boolean(specsSummary) ? (
                <Text style={styles.specsText} numberOfLines={1}>
                  {specsSummary}
                </Text>
              ) : (
                <View style={styles.metaSpacer} />
              )}
              {Boolean(agentNameDisplay) && (
                <Text style={styles.agentName} numberOfLines={1}>
                  {agentNameDisplay}
                </Text>
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  }
);

PropertyCard.displayName = 'PropertyCard';

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
    borderRadius: Radii.lg,
    overflow: 'hidden',
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    marginBottom: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 16 / 9.5,
    position: 'relative',
    backgroundColor: Surface.subtle,
  },
  propertyImage: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SpacingScale.xs,
    backgroundColor: Surface.subtle,
  },
  imagePlaceholderText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ash,
  },
  statusPill: {
    position: 'absolute',
    top: SpacingScale.sm,
    left: SpacingScale.sm,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.sm,
  },
  standardPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
  },
  sponsoredPill: {
    backgroundColor: 'rgba(23, 23, 23, 0.78)',
  },
  statusPillText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    letterSpacing: 0.2,
  },
  standardPillText: {
    color: Palette.neutrals.ink,
  },
  sponsoredPillText: {
    color: Palette.neutrals.white,
  },
  favoriteButton: {
    position: 'absolute',
    top: SpacingScale.sm,
    right: SpacingScale.sm,
    width: 36,
    height: 36,
    borderRadius: Radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageCountBadge: {
    position: 'absolute',
    bottom: SpacingScale.sm,
    right: SpacingScale.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(17, 24, 39, 0.68)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  imageCountText: {
    ...Typography.caption,
    fontFamily: 'P600',
    fontSize: 11,
    color: Palette.neutrals.white,
  },
  detailsContainer: {
    padding: 12,
    backgroundColor: Surface.card,
    gap: 3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
  },
  priceGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  price: {
    ...Typography.h3,
    fontFamily: 'P700',
    fontSize: 18,
    lineHeight: 23,
    color: Palette.neutrals.ink,
    flexShrink: 1,
  },
  priceUnit: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ash,
    flexShrink: 0,
  },
  title: {
    ...Typography.bodyM,
    fontFamily: 'P600',
    fontSize: 15,
    lineHeight: 20,
    color: Palette.neutrals.ink,
    flexShrink: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  locationText: {
    ...Typography.bodyS,
    fontFamily: 'P400',
    fontSize: 13,
    lineHeight: 18,
    color: Palette.neutrals.ash,
    flex: 1,
  },
  metaFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SpacingScale.sm,
    marginTop: SpacingScale.sm,
    paddingTop: SpacingScale.sm,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  specsText: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.charcoal,
    flex: 1,
  },
  metaSpacer: {
    flex: 1,
  },
  agentName: {
    ...Typography.caption,
    fontFamily: 'P500',
    fontSize: 12,
    color: Palette.neutrals.ash,
    maxWidth: '45%',
  },
});
