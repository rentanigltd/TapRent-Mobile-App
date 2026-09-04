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
            {/* Top Bar: Profile Avatar + Greeting + Notification Bell */}
            <View style={styles.topRow}>
                <View style={styles.profileSection}>
                    <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                    <Text style={styles.greetingText}>
                        {userName}, <Text style={styles.greetingSub}>{greeting}</Text>
                    </Text>
                </View>

                {/* Search Bar & Notification Bell */}
                <View style={styles.actionsRow}>
                    <View style={styles.searchBar}>
                        <TextInput
                            placeholder="Search"
                            placeholderTextColor={Palette.neutrals.silver}
                            style={styles.searchInput}
                            onChangeText={onSearchChange}
                        />
                        <TouchableOpacity
                            activeOpacity={0.7}
                            onPress={onFilterPress}
                            style={styles.searchIconButton}
                        >
                            <Ionicons name="options-outline" size={16} color={Palette.neutrals.ash} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            activeOpacity={0.7}
                            style={styles.searchIconButton}
                        >
                            <Ionicons name="search-outline" size={16} color={Palette.neutrals.ink} />
                        </TouchableOpacity>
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
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingHorizontal: SpacingScale.md,
        paddingTop: SpacingScale.sm,
        paddingBottom: SpacingScale.xs,
        backgroundColor: Palette.neutrals.white,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: SpacingScale.xs,
    },
    profileSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        marginRight: SpacingScale.sm,
        backgroundColor: Palette.neutrals.mist,
    },
    greetingText: {
        ...Typography.h3,
        fontFamily: 'P700',
        fontSize: 16,
        color: Palette.primary.darkGreen,
    },
    greetingSub: {
        fontFamily: 'P600',
        color: Palette.primary.darkGreen,
    },
    actionsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SpacingScale.xs,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Palette.neutrals.white,
        borderWidth: 1,
        borderColor: Palette.neutrals.mist,
        borderRadius: 20,
        paddingHorizontal: SpacingScale.sm,
        height: 34,
        width: 140,
    },
    searchInput: {
        flex: 1,
        fontFamily: 'P400',
        fontSize: 12,
        color: Palette.neutrals.ink,
        paddingVertical: 0,
    },
    searchIconButton: {
        paddingHorizontal: 2,
    },
    notificationButton: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Palette.primary.paleGreen,
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
    },
    notificationBadge: {
        position: 'absolute',
        top: 7,
        right: 8,
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: Palette.semantic.error,
        borderWidth: 1.5,
        borderColor: Palette.neutrals.white,
    },
});
