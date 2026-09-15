import { FilterChips } from '@/components/home/FilterChips';
import { FilterModal, FilterState } from '@/components/home/FilterModal';
import { HomeHeader } from '@/components/home/HomeHeader';
import { PropertyGrid } from '@/components/home/PropertyGrid';
import { PropertyGridSkeleton } from '@/components/ui/property-card-skeleton';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectUser } from '@/features/auth/authSelectors';
import { selectAllProperties } from '@/features/properties/propertiesSelectors';
import { setProperties, toggleFavorite } from '@/features/properties/propertiesSlice';
import { useAddFavoriteMutation, useGetPropertiesQuery, useRemoveFavoriteMutation } from '@/services/propertiesApi';
import { useGetUserProfileQuery } from '@/services/userApi';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

const parseNumericPrice = (priceStr: string): number => {
    const numeric = priceStr.replace(/[^0-9]/g, '');
    return parseInt(numeric, 10) || 0;
};

const DEFAULT_FILTERS: FilterState = {
    price: 'all',
    type: 'all',
    bedrooms: 'all',
};

const Home = () => {
    const router = useRouter();
    const { toast } = useToast();
    const dispatch = useDispatch();

    const { data: liveProperties, isLoading: isFetchingProperties } = useGetPropertiesQuery();

    console.log("Property Listing", liveProperties)

    useEffect(() => {
        if (liveProperties && liveProperties.length > 0) {
            dispatch(setProperties(liveProperties));
        }
    }, [liveProperties, dispatch]);

    const allProperties = useSelector(selectAllProperties);

    console.log("All Properties", allProperties)

    const [addFavorite] = useAddFavoriteMutation();
    const [removeFavorite] = useRemoveFavoriteMutation();

    const user = useSelector(selectUser);
    const { data: userProfileRes } = useGetUserProfileQuery();
    const profileData = userProfileRes?.data;

    const rawName = profileData?.full_name || user?.name || '';
    const userName = rawName.trim().split(' ')[0] || 'User';
    const userAvatar = profileData?.kyc?.avatar_url || user?.avatar;

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 17) return 'Good Afternoon';
        return 'Good Evening';
    };

    const [searchQuery, setSearchQuery] = useState('');
    const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
    const [filterModalVisible, setFilterModalVisible] = useState(false);

    // Dynamic Filter Engine
    const filteredProperties = allProperties.filter((property) => {
        // Search query filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            const matchTitle = property.title.toLowerCase().includes(query);
            const matchLocation = property.location.toLowerCase().includes(query);
            const matchDescription = property.description.toLowerCase().includes(query);
            if (!matchTitle && !matchLocation && !matchDescription) return false;
        }

        // Price range filter
        if (filters.price !== 'all') {
            const price = parseNumericPrice(property.price);
            if (filters.price === 'under50k' && price >= 50000) return false;
            if (filters.price === '50k-200k' && (price < 50000 || price > 200000)) return false;
            if (filters.price === 'above200k' && price <= 200000) return false;
        }

        // Property type filter
        if (filters.type !== 'all') {
            const targetType = filters.type.toLowerCase();
            const titleLower = property.title.toLowerCase();
            const descLower = property.description.toLowerCase();
            if (!titleLower.includes(targetType) && !descLower.includes(targetType)) {
                return false;
            }
        }

        // Bedrooms filter
        if (filters.bedrooms !== 'all') {
            const beds = property.bedrooms ?? 1;
            if (filters.bedrooms === '1' && beds !== 1) return false;
            if (filters.bedrooms === '2' && beds !== 2) return false;
            if (filters.bedrooms === '3+' && beds < 3) return false;
        }

        return true;
    });

    const handleSearchChange = (query: string) => {
        setSearchQuery(query);
    };

    const handleFilterPress = () => {
        setFilterModalVisible(true);
    };

    const handleOpenCategoryFilter = (category: 'price' | 'type' | 'bedrooms' | 'all') => {
        setFilterModalVisible(true);
    };

    const handleResetFilters = () => {
        setFilters(DEFAULT_FILTERS);
        toast.info('All filters reset');
    };

    const handleApplyFilters = (newFilters: FilterState) => {
        setFilters(newFilters);
        toast.success('Filters applied');
    };

    const handleNotificationPress = () => {
        router.push('/(app)/notifications');
    };

    const handlePropertyPress = (property: Property) => {
        router.push({
            pathname: '/(app)/property/details',
            params: { id: property.id },
        });
    };

    const handleToggleFavorite = async (propertyId: string) => {
        const item = allProperties.find((p) => p.id === propertyId);
        if (!item) return;

        const wasFavorite = item.isFavorite;
        dispatch(toggleFavorite(propertyId));

        try {
            if (!wasFavorite) {
                toast.success(`Added ${item.title} to favorites`);
                await addFavorite(propertyId).unwrap();
            } else {
                toast.info(`Removed ${item.title} from favorites`);
                await removeFavorite(propertyId).unwrap();
            }
        } catch {
            // Revert state on failure
            dispatch(toggleFavorite(propertyId));
            toast.error('Failed to update favorite status');
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header Component with Notification Bell */}
            <HomeHeader
                userName={userName}
                greeting={getGreeting()}
                avatarUrl={userAvatar}
                onSearchChange={handleSearchChange}
                onFilterPress={handleFilterPress}
                onNotificationPress={handleNotificationPress}
                hasUnreadNotifications={true}
            />

            {/* Dynamic Filter Chips Bar */}
            <FilterChips
                filters={filters}
                onOpenCategoryFilter={handleOpenCategoryFilter}
                onResetFilters={handleResetFilters}
            />

            {/* Property Grid List / Loading Skeleton / Empty State */}
            <View style={styles.gridWrapper}>
                {isFetchingProperties ? (
                    <PropertyGridSkeleton count={6} />
                ) : filteredProperties.length > 0 ? (
                    <PropertyGrid
                        properties={filteredProperties}
                        onPropertyPress={handlePropertyPress}
                        onToggleFavorite={handleToggleFavorite}
                    />
                ) : (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="search-outline" size={48} color={Palette.primary.darkGreen} />
                        <Text style={styles.emptyTitle}>No matching properties</Text>
                        <Text style={styles.emptySubtitle}>
                            Try tweaking your filter selections or search terms.
                        </Text>
                        <TouchableOpacity
                            style={styles.resetButton}
                            onPress={handleResetFilters}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.resetButtonText}>Reset All Filters</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>

            {/* Interactive Bottom Sheet Filter Modal */}
            <FilterModal
                visible={filterModalVisible}
                onClose={() => setFilterModalVisible(false)}
                filters={filters}
                onApplyFilters={handleApplyFilters}
                onResetFilters={handleResetFilters}
                matchingCount={filteredProperties.length}
            />
        </SafeAreaView>
    );
};

export default Home;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Palette.neutrals.white,
    },
    gridWrapper: {
        flex: 1,
        backgroundColor: Palette.neutrals.white,
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: SpacingScale.xl,
    },
    emptyTitle: {
        ...Typography.h3,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        marginTop: SpacingScale.md,
        marginBottom: SpacingScale.xs,
    },
    emptySubtitle: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        textAlign: 'center',
        marginBottom: SpacingScale.lg,
    },
    resetButton: {
        backgroundColor: Palette.primary.darkGreen,
        paddingHorizontal: SpacingScale.lg,
        paddingVertical: SpacingScale.sm,
        borderRadius: 12,
    },
    resetButtonText: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
});