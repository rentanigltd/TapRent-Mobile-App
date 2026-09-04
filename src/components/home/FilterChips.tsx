import { Palette, SpacingScale, Typography } from '@/constants/theme';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export type FilterType = 'Price' | 'Type' | 'Location';

interface FilterChipsProps {
    activeFilter?: FilterType;
    onSelectFilter?: (filter: FilterType) => void;
}

export const FilterChips: React.FC<FilterChipsProps> = ({
    activeFilter: initialFilter = 'Price',
    onSelectFilter,
}) => {
    const [selected, setSelected] = useState<FilterType>(initialFilter);

    const filters: FilterType[] = ['Price', 'Type', 'Location'];

    const handleSelect = (filter: FilterType) => {
        setSelected(filter);
        if (onSelectFilter) {
            onSelectFilter(filter);
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                {filters.map((filter) => {
                    const isSelected = selected === filter;
                    return (
                        <TouchableOpacity
                            key={filter}
                            activeOpacity={0.8}
                            style={[
                                styles.chip,
                                isSelected ? styles.chipSelected : styles.chipUnselected,
                            ]}
                            onPress={() => handleSelect(filter)}
                        >
                            <Text
                                style={[
                                    styles.chipText,
                                    isSelected ? styles.chipTextSelected : styles.chipTextUnselected,
                                ]}
                            >
                                {filter}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingVertical: SpacingScale.xs,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        paddingHorizontal: SpacingScale.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
    },
    chip: {
        height: 32,
        borderRadius: 10,
        paddingHorizontal: SpacingScale.lg,
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 80,
    },
    chipSelected: {
        backgroundColor: Palette.primary.darkGreen,
    },
    chipUnselected: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#D1D5DB',
    },
    chipText: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        fontSize: 13,
    },
    chipTextSelected: {
        color: '#FFFFFF',
    },
    chipTextUnselected: {
        color: Palette.primary.darkGreen,
    },
});
