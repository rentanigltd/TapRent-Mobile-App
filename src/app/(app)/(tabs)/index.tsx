import { FilterChips, FilterType } from '@/components/home/FilterChips';
import { HomeHeader } from '@/components/home/HomeHeader';
import { PropertyGrid } from '@/components/home/PropertyGrid';
import { Palette } from '@/constants/theme';
import { MOCK_PROPERTIES } from '@/mock/properties';
import { Property } from '@/types/property';
import { useToast } from '@omnitoast/native';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const Home = () => {
    const { toast } = useToast();
    const [properties, setProperties] = useState<Property[]>(MOCK_PROPERTIES);
    const [activeFilter, setActiveFilter] = useState<FilterType>('Price');

    const handleSearchChange = (query: string) => {
        if (!query.trim()) {
            setProperties(MOCK_PROPERTIES);
            return;
        }
        const filtered = MOCK_PROPERTIES.filter(
            (p) =>
                p.title.toLowerCase().includes(query.toLowerCase()) ||
                p.location.toLowerCase().includes(query.toLowerCase())
        );
        setProperties(filtered);
    };

    const handleFilterPress = () => {
        toast.info('Filter options opened');
    };

    const handleNotificationPress = () => {
        toast.info('Notifications page coming soon!');
    };

    const handlePropertyPress = (property: Property) => {
        toast.info(`Opened ${property.title}`);
    };

    const handleToggleFavorite = (propertyId: string) => {
        setProperties((prev) =>
            prev.map((p) =>
                p.id === propertyId ? { ...p, isFavorite: !p.isFavorite } : p
            )
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Header Component with Notification Bell */}
            <HomeHeader
                userName="Mark"
                greeting="Good Evening"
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
                    properties={properties}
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