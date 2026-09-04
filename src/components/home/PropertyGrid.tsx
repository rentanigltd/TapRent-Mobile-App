import { PropertyCard } from '@/components/home/PropertyCard';
import { SpacingScale } from '@/constants/theme';
import { Property } from '@/types/property';
import React from 'react';
import { FlatList, ListRenderItem, StyleSheet, View } from 'react-native';

interface PropertyGridProps {
    properties: Property[];
    onPropertyPress?: (property: Property) => void;
    onToggleFavorite?: (propertyId: string) => void;
}

export const PropertyGrid: React.FC<PropertyGridProps> = ({
    properties,
    onPropertyPress,
    onToggleFavorite,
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
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
        />
    );
};

const styles = StyleSheet.create({
    listContent: {
        paddingHorizontal: SpacingScale.xs,
        paddingBottom: 100, // Extra space for bottom navigation bar
    },
});
