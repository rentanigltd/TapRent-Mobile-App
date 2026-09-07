import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { FilterState } from './FilterModal';

interface FilterChipsProps {
    filters: FilterState;
    onOpenCategoryFilter: (category: 'price' | 'type' | 'bedrooms' | 'all') => void;
    onResetFilters: () => void;
}

export const FilterChips: React.FC<FilterChipsProps> = ({
    filters,
    onOpenCategoryFilter,
    onResetFilters,
}) => {
    const hasActiveFilters =
        filters.price !== 'all' || filters.type !== 'all' || filters.bedrooms !== 'all';

    const getPriceLabel = () => {
        if (filters.price === 'under50k') return 'Under ₦50k';
        if (filters.price === '50k-200k') return '₦50k - ₦200k';
        if (filters.price === 'above200k') return 'Above ₦200k';
        return 'Price';
    };

    const getTypeLabel = () => {
        if (filters.type !== 'all') return filters.type;
        return 'Type';
    };

    const getBedroomsLabel = () => {
        if (filters.bedrooms !== 'all') return `${filters.bedrooms} Bed`;
        return 'Bedrooms';
    };

    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {/* Reset / All Chip */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                        styles.chip,
                        !hasActiveFilters ? styles.chipSelected : styles.chipUnselected,
                    ]}
                    onPress={onResetFilters}
                >
                    <Text
                        style={[
                            styles.chipText,
                            !hasActiveFilters ? styles.chipTextSelected : styles.chipTextUnselected,
                        ]}
                    >
                        All
                    </Text>
                </TouchableOpacity>

                {/* Price Chip */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                        styles.chip,
                        filters.price !== 'all' ? styles.chipSelected : styles.chipUnselected,
                    ]}
                    onPress={() => onOpenCategoryFilter('price')}
                >
                    <Text
                        style={[
                            styles.chipText,
                            filters.price !== 'all' ? styles.chipTextSelected : styles.chipTextUnselected,
                        ]}
                    >
                        {getPriceLabel()}
                    </Text>
                    <Ionicons
                        name="chevron-down"
                        size={14}
                        color={filters.price !== 'all' ? Palette.neutrals.white : Palette.primary.darkGreen}
                    />
                </TouchableOpacity>

                {/* Type Chip */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                        styles.chip,
                        filters.type !== 'all' ? styles.chipSelected : styles.chipUnselected,
                    ]}
                    onPress={() => onOpenCategoryFilter('type')}
                >
                    <Text
                        style={[
                            styles.chipText,
                            filters.type !== 'all' ? styles.chipTextSelected : styles.chipTextUnselected,
                        ]}
                    >
                        {getTypeLabel()}
                    </Text>
                    <Ionicons
                        name="chevron-down"
                        size={14}
                        color={filters.type !== 'all' ? Palette.neutrals.white : Palette.primary.darkGreen}
                    />
                </TouchableOpacity>

                {/* Bedrooms Chip */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    style={[
                        styles.chip,
                        filters.bedrooms !== 'all' ? styles.chipSelected : styles.chipUnselected,
                    ]}
                    onPress={() => onOpenCategoryFilter('bedrooms')}
                >
                    <Text
                        style={[
                            styles.chipText,
                            filters.bedrooms !== 'all' ? styles.chipTextSelected : styles.chipTextUnselected,
                        ]}
                    >
                        {getBedroomsLabel()}
                    </Text>
                    <Ionicons
                        name="chevron-down"
                        size={14}
                        color={filters.bedrooms !== 'all' ? Palette.neutrals.white : Palette.primary.darkGreen}
                    />
                </TouchableOpacity>

                {/* All Filters Button */}
                <TouchableOpacity
                    activeOpacity={0.8}
                    style={styles.moreFilterChip}
                    onPress={() => onOpenCategoryFilter('all')}
                >
                    <Ionicons name="options-outline" size={16} color={Palette.primary.darkGreen} />
                    <Text style={styles.moreFilterText}>Filters</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingVertical: SpacingScale.xs,
        backgroundColor: Palette.neutrals.white,
    },
    scrollContent: {
        paddingHorizontal: SpacingScale.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: SpacingScale.sm,
    },
    chip: {
        height: 36,
        borderRadius: 18,
        paddingHorizontal: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },
    chipSelected: {
        backgroundColor: Palette.primary.darkGreen,
    },
    chipUnselected: {
        backgroundColor: Palette.neutrals.white,
        borderWidth: 1,
        borderColor: '#D1D5DB',
    },
    chipText: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        fontSize: 13,
    },
    chipTextSelected: {
        color: Palette.neutrals.white,
    },
    chipTextUnselected: {
        color: Palette.primary.darkGreen,
    },
    moreFilterChip: {
        height: 36,
        borderRadius: 18,
        paddingHorizontal: 14,
        backgroundColor: Palette.primary.paleGreen,
        borderWidth: 1,
        borderColor: Palette.primary.lightGreen,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    moreFilterText: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        fontSize: 13,
        color: Palette.primary.darkGreen,
    },
});
