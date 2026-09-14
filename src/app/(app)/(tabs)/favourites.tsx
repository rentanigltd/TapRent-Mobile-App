import { PropertyGrid } from '@/components/home/PropertyGrid';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectFavoriteProperties } from '@/features/properties/propertiesSelectors';
import { clearAllFavorites, toggleFavorite } from '@/features/properties/propertiesSlice';
import { useGetFavoritesQuery, useRemoveFavoriteMutation } from '@/services/propertiesApi';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

const Favourites = () => {
    const router = useRouter();
    const { toast } = useToast();
    const dispatch = useDispatch();
    const reduxFavoriteProperties = useSelector(selectFavoriteProperties);

    const { data: favoritesRes, isLoading: isFetchingFavorites } = useGetFavoritesQuery();
    const [removeFavorite] = useRemoveFavoriteMutation();

    const apiFavorites = favoritesRes?.data?.properties || [];
    const displayProperties = apiFavorites.length > 0
        ? apiFavorites.map((p) => ({ ...p, isFavorite: true }))
        : reduxFavoriteProperties;

    const handleToggleFavorite = async (propertyId: string) => {
        dispatch(toggleFavorite(propertyId));
        try {
            await removeFavorite(propertyId).unwrap();
            toast.info('Property removed from favorites');
        } catch {
            toast.info('Removed from favorites');
        }
    };

    const handlePropertyPress = (property: Property) => {
        router.push({
            pathname: '/(app)/property/details',
            params: { id: property.id },
        });
    };

    const handleClearAll = () => {
        if (displayProperties.length === 0) return;
        dispatch(clearAllFavorites());
        toast.info('Favorites cleared');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Top Favorites Header Bar */}
            <View style={styles.headerBar}>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Favorites</Text>
                </View>
                <TouchableOpacity
                    style={styles.supportButton}
                    activeOpacity={0.7}
                    onPress={() => toast.info('Contact Support')}
                >
                    <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
                </TouchableOpacity>
            </View>

            {/* Favorites Content */}
            <View style={styles.contentWrapper}>
                {isFetchingFavorites ? (
                    <View style={styles.emptyContainer}>
                        <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
                    </View>
                ) : displayProperties.length > 0 ? (
                    <PropertyGrid
                        properties={displayProperties}
                        onPropertyPress={handlePropertyPress}
                        onToggleFavorite={handleToggleFavorite}
                    />
                ) : (
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconCircle}>
                            <Ionicons name="heart-dislike-outline" size={48} color={Palette.primary.darkGreen} />
                        </View>
                        <Text style={styles.emptyTitle}>No Favorites Yet</Text>
                        <Text style={styles.emptySubtitle}>
                            Tap the heart icon on any property to add it to your favorites list.
                        </Text>
                    </View>
                )}
            </View>
        </SafeAreaView>
    );
};

export default Favourites;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Palette.primary.darkGreen,
    },
    headerBar: {
        height: 54,
        backgroundColor: Palette.primary.darkGreen,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SpacingScale.lg,
    },
    headerCenter: {
        flex: 1,
        alignItems: 'center',
        marginLeft: 24, // Center align text balancing the clear button
    },
    headerTitle: {
        ...Typography.h3,
        fontFamily: 'P700',
        fontSize: 18,
        color: Palette.neutrals.white,
    },
    supportButton: {
        padding: SpacingScale.xs,
    },
    contentWrapper: {
        flex: 1,
        backgroundColor: Palette.neutrals.white,
        paddingTop: SpacingScale.sm,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: SpacingScale.xl,
    },
    emptyIconCircle: {
        width: 84,
        height: 84,
        borderRadius: 42,
        backgroundColor: Palette.primary.paleGreen,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SpacingScale.md,
    },
    emptyTitle: {
        ...Typography.h3,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        marginBottom: SpacingScale.xs,
    },
    emptySubtitle: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        textAlign: 'center',
        lineHeight: 18,
    },
});