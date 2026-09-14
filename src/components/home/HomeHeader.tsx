import { Palette, SpacingScale, Typography } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
    Image,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface HomeHeaderProps {
    userName?: string;
    greeting?: string;
    avatarUrl?: string;
    onSearchChange?: (text: string) => void;
    onFilterPress?: () => void;
    onNotificationPress?: () => void;
    hasUnreadNotifications?: boolean;
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({
    userName = 'Mark',
    greeting = 'Good Evening',
    avatarUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    onSearchChange,
    onFilterPress,
    onNotificationPress,
    hasUnreadNotifications = true,
}) => {
    return (
        <View style={styles.container}>
            {/* Top Row: Profile Avatar + Greeting + Notification Bell */}
            <View style={styles.topRow}>
                <View style={styles.profileSection}>
                    <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                    <View style={styles.greetingTextContainer}>
                        <Text style={styles.greetingSub}>{greeting},</Text>
                        <Text style={styles.userNameText} numberOfLines={1}>
                            {userName}
                        </Text>
                    </View>
                </View>

                {/* Notification Bell Button */}
                <TouchableOpacity
                    style={styles.notificationButton}
                    activeOpacity={0.75}
                    onPress={onNotificationPress}
                >
                    <Ionicons name="notifications-outline" size={22} color={Palette.primary.darkGreen} />
                    {hasUnreadNotifications && <View style={styles.notificationBadge} />}
                </TouchableOpacity>
            </View>

            {/* Second Row: Full Width Search Bar */}
            <View style={styles.searchRow}>
                <View style={styles.searchBar}>
                    <Ionicons name="search-outline" size={18} color={Palette.neutrals.ash} style={styles.searchLeadingIcon} />
                    <TextInput
                        placeholder="Search properties, locations..."
                        placeholderTextColor={Palette.neutrals.silver}
                        style={styles.searchInput}
                        onChangeText={onSearchChange}
                    />
                    <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={onFilterPress}
                        style={styles.filterIconButton}
                    >
                        <Ionicons name="options-outline" size={18} color={Palette.primary.darkGreen} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingHorizontal: SpacingScale.md,
        paddingTop: SpacingScale.xs,
        paddingBottom: SpacingScale.xs,
        backgroundColor: Palette.neutrals.white,
        gap: SpacingScale.xs,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    profileSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: SpacingScale.sm,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        marginRight: SpacingScale.sm,
        backgroundColor: Palette.neutrals.mist,
        borderWidth: 1.5,
        borderColor: Palette.primary.paleGreen,
    },
    greetingTextContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    greetingSub: {
        ...Typography.caption,
        fontFamily: 'P500',
        color: Palette.neutrals.ash,
        fontSize: 12,
        lineHeight: 14,
    },
    userNameText: {
        ...Typography.h3,
        fontFamily: 'P700',
        fontSize: 18,
        color: Palette.primary.darkGreen,
        lineHeight: 22,
    },
    notificationButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Palette.primary.paleGreen,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    notificationBadge: {
        position: 'absolute',
        top: 8,
        right: 9,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Palette.semantic.error,
        borderWidth: 1.5,
        borderColor: Palette.neutrals.white,
    },
    searchRow: {
        width: '100%',
        marginTop: 4,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 14,
        paddingHorizontal: 12,
        height: 42,
        width: '100%',
    },
    searchLeadingIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontFamily: 'P400',
        fontSize: 13,
        color: Palette.neutrals.ink,
        paddingVertical: 0,
    },
    filterIconButton: {
        padding: 6,
        marginLeft: 4,
    },
});
