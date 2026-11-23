import { PropertyGrid } from '@/components/home/PropertyGrid';
import { EmptyState } from '@/components/ui/empty-state';
import { PropertyGridSkeleton } from '@/components/ui/property-card-skeleton';
import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
import { selectFavoriteProperties } from '@/features/properties/propertiesSelectors';
import { clearAllFavorites, toggleFavorite } from '@/features/properties/propertiesSlice';
import { useGetFavoritesQuery, useRemoveFavoriteMutation } from '@/services/propertiesApi';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import {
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

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _handleClearAll = () => {
        if (displayProperties.length === 0) return;
        dispatch(clearAllFavorites());
        toast.info('Favorites cleared');
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Top Favorites Header Bar */}
            <View style={styles.headerBar}>
                <Text style={styles.headerTitle} accessibilityRole="header">
                    Favorites
                </Text>
                <TouchableOpacity
                    style={styles.supportButton}
                    activeOpacity={0.7}
                    onPress={() => toast.info('Contact Support')}
                    accessibilityRole="button"
                    accessibilityLabel="Customer Support"
                >
                    <Ionicons name="headset" size={20} color={Palette.primary.darkGreen} />
                </TouchableOpacity>
            </View>

            {/* Favorites Content */}
            <View style={styles.contentWrapper}>
                {isFetchingFavorites ? (
                    <PropertyGridSkeleton count={4} />
                ) : displayProperties.length > 0 ? (
                    <PropertyGrid
                        properties={displayProperties}
                        onPropertyPress={handlePropertyPress}
                        onToggleFavorite={handleToggleFavorite}
                    />
                ) : (
                    <EmptyState
                        iconName="heart-dislike-outline"
                        title="No Favorites Yet"
                        subtitle="Tap the heart icon on any property to add it to your favorites list."
                    />
                )}
            </View>
        </SafeAreaView>
    );
};

export default Favourites;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Surface.card,
    },
    headerBar: {
        minHeight: 56,
        backgroundColor: Surface.card,
        borderBottomWidth: 1,
        borderBottomColor: Surface.hairline,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SpacingScale.lg,
        paddingVertical: SpacingScale.xs,
    },
    headerTitle: {
        ...Typography.h3,
        fontFamily: 'P700',
        fontSize: 18,
        color: Palette.neutrals.ink,
    },
    supportButton: {
        minWidth: TouchTarget.min,
        minHeight: TouchTarget.min,
        borderRadius: Radii.pill,
        backgroundColor: Surface.subtle,
        alignItems: 'center',
        justifyContent: 'center',
    },
    contentWrapper: {
        flex: 1,
        backgroundColor: Surface.canvas,
        paddingTop: SpacingScale.sm,
    },
});