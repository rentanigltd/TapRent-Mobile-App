import { PropertyCard } from '@/components/home/PropertyCard';
import { Palette, SpacingScale } from '@/constants/theme';
import { Property } from '@/types/property';
import React, { useCallback } from 'react';
import {
  FlatList,
  ListRenderItem,
  RefreshControl,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';

const TWO_COLUMN_BREAKPOINT = 600;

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
  const { width } = useWindowDimensions();
  const numColumns = width >= TWO_COLUMN_BREAKPOINT ? 2 : 1;

  const renderItem: ListRenderItem<Property> = useCallback(
    ({ item }) => (
      <PropertyCard
        property={item}
        onPress={onPropertyPress}
        onToggleFavorite={onToggleFavorite}
      />
    ),
    [onPropertyPress, onToggleFavorite]
  );

  return (
    <FlatList
      key={`property-grid-${numColumns}`}
      data={properties}
      renderItem={renderItem}
      keyExtractor={(item) => String(item.id)}
      numColumns={numColumns}
      columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={ListEmptyComponent}
      ListFooterComponent={ListFooterComponent}
      onEndReached={onEndReached}
      onEndReachedThreshold={onEndReachedThreshold}
      removeClippedSubviews
      maxToRenderPerBatch={8}
      windowSize={7}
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
            colors={[Palette.primary.forestGreen]}
            tintColor={Palette.primary.forestGreen}
          />
        ) : undefined
      }
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: SpacingScale.md,
    paddingTop: SpacingScale.md,
    paddingBottom: 32,
  },
  columnWrapper: {
    gap: SpacingScale.md,
  },
  emptyListContent: {
    flexGrow: 1,
  },
});
