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
    const activeCount =
        (filters.price !== 'all' ? 1 : 0) +
        (filters.type !== 'all' ? 1 : 0) +
        (filters.bedrooms !== 'all' ? 1 : 0);

    const getPriceLabel = () => {
        if (filters.price === 'under50k') return '< ₦50k';
        if (filters.price === '50k-200k') return '₦50k-200k';
        if (filters.price === 'above200k') return '> ₦200k';
        return 'Price';
    };

    const getTypeLabel = () => {
        if (filters.type !== 'all') return filters.type;
        return 'Type';
    };

    const getBedroomsLabel = () => {
        if (filters.bedrooms !== 'all') return `${filters.bedrooms} Bed`;
        return 'Beds';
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
                    activeOpacity={0.7}
                    style={[
                        styles.chip,
                        activeCount === 0 ? styles.chipActive : styles.chipInactive,
                    ]}
                    onPress={onResetFilters}
                >
                    <Ionicons
                        name="grid-outline"
                        size={14}
                        color={activeCount === 0 ? Palette.neutrals.white : Palette.primary.darkGreen}
                    />
                    <Text
                        style={[
                            styles.chipText,
                            activeCount === 0 ? styles.chipTextActive : styles.chipTextInactive,
                        ]}
                    >
                        All
                    </Text>
                </TouchableOpacity>

                {/* Price Chip */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    style={[
                        styles.chip,
                        filters.price !== 'all' ? styles.chipActive : styles.chipInactive,
                    ]}
                    onPress={() => onOpenCategoryFilter('price')}
                >
                    <Ionicons
                        name="cash-outline"
                        size={14}
                        color={filters.price !== 'all' ? Palette.neutrals.white : Palette.primary.darkGreen}
                    />
                    <Text
                        style={[
                            styles.chipText,
                            filters.price !== 'all' ? styles.chipTextActive : styles.chipTextInactive,
                        ]}
                    >
                        {getPriceLabel()}
                    </Text>
                    <Ionicons
                        name="chevron-down"
                        size={13}
                        color={filters.price !== 'all' ? Palette.neutrals.white : '#9CA3AF'}
                    />
                </TouchableOpacity>

                {/* Property Type Chip */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    style={[
                        styles.chip,
                        filters.type !== 'all' ? styles.chipActive : styles.chipInactive,
                    ]}
                    onPress={() => onOpenCategoryFilter('type')}
                >
                    <Ionicons
                        name="home-outline"
                        size={14}
                        color={filters.type !== 'all' ? Palette.neutrals.white : Palette.primary.darkGreen}
                    />
                    <Text
                        style={[
                            styles.chipText,
                            filters.type !== 'all' ? styles.chipTextActive : styles.chipTextInactive,
                        ]}
                    >
                        {getTypeLabel()}
                    </Text>
                    <Ionicons
                        name="chevron-down"
                        size={13}
                        color={filters.type !== 'all' ? Palette.neutrals.white : '#9CA3AF'}
                    />
                </TouchableOpacity>

                {/* Bedrooms Chip */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    style={[
                        styles.chip,
                        filters.bedrooms !== 'all' ? styles.chipActive : styles.chipInactive,
                    ]}
                    onPress={() => onOpenCategoryFilter('bedrooms')}
                >
                    <Ionicons
                        name="bed-outline"
                        size={14}
                        color={filters.bedrooms !== 'all' ? Palette.neutrals.white : Palette.primary.darkGreen}
                    />
                    <Text
                        style={[
                            styles.chipText,
                            filters.bedrooms !== 'all' ? styles.chipTextActive : styles.chipTextInactive,
                        ]}
                    >
                        {getBedroomsLabel()}
                    </Text>
                    <Ionicons
                        name="chevron-down"
                        size={13}
                        color={filters.bedrooms !== 'all' ? Palette.neutrals.white : '#9CA3AF'}
                    />
                </TouchableOpacity>

                {/* Main Filter Action Button */}
                <TouchableOpacity
                    activeOpacity={0.7}
                    style={[
                        styles.filterButton,
                        activeCount > 0 && styles.filterButtonActive,
                    ]}
                    onPress={() => onOpenCategoryFilter('all')}
                >
                    <Ionicons
                        name="options-outline"
                        size={16}
                        color={activeCount > 0 ? Palette.neutrals.white : Palette.primary.darkGreen}
                    />
                    <Text
                        style={[
                            styles.filterButtonText,
                            activeCount > 0 && styles.filterButtonTextActive,
                        ]}
                    >
                        Filters
                    </Text>
                    {activeCount > 0 && (
                        <View style={styles.badgeCountContainer}>
                            <Text style={styles.badgeCountText}>{activeCount}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingVertical: 10,
        backgroundColor: Palette.neutrals.white,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    scrollContent: {
        paddingHorizontal: SpacingScale.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    chip: {
        height: 38,
        borderRadius: 20,
        paddingHorizontal: 14,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    chipActive: {
        backgroundColor: Palette.primary.darkGreen,
        shadowColor: Palette.primary.darkGreen,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    chipInactive: {
        backgroundColor: '#F3F4F6',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    chipText: {
        ...Typography.bodyS,
        fontSize: 13,
    },
    chipTextActive: {
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    chipTextInactive: {
        fontFamily: 'P600',
        color: Palette.neutrals.ink,
    },
    filterButton: {
        height: 38,
        borderRadius: 20,
        paddingHorizontal: 14,
        backgroundColor: Palette.primary.paleGreen,
        borderWidth: 1,
        borderColor: Palette.primary.lightGreen,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        marginLeft: 4,
    },
    filterButtonActive: {
        backgroundColor: Palette.primary.darkGreen,
        borderColor: Palette.primary.darkGreen,
    },
    filterButtonText: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        fontSize: 13,
        color: Palette.primary.darkGreen,
    },
    filterButtonTextActive: {
        color: Palette.neutrals.white,
    },
    badgeCountContainer: {
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: Palette.primary.forestGreen,
        alignItems: 'center',
        justifyContent: 'center',
        marginLeft: 2,
    },
    badgeCountText: {
        ...Typography.caption,
        fontFamily: 'P700',
        fontSize: 10,
        color: Palette.neutrals.white,
    },
});
