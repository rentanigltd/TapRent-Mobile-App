import { Palette, SpacingScale, Typography } from "@/constants/theme";
import { Property } from "@/types/property";
import Ionicons from "@react-native-vector-icons/ionicons";
import React, { memo, useRef } from "react";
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

  const priceDisplay =
    typeof prop.price === "string"
      ? prop.price
      : typeof prop.price === "number"
        ? `₦${(prop.price as number).toLocaleString()}`
        : "₦0";

  const handleFavPress = (e: any) => {
    e.stopPropagation();
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.35,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    if (onToggleFavorite) {
      onToggleFavorite(prop.id);
    }
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.88}
      onPress={() => onPropertyPress(prop)}
    >
      {/* Image Container */}
      <View style={styles.imageBox}>
        <Image
          source={{
            uri: prop.imageUrl || "",
          }}
          style={styles.image}
          resizeMode="cover"
        />
        <View style={styles.sponsoredPill}>
          <Ionicons name="flash" size={10} color="#FEF3C7" />
          <Text style={styles.sponsoredPillText}>SPONSORED</Text>
        </View>
        {onToggleFavorite && (
          <TouchableOpacity
            style={styles.favBtn}
            activeOpacity={0.75}
            onPress={handleFavPress}
          >
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <Ionicons
                name={prop.isFavorite ? "heart" : "heart-outline"}
                size={15}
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
        <Text style={styles.cardTitle} numberOfLines={1}>
          {prop.title}
        </Text>
        <Text style={styles.cardPrice}>{priceDisplay}</Text>
        <View style={styles.locationRow}>
          <Ionicons
            name="location-outline"
            size={11}
            color={Palette.neutrals.mist}
          />
          <Text style={styles.locationText} numberOfLines={1}>
            {prop.location || "Nigeria"}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

SponsoredCardItem.displayName = "SponsoredCardItem";

export const SponsoredSection: React.FC<SponsoredSectionProps> = memo(
  ({ properties, onPropertyPress, onToggleFavorite }) => {
    if (!properties || properties.length === 0) return null;

    return (
      <View style={styles.container}>
        {/* Section Header */}
        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <View style={styles.iconCircle}>
              <Ionicons name="megaphone-outline" size={14} color="#D97706" />
            </View>
            <Text style={styles.title}>Sponsored Listings</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>BOOSTED</Text>
          </View>
        </View>

        {/* Horizontal Carousel */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {properties
            .filter((prop, idx, arr) => arr.findIndex((p) => p.id === prop.id) === idx)
            .map((prop, idx) => (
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
  },
);

SponsoredSection.displayName = "SponsoredSection";

const styles = StyleSheet.create({
  container: {
    marginVertical: SpacingScale.xs,
    paddingBottom: SpacingScale.xs,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SpacingScale.sm,
    marginBottom: SpacingScale.xs,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  iconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...Typography.bodyS,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
  },
  badge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FDE68A",
  },
  badgeText: {
    fontFamily: "P700",
    fontSize: 9,
    color: "#B45309",
    letterSpacing: 0.5,
  },
  scrollContent: {
    paddingHorizontal: SpacingScale.xs,
    gap: 10,
  },
  card: {
    width: 200,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: Palette.primary.darkGreen,
  },
  imageBox: {
    width: "100%",
    height: 110,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  sponsoredPill: {
    position: "absolute",
    top: 6,
    left: 6,
    backgroundColor: "rgba(120, 53, 15, 0.9)",
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 0.8,
    borderColor: "#FDE68A",
  },
  sponsoredPillText: {
    fontFamily: "P700",
    fontSize: 8,
    color: "#FEF3C7",
    letterSpacing: 0.5,
  },
  favBtn: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  detailsBox: {
    padding: 8,
    gap: 2,
  },
  cardTitle: {
    ...Typography.bodyS,
    fontFamily: "P700",
    fontSize: 12,
    color: Palette.neutrals.white,
  },
  cardPrice: {
    ...Typography.bodyS,
    fontFamily: "P700",
    fontSize: 12,
    color: "#FDE68A",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginTop: 2,
  },
  locationText: {
    ...Typography.caption,
    fontSize: 8,
    color: Palette.neutrals.mist,
    flex: 1,
  },
});
