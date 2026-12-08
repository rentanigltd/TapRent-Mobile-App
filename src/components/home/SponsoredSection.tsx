import { Palette, Radii, SpacingScale, Surface, Typography } from "@/constants/theme";
import { Property } from "@/types/property";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { memo, useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";

interface SponsoredSectionProps {
  properties: Property[];
  onPropertyPress: (property: Property) => void;
  onToggleFavorite?: (propertyId: string) => void;
}

const SponsoredCardItem: React.FC<{
  prop: Property;
  cardWidth: number;
  onPropertyPress: (property: Property) => void;
  onToggleFavorite?: (propertyId: string) => void;
}> = memo(({ prop, cardWidth, onPropertyPress, onToggleFavorite }) => {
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
      style={[styles.card, { width: cardWidth }]}
      activeOpacity={0.9}
      onPress={() => onPropertyPress(prop)}
      accessibilityRole="button"
      accessibilityLabel={`Featured listing: ${prop.title}, ${priceDisplay}`}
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
                size={17}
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
        <Text
          style={styles.cardPrice}
          numberOfLines={1}
          ellipsizeMode="tail"
          adjustsFontSizeToFit
          minimumFontScale={0.88}
        >
          {priceDisplay}
        </Text>
        <Text style={styles.cardTitle} numberOfLines={2} ellipsizeMode="tail">
          {prop.title}
        </Text>
        {Boolean(prop.location) && (
          <View style={styles.locationRow}>
            <Ionicons
              name="location-outline"
              size={12}
              color={Palette.neutrals.ash}
            />
            <Text style={styles.locationText} numberOfLines={1} ellipsizeMode="tail">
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
    const { width } = useWindowDimensions();
    const scrollRef = useRef<ScrollView>(null);
    const currentIndexRef = useRef(0);
    const isDraggingRef = useRef(false);

    const uniqueProperties = (properties || []).filter(
      (prop, idx, arr) => arr.findIndex((p) => p.id === prop.id) === idx
    );
    const cardWidth = Math.min(280, Math.max(248, width - 72));
    const cardStep = cardWidth + SpacingScale.md;
    const itemCount = uniqueProperties.length;

    useEffect(() => {
      if (itemCount <= 1) return;
      const interval = setInterval(() => {
        if (isDraggingRef.current) return;
        const nextIndex = (currentIndexRef.current + 1) % itemCount;
        currentIndexRef.current = nextIndex;
        scrollRef.current?.scrollTo({
          x: nextIndex * cardStep,
          animated: true,
        });
      }, 4500);
      return () => clearInterval(interval);
    }, [itemCount, cardStep]);

    if (itemCount === 0) return null;

    return (
      <View style={styles.container}>
        <View style={styles.headerRow}>
          <Text style={styles.title} accessibilityRole="header">
            Featured Listings
          </Text>
          <Text style={styles.sponsoredMeta}>Sponsored</Text>
        </View>

        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          onScrollBeginDrag={() => {
            isDraggingRef.current = true;
          }}
          onMomentumScrollEnd={(event) => {
            const offsetX = event.nativeEvent.contentOffset.x;
            currentIndexRef.current = Math.max(
              0,
              Math.min(itemCount - 1, Math.round(offsetX / cardStep))
            );
            isDraggingRef.current = false;
          }}
          onScrollEndDrag={() => {
            isDraggingRef.current = false;
          }}
        >
          {uniqueProperties.map((prop, idx) => (
            <SponsoredCardItem
              key={`${prop.id}-${idx}`}
              prop={prop}
              cardWidth={cardWidth}
              onPropertyPress={onPropertyPress}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </ScrollView>

        <View style={styles.feedDividerRow}>
          <Text style={styles.feedDividerLabel} accessibilityRole="header">
            All Listings
          </Text>
        </View>
      </View>
    );
  }
);

SponsoredSection.displayName = "SponsoredSection";

const styles = StyleSheet.create({
  container: {
    marginBottom: SpacingScale.sm,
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
  sponsoredMeta: {
    ...Typography.caption,
    fontFamily: "P500",
    fontSize: 11,
    color: Palette.neutrals.ash,
  },
  scrollContent: {
    gap: 12,
    paddingRight: SpacingScale.md,
  },
  card: {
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
    height: 140,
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
    width: 34,
    height: 34,
    borderRadius: Radii.pill,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    alignItems: "center",
    justifyContent: "center",
  },
  detailsBox: {
    padding: 12,
    gap: 3,
  },
  cardPrice: {
    ...Typography.bodyM,
    fontFamily: "P700",
    fontSize: 16,
    lineHeight: 21,
    color: Palette.neutrals.ink,
  },
  cardTitle: {
    ...Typography.bodyS,
    fontFamily: "P600",
    fontSize: 14,
    lineHeight: 19,
    minHeight: 38,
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
  feedDividerRow: {
    marginTop: SpacingScale.md,
    paddingTop: SpacingScale.md,
    borderTopWidth: 1,
    borderTopColor: Surface.hairline,
  },
  feedDividerLabel: {
    ...Typography.bodyM,
    fontFamily: "P700",
    fontSize: 15,
    color: Palette.neutrals.ink,
  },
});
