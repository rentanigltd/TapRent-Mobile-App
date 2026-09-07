import { FilterChips, FilterType } from '@/components/home/FilterChips';
import { HomeHeader } from '@/components/home/HomeHeader';
import { PropertyGrid } from '@/components/home/PropertyGrid';
import { Palette } from '@/constants/theme';
import { selectAllProperties } from '@/features/properties/propertiesSelectors';
import { toggleFavorite } from '@/features/properties/propertiesSlice';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

import { useRouter } from 'expo-router';

const Home = () => {
    const router = useRouter();
    const { toast } = useToast();
    const dispatch = useDispatch();
    const allProperties = useSelector(selectAllProperties);

    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<FilterType>('Price');

    const displayedProperties = searchQuery.trim()
        ? allProperties.filter(
            (p) =>
                p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                p.location.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : allProperties;

    const handleSearchChange = (query: string) => {
        setSearchQuery(query);
    };

    const handleFilterPress = () => {
        toast.info('Filter options opened');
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

    const handleToggleFavorite = (propertyId: string) => {
        const item = allProperties.find((p) => p.id === propertyId);
        dispatch(toggleFavorite(propertyId));
        if (item) {
            if (!item.isFavorite) {
                toast.success(`Added ${item.title} to favorites`);
            } else {
                toast.info(`Removed ${item.title} from favorites`);
            }
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header Component with Notification Bell */}
            <HomeHeader
                userName="Mark"
                greeting=""
                onSearchChange={handleSearchChange}
                onFilterPress={handleFilterPress}
                onNotificationPress={handleNotificationPress}
                hasUnreadNotifications={true}
            />

            {/* Filter Category Chips */}
            <FilterChips
                activeFilter={activeFilter}
                onSelectFilter={(filter) => {
                    setActiveFilter(filter);
                    toast.info(`Filtered by ${filter}`);
                }}
            />

            {/* Property Grid List */}
            <View style={styles.gridWrapper}>
                <PropertyGrid
                    properties={displayedProperties}
                    onPropertyPress={handlePropertyPress}
                    onToggleFavorite={handleToggleFavorite}
                />
            </View>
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
});