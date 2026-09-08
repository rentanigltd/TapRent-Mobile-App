import { PropertyGrid } from '@/components/home/PropertyGrid';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectFavoriteProperties } from '@/features/properties/propertiesSelectors';
import { clearAllFavorites, toggleFavorite } from '@/features/properties/propertiesSlice';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import { useRouter } from 'expo-router';

const Favourites = () => {
    const router = useRouter();
    const { toast } = useToast();
    const dispatch = useDispatch();
    const favoriteProperties = useSelector(selectFavoriteProperties);

    const handleToggleFavorite = (propertyId: string) => {
        dispatch(toggleFavorite(propertyId));
        toast.info('Removed from favorites');
    };

    const handlePropertyPress = (property: Property) => {
        router.push({
            pathname: '/(app)/property/details',
            params: { id: property.id },
        });
    };

    const handleClearAll = () => {
        if (favoriteProperties.length === 0) return;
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
                {favoriteProperties.length > 0 ? (
                    <PropertyGrid
                        properties={favoriteProperties}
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