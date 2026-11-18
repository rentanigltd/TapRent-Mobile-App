import { Palette, Typography } from '@/constants/theme';
import { Property } from '@/types/property';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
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

export const PropertyCard: React.FC<PropertyCardProps> = ({
    property,
    onPress,
    onToggleFavorite,
}) => {
    const isFav = Boolean(property.isFavorite);
    const [scaleAnim] = useState(() => new Animated.Value(1));

    const handleFavPress = (e?: any) => {
        if (e && e.stopPropagation) {
            e.stopPropagation();
        }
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
            onToggleFavorite(property.id);
        }
    };

    // Safe formatting helpers for raw API data resilience
    const titleDisplay = typeof property.title === 'string' ? property.title : 'Property Listing';
    const priceDisplay =
      typeof property.price === 'string'
        ? property.price
        : typeof property.price === 'number'
        ? `₦${(property.price as number).toLocaleString()}`
        : '₦0';
    const descriptionDisplay =
      typeof property.description === 'string' ? property.description : '';

    const locationDisplay =
      typeof property.location === 'string'
        ? property.location
        : typeof (property as any)?.address === 'object' && (property as any)?.address
        ? [(property as any).address.area, (property as any).address.city, (property as any).address.state]
            .filter(Boolean)
            .join(', ') || 'Nigeria'
        : 'Nigeria';

    const agentNameDisplay =
      typeof property.agentName === 'string' ? property.agentName : 'Verified Agent';

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            style={styles.cardContainer}
            onPress={() => onPress && onPress(property)}
        >
            {/* Top Image Section */}
            <View style={styles.imageContainer}>
                <Image
                    source={{ uri: typeof property.imageUrl === 'string' ? property.imageUrl : 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=600&auto=format&fit=crop&q=80' }}
                    style={styles.propertyImage}
                    resizeMode="cover"
                />

                {/* Top Left Badge: Sponsored / Time Posted */}
                {property.is_sponsored || property.is_boosted ? (
                    <View style={styles.sponsoredBadge}>
                        <Text style={styles.sponsoredBadgeText}>SPONSORED</Text>
                    </View>
                ) : (
                    <View style={styles.timeBadge}>
                        <Text style={styles.timeBadgeText}>{typeof property.timePosted === 'string' ? property.timePosted : 'Recently'}</Text>
                    </View>
                )}

                {/* Top Right: Favorite Button */}
                <TouchableOpacity
                    activeOpacity={0.75}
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
                            size={16}
                            color={isFav ? Palette.semantic.error : Palette.neutrals.ink}
                        />
                    </Animated.View>
                </TouchableOpacity>

                {/* Bottom Right: Image Count */}
                <View style={styles.imageCountBadge}>
                    <Ionicons name="images-outline" size={12} color={Palette.neutrals.white} />
                    <Text style={styles.imageCountText}>{typeof property.imageCount === 'number' ? property.imageCount : 1}</Text>
                </View>
            </View>

            {/* Bottom Dark Green Details Box */}
            <View style={styles.detailsContainer}>
                <View style={styles.headerRow}>
                    <Text style={styles.title} numberOfLines={1}>
                        {titleDisplay}
                    </Text>
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={styles.price}>{priceDisplay}</Text>
                        {property.listing_type === 'short_let' || property.category === 'Short Let' ? (
                            <Text style={{ fontSize: 9, fontFamily: 'P500', color: Palette.neutrals.mist }}>/night</Text>
                        ) : null}
                    </View>
                </View>

                <Text style={styles.description} numberOfLines={2}>
                    {descriptionDisplay}
                </Text>

                <View style={styles.footerRow}>
                    <View style={styles.locationContainer}>
                        <Ionicons name="location-outline" size={11} color={Palette.neutrals.mist} />
                        <Text style={styles.locationText} numberOfLines={1}>
                            {locationDisplay}
                        </Text>
                    </View>

                    <View style={styles.agentContainer}>
                        <Ionicons name="person-outline" size={10} color={Palette.neutrals.fog} />
                        <Text style={styles.agentName} numberOfLines={1}>
                            {agentNameDisplay}
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    cardContainer: {
        flex: 1,
        margin: 6,
        borderRadius: 14,
        overflow: 'hidden',
        backgroundColor: Palette.primary.darkGreen,
    },
    imageContainer: {
        width: '100%',
        height: 140,
        position: 'relative',
    },
    propertyImage: {
        width: '100%',
        height: '100%',
    },
    timeBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: Palette.primary.deepForest,
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
    },
    timeBadgeText: {
        ...Typography.caption,
        fontFamily: 'P500',
        fontSize: 10,
        color: Palette.neutrals.white,
    },
    favoriteButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255, 255, 255, 0.75)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    imageCountBadge: {
        position: 'absolute',
        bottom: 6,
        right: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    imageCountText: {
        ...Typography.caption,
        fontFamily: 'P600',
        fontSize: 11,
        color: Palette.neutrals.white,
    },
    detailsContainer: {
        padding: 8,
        backgroundColor: Palette.primary.darkGreen,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
    },
    title: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
        flex: 1,
        marginRight: 4,
    },
    price: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    description: {
        ...Typography.caption,
        fontFamily: 'P400',
        fontSize: 9,
        lineHeight: 12,
        color: Palette.neutrals.mist,
        marginBottom: 6,
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 6,
        marginTop: 2,
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        minWidth: 0,
        gap: 2,
    },
    locationText: {
        ...Typography.caption,
        fontSize: 9,
        fontFamily: 'P400',
        color: Palette.neutrals.fog,
        flex: 1,
    },
    agentContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        maxWidth: '45%',
        minWidth: 0,
        gap: 2,
        justifyContent: 'flex-end',
    },
    agentName: {
        ...Typography.caption,
        fontSize: 9,
        fontFamily: 'P400',
        color: Palette.neutrals.fog,
        flexShrink: 1,
    },
    sponsoredBadge: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: '#78350F',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FDE68A',
    },
    sponsoredBadgeText: {
        ...Typography.caption,
        fontFamily: 'P700',
        fontSize: 9,
        color: '#FEF3C7',
        letterSpacing: 0.5,
    },
});
