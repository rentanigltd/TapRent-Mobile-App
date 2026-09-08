import { CalendarModal } from '@/components/more/CalendarModal';
import { LegalPortalModal } from '@/components/more/LegalPortalModal';
import { ProfileModal } from '@/components/more/ProfileModal';
import { ReportSituationModal } from '@/components/more/ReportSituationModal';
import { RoleSwitchModal } from '@/components/more/RoleSwitchModal';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { selectAccountType, selectUser } from '@/features/auth/authSelectors';
import { logout } from '@/features/auth/authSlice';
import { useToast } from '@omnitoast/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';

interface MenuItem {
    id: string;
    title: string;
    icon: any;
    isDanger?: boolean;
    onPress: () => void;
}

const More = () => {
    const router = useRouter();
    const dispatch = useDispatch();
    const { toast, modal } = useToast();

    const user = useSelector(selectUser);
    const accountType = useSelector(selectAccountType);

    // Modal Visibility States
    const [profileModalVisible, setProfileModalVisible] = useState(false);
    const [roleSwitchModalVisible, setRoleSwitchModalVisible] = useState(false);
    const [calendarModalVisible, setCalendarModalVisible] = useState(false);
    const [legalPortalModalVisible, setLegalPortalModalVisible] = useState(false);
    const [reportModalVisible, setReportModalVisible] = useState(false);

    const userName = user?.name || 'Mark Watchman';
    const userEmail = user?.email || 'username@gmail.com';
    const userPhone = user?.phone || '09012345678';
    const userAvatar = user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80';

    const handleLogout = () => {
        modal.info({
            title: 'Logout',
            message: 'Are you sure you want to log out of your account?',
            confirmLabel: 'Logout',
            cancelLabel: 'Cancel',
            onConfirm: () => {
                dispatch(logout());
                toast.info('Logged out successfully');
                router.replace('/(auth)');
            },
        });
    };

    // Role-Aware Menu Items Construction
    const menuItems: MenuItem[] = [
        {
            id: 'profile',
            title: 'My Profile',
            icon: 'person-outline',
            onPress: () => setProfileModalVisible(true),
        },
        {
            id: 'calendar',
            title: accountType === 'Service Provider' ? 'My Schedule' : 'My Calendar',
            icon: 'calendar-outline',
            onPress: () => {
                if (accountType === 'Tenant') {
                    router.push('/(app)/property/booking');
                } else {
                    setCalendarModalVisible(true);
                }
            },
        },
        {
            id: 'premium',
            title: 'Premium',
            icon: 'diamond-outline',
            onPress: () => toast.info('Renta Premium features active'),
        },
        {
            id: 'switch',
            title: 'Switch Type',
            icon: 'swap-horizontal-outline',
            onPress: () => setRoleSwitchModalVisible(true),
        },
    ];

    // Landlord / Agent Specific Menu Items
    if (accountType === 'Landlord/Agent') {
        menuItems.push({
            id: 'listings',
            title: 'My Listing',
            icon: 'business-outline',
            onPress: () => router.push('/(app)/property/listings'),
        });
        menuItems.push({
            id: 'portal',
            title: 'My Portal',
            icon: 'document-text-outline',
            onPress: () => setLegalPortalModalVisible(true),
        });
    }

    // Tenant Specific Menu Items
    if (accountType === 'Tenant') {
        menuItems.push({
            id: 'portal',
            title: 'My Portal',
            icon: 'document-text-outline',
            onPress: () => setLegalPortalModalVisible(true),
        });
        menuItems.push({
            id: 'hireAgent',
            title: 'Hire an Agent',
            icon: 'people-outline',
            onPress: () => toast.info('Verified Agent directory opened'),
        });
    }

    // Service Provider Specific Menu Items
    if (accountType === 'Service Provider') {
        menuItems.push({
            id: 'availableHire',
            title: 'Available to Hire',
            icon: 'briefcase-outline',
            onPress: () => toast.success('Your status is set to Available for Hire'),
        });
    }

    // Shared Bottom Actions
    menuItems.push(
        {
            id: 'report',
            title: 'Report a Situation',
            icon: 'warning-outline',
            isDanger: true,
            onPress: () => setReportModalVisible(true),
        },
        {
            id: 'settings',
            title: 'My Settings',
            icon: 'settings-outline',
            onPress: () => toast.info('Settings opened'),
        },
        {
            id: 'logout',
            title: 'Logout',
            icon: 'log-out-outline',
            isDanger: true,
            onPress: handleLogout,
        }
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            {/* Dark Green Top Header */}
            <View style={styles.headerBar}>
                <Text style={styles.headerTitle}>Menu</Text>
                <TouchableOpacity
                    style={styles.supportBtn}
                    activeOpacity={0.7}
                    onPress={() => toast.info('Contact Support')}
                >
                    <Ionicons name="headset" size={22} color={Palette.neutrals.white} />
                </TouchableOpacity>
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* User Profile Card */}
                <TouchableOpacity
                    style={styles.profileCard}
                    activeOpacity={0.85}
                    onPress={() => setProfileModalVisible(true)}
                >
                    <Image source={{ uri: userAvatar }} style={styles.avatar} />
                    <Text style={styles.userName}>{userName}</Text>
                    <Text style={styles.userSubtitle}>
                        {userEmail} | {userPhone}
                    </Text>
                    <View style={styles.roleBadge}>
                        <Ionicons name="shield-checkmark" size={12} color={Palette.primary.darkGreen} />
                        <Text style={styles.roleBadgeText}>{accountType}</Text>
                    </View>
                </TouchableOpacity>

                {/* Role-Aware Menu Options List */}
                <View style={styles.menuList}>
                    {menuItems.map((item) => (
                        <TouchableOpacity
                            key={item.id}
                            style={styles.menuItemRow}
                            activeOpacity={0.75}
                            onPress={item.onPress}
                        >
                            <View
                                style={[
                                    styles.menuIconCircle,
                                    item.isDanger && styles.menuIconCircleDanger,
                                ]}
                            >
                                <Ionicons
                                    name={item.icon}
                                    size={18}
                                    color={item.isDanger ? '#EF4444' : Palette.primary.darkGreen}
                                />
                            </View>

                            <Text
                                style={[
                                    styles.menuItemText,
                                    item.isDanger && styles.menuItemTextDanger,
                                ]}
                            >
                                {item.title}
                            </Text>

                            <Ionicons name="chevron-forward" size={18} color="#D1D5DB" />
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>

            {/* Integrated Sub-View Modals */}
            <ProfileModal
                visible={profileModalVisible}
                onClose={() => setProfileModalVisible(false)}
                userName={userName}
                userEmail={userEmail}
                userPhone={userPhone}
                userAvatar={userAvatar}
                accountType={accountType}
            />

            <RoleSwitchModal
                visible={roleSwitchModalVisible}
                currentRole={accountType}
                onClose={() => setRoleSwitchModalVisible(false)}
            />

            <CalendarModal
                visible={calendarModalVisible}
                onClose={() => setCalendarModalVisible(false)}
                title={accountType === 'Service Provider' ? 'My Schedule' : 'My Calendar'}
                isServiceProvider={accountType === 'Service Provider'}
            />

            <LegalPortalModal
                visible={legalPortalModalVisible}
                onClose={() => setLegalPortalModalVisible(false)}
            />

            <ReportSituationModal
                visible={reportModalVisible}
                onClose={() => setReportModalVisible(false)}
            />
        </SafeAreaView>
    );
};

export default More;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Palette.primary.darkGreen,
    },
    headerBar: {
        height: 56,
        backgroundColor: Palette.primary.darkGreen,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SpacingScale.lg,
    },
    headerTitle: {
        ...Typography.h3,
        fontFamily: 'P700',
        fontSize: 18,
        color: Palette.neutrals.white,
    },
    supportBtn: {
        padding: 4,
    },
    scrollContent: {
        backgroundColor: '#F7F9F7',
        paddingHorizontal: SpacingScale.md,
        paddingVertical: SpacingScale.lg,
        gap: SpacingScale.lg,
    },
    profileCard: {
        backgroundColor: Palette.neutrals.white,
        borderRadius: 20,
        paddingVertical: SpacingScale.lg,
        paddingHorizontal: SpacingScale.md,
        alignItems: 'center',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    avatar: {
        width: 68,
        height: 68,
        borderRadius: 34,
        marginBottom: 8,
        borderWidth: 2,
        borderColor: Palette.primary.darkGreen,
    },
    userName: {
        ...Typography.h3,
        fontFamily: 'P700',
        fontSize: 18,
        color: Palette.primary.darkGreen,
        marginBottom: 2,
    },
    userSubtitle: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        marginBottom: 10,
    },
    roleBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: Palette.primary.paleGreen,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Palette.primary.lightGreen,
    },
    roleBadgeText: {
        ...Typography.caption,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    menuList: {
        backgroundColor: Palette.neutrals.white,
        borderRadius: 20,
        paddingVertical: SpacingScale.xs,
        paddingHorizontal: SpacingScale.md,
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    menuItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        gap: SpacingScale.md,
    },
    menuIconCircle: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: Palette.primary.paleGreen,
        alignItems: 'center',
        justifyContent: 'center',
    },
    menuIconCircleDanger: {
        backgroundColor: '#FEE2E2',
    },
    menuItemText: {
        ...Typography.bodyM,
        fontFamily: 'P600',
        fontSize: 14,
        color: Palette.neutrals.ink,
        flex: 1,
    },
    menuItemTextDanger: {
        color: '#EF4444',
        fontFamily: 'P700',
    },
});