import { PropertyCard } from '@/components/home/PropertyCard';
import { Palette, SpacingScale } from '@/constants/theme';
import { Property } from '@/types/property';
import React from 'react';
import { FlatList, ListRenderItem, RefreshControl, StyleSheet } from 'react-native';

interface PropertyGridProps {
    properties: Property[];
    onPropertyPress?: (property: Property) => void;
    onToggleFavorite?: (propertyId: string) => void;
    refreshing?: boolean;
    onRefresh?: () => void;
    onEndReached?: () => void;
    onEndReachedThreshold?: number;
    ListHeaderComponent?: React.ReactElement | null;
    ListEmptyComponent?: React.ReactElement | null;
    ListFooterComponent?: React.ReactElement | null;
}

export const PropertyGrid: React.FC<PropertyGridProps> = ({
    properties,
    onPropertyPress,
    onToggleFavorite,
    refreshing = false,
    onRefresh,
    onEndReached,
    onEndReachedThreshold = 0.4,
    ListHeaderComponent,
    ListEmptyComponent,
    ListFooterComponent,
}) => {
    const renderItem: ListRenderItem<Property> = ({ item }) => (
        <PropertyCard
            property={item}
            onPress={onPropertyPress}
            onToggleFavorite={onToggleFavorite}
        />
    );

    return (
        <FlatList
            data={properties}
            renderItem={renderItem}
            keyExtractor={(item) => String(item.id)}
            numColumns={2}
            ListHeaderComponent={ListHeaderComponent}
            ListEmptyComponent={ListEmptyComponent}
            ListFooterComponent={ListFooterComponent}
            onEndReached={onEndReached}
            onEndReachedThreshold={onEndReachedThreshold}
            contentContainerStyle={[
                styles.listContent,
                properties.length === 0 && styles.emptyListContent,
            ]}
            showsVerticalScrollIndicator={false}
            refreshControl={
                onRefresh ? (
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[Palette.primary.darkGreen]}
                        tintColor={Palette.primary.darkGreen}
                    />
                ) : undefined
            }
        />
    );
};

const styles = StyleSheet.create({
    listContent: {
        paddingHorizontal: SpacingScale.xs,
        paddingBottom: 100, // Extra space for bottom navigation bar
    },
    emptyListContent: {
        flexGrow: 1,
    },
});
