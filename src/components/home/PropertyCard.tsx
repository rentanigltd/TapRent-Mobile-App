import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { Property } from '@/types/property';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useState } from 'react';
import {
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
    const [isFav, setIsFav] = useState(property.isFavorite ?? false);

    const handleFavPress = () => {
        setIsFav((prev) => !prev);
        if (onToggleFavorite) {
            onToggleFavorite(property.id);
        }
    };

    return (
        <TouchableOpacity
            activeOpacity={0.9}
            style={styles.cardContainer}
            onPress={() => onPress && onPress(property)}
        >
            {/* Top Image Section */}
            <View style={styles.imageContainer}>
                <Image
                    source={{ uri: property.imageUrl }}
                    style={styles.propertyImage}
                    resizeMode="cover"
                />

                {/* Top Left Badge: Time Posted */}
                <View style={styles.timeBadge}>
                    <Text style={styles.timeBadgeText}>{property.timePosted}</Text>
                </View>

                {/* Top Right: Favorite Button */}
                <TouchableOpacity
                    activeOpacity={0.75}
                    style={styles.favoriteButton}
                    onPress={handleFavPress}
                >
                    <Ionicons
                        name={isFav ? 'heart' : 'heart-outline'}
                        size={16}
                        color={isFav ? Palette.semantic.error : Palette.neutrals.ink}
                    />
                </TouchableOpacity>

                {/* Bottom Right: Image Count */}
                <View style={styles.imageCountBadge}>
                    <Ionicons name="images-outline" size={12} color={Palette.neutrals.white} />
                    <Text style={styles.imageCountText}>{property.imageCount}</Text>
                </View>
            </View>

            {/* Bottom Dark Green Details Box */}
            <View style={styles.detailsContainer}>
                <View style={styles.headerRow}>
                    <Text style={styles.title} numberOfLines={1}>
                        {property.title}
                    </Text>
                    <Text style={styles.price}>{property.price}</Text>
                </View>

                <Text style={styles.description} numberOfLines={2}>
                    {property.description}
                </Text>

                <View style={styles.footerRow}>
                    <View style={styles.locationContainer}>
                        <Ionicons name="location-outline" size={10} color={Palette.neutrals.mist} />
                        <Text style={styles.locationText} numberOfLines={1}>
                            {property.location}
                        </Text>
                    </View>

                    <View style={styles.agentContainer}>
                        <Text style={styles.agentName} numberOfLines={1}>
                            {property.agentName}
                        </Text>
                        {property.agentAvatar ? (
                            <Image
                                source={{ uri: property.agentAvatar }}
                                style={styles.agentAvatar}
                            />
                        ) : null}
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
        width: 26,
        height: 26,
        borderRadius: 13,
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
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: 4,
    },
    locationText: {
        ...Typography.caption,
        fontSize: 8,
        color: Palette.neutrals.fog,
        marginLeft: 2,
    },
    agentContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
    },
    agentName: {
        ...Typography.caption,
        fontSize: 8,
        color: Palette.neutrals.fog,
    },
    agentAvatar: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
});
