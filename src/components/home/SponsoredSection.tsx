import { Palette, Radii, SpacingScale, Surface, Typography } from "@/constants/theme";
import { Property } from "@/types/property";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { memo, useRef, useState } from "react";
import {
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface SponsoredSectionProps {
  properties: Property[];
  onPropertyPress: (property: Property) => void;
  onToggleFavorite?: (propertyId: string) => void;
}

const SponsoredCardItem: React.FC<{
  prop: Property;
  onPropertyPress: (property: Property) => void;
  onToggleFavorite?: (propertyId: string) => void;
}> = memo(({ prop, onPropertyPress, onToggleFavorite }) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [imageError, setImageError] = useState(false);

  const priceDisplay =
    typeof prop.price === "string" && prop.price.trim().length > 0
      ? prop.price
      : typeof prop.price === "number"
        ? `₦${(prop.price as number).toLocaleString()}`
        : "Price on request";

  const hasValidImage =
    !imageError && typeof prop.imageUrl === "string" && prop.imageUrl.trim().length > 0;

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

    onToggleFavorite?.(prop.id);
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => onPropertyPress(prop)}
      accessibilityRole="button"
      accessibilityLabel={`Sponsored listing: ${prop.title}, ${priceDisplay}`}
    >
      {/* Image Container */}
      <View style={styles.imageBox}>
        {hasValidImage ? (
          <Image
            source={{ uri: prop.imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Ionicons name="home-outline" size={24} color={Palette.neutrals.silver} />
          </View>
        )}

        <View style={styles.sponsoredPill}>
          <Text style={styles.sponsoredPillText}>Sponsored</Text>
        </View>

        {onToggleFavorite && (
          <TouchableOpacity
            style={styles.favBtn}
            activeOpacity={0.8}
            onPress={handleFavPress}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel={
              prop.isFavorite
                ? `Remove ${prop.title} from favorites`
                : `Save ${prop.title} to favorites`
            }
            accessibilityState={{ selected: Boolean(prop.isFavorite) }}
          >
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <Ionicons
                name={prop.isFavorite ? "heart" : "heart-outline"}
                size={16}
                color={
                  prop.isFavorite
                    ? Palette.semantic.error
                    : Palette.neutrals.ink
                }
              />
            </Animated.View>
          </TouchableOpacity>
        )}
      </View>

      {/* Details Box */}
      <View style={styles.detailsBox}>
        <Text style={styles.cardPrice} numberOfLines={1}>
          {priceDisplay}
        </Text>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {prop.title}
        </Text>
        {Boolean(prop.location) && (
          <View style={styles.locationRow}>
            <Ionicons
              name="location-outline"
              size={12}
              color={Palette.neutrals.ash}
            />
            <Text style={styles.locationText} numberOfLines={1}>
              {prop.location}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
});

SponsoredCardItem.displayName = "SponsoredCardItem";

export const SponsoredSection: React.FC<SponsoredSectionProps> = memo(
  ({ properties, onPropertyPress, onToggleFavorite }) => {
    if (!properties || properties.length === 0) return null;

    const uniqueProperties = properties.filter(
      (prop, idx, arr) => arr.findIndex((p) => p.id === prop.id) === idx
    );

    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.title} accessibilityRole="header">
            Featured & Sponsored
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {uniqueProperties.map((prop, idx) => (
            <SponsoredCardItem
              key={`${prop.id}-${idx}`}
              prop={prop}
              onPropertyPress={onPropertyPress}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </ScrollView>
      </View>
    );
  }
);

SponsoredSection.displayName = "SponsoredSection";

const styles = StyleSheet.create({
  container: {
    marginBottom: SpacingScale.lg,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SpacingScale.sm,
  },
  title: {
    ...Typography.bodyM,
    fontFamily: "P700",
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  scrollContent: {
    gap: SpacingScale.md,
    paddingRight: SpacingScale.md,
  },
  card: {
    width: 244,
    borderRadius: Radii.lg,
    overflow: "hidden",
    backgroundColor: Surface.card,
    borderWidth: 1,
    borderColor: Surface.hairline,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1,
  },
  imageBox: {
    width: "100%",
    height: 136,
    position: "relative",
    backgroundColor: Surface.subtle,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Surface.subtle,
  },
  sponsoredPill: {
    position: "absolute",
    top: SpacingScale.sm,
    left: SpacingScale.sm,
    backgroundColor: "rgba(23, 23, 23, 0.78)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radii.sm,
  },
  sponsoredPillText: {
    fontFamily: "P600",
    fontSize: 10,
    color: Palette.neutrals.white,
    letterSpacing: 0.2,
  },
  favBtn: {
    position: "absolute",
    top: SpacingScale.sm,
    right: SpacingScale.sm,
    width: 32,
    height: 32,
    borderRadius: Radii.pill,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  detailsBox: {
    padding: SpacingScale.md,
    gap: 2,
  },
  cardPrice: {
    ...Typography.bodyM,
    fontFamily: "P700",
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
  cardTitle: {
    ...Typography.bodyS,
    fontFamily: "P600",
    fontSize: 13,
    color: Palette.neutrals.charcoal,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 2,
  },
  locationText: {
    ...Typography.caption,
    fontFamily: "P400",
    fontSize: 12,
    color: Palette.neutrals.ash,
    flex: 1,
  },
});
