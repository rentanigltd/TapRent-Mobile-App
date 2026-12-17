import { FilterChips } from '@/components/home/FilterChips';
import { FilterModal } from '@/components/home/FilterModal';
import { HomeHeader } from '@/components/home/HomeHeader';
import { MatchAlertModal } from '@/components/home/MatchAlertModal';
import { PropertyGrid } from '@/components/home/PropertyGrid';
import { ServiceProviderJobFeed } from '@/components/home/ServiceProviderJobFeed';
import { SponsoredSection } from '@/components/home/SponsoredSection';
import { EmptyState } from '@/components/ui/empty-state';
import { PropertyGridSkeleton } from '@/components/ui/property-card-skeleton';
import { Palette, SpacingScale, Surface, Typography } from '@/constants/theme';
import { useHome } from '@/hooks/useHome';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const Home = () => {
    const router = useRouter();
    const {
        userName,
        userAvatar,
        isServiceProvider,
        isUnsupportedRole,
        isLandlordOrAgent,
        handleCreateListingPress,
        greeting,
        isFetchingProperties,
        isLoadingMore,
        hasMoreProperties,
        isPaginationError,
        isInitialLoadError,
        handleLoadMore,
        handleRetryLoadMore,
        isRefreshing,
        handleRefresh,
        filteredProperties,
        computeMatchingCount,
        filters,
        filterModalVisible,
        setFilterModalVisible,
        matchAlertModalVisible,
        setMatchAlertModalVisible,
        searchQuery,
        isSearching,
        handleSearchChange,
        handleClearSearch,
        handleFilterPress,
        handleOpenTypeFilter,
        handleOpenCategoryFilter,
        handleSelectCategory,
        handleOpenMatchAlert,
        handleResetFilters,
        handleApplyFilters,
        handleNotificationPress,
        hasUnreadNotifications,
        handlePropertyPress,
        handleToggleFavorite,
        sponsoredProperties,
        selectedAgentFilter,
        handleClearAgentFilter,
    } = useHome();

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar style="light" />
            {/* Header Component with Notification Bell and Quick Listing Add */}
            <HomeHeader
                userName={userName}
                greeting={greeting}
                avatarUrl={userAvatar}
                isServiceProvider={isServiceProvider}
                isLandlordOrAgent={isLandlordOrAgent}
                onCreateListingPress={handleCreateListingPress}
                searchValue={searchQuery}
                onSearchChange={handleSearchChange}
                onClearSearch={handleClearSearch}
                isSearching={isSearching}
                onFilterPress={handleFilterPress}
                onNotificationPress={handleNotificationPress}
                hasUnreadNotifications={hasUnreadNotifications}
            />

            {/* Active Agent Filter Banner */}
            {selectedAgentFilter && !isUnsupportedRole && (
                <View style={styles.agentFilterBanner}>
                    <View style={styles.agentFilterContent}>
                        <Ionicons name="person-circle-outline" size={20} color={Palette.primary.forestGreen} />
                        <Text style={styles.agentFilterText} numberOfLines={1}>
                            Listings by <Text style={styles.agentFilterName}>{selectedAgentFilter.name}</Text>
                        </Text>
                    </View>
                    <TouchableOpacity
                        onPress={handleClearAgentFilter}
                        style={styles.agentFilterClearButton}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        accessibilityLabel="Clear agent filter"
                        accessibilityRole="button"
                    >
                        <Ionicons name="close-circle" size={18} color={Palette.neutrals.ash} />
                        <Text style={styles.agentFilterClearText}>Clear</Text>
                    </TouchableOpacity>
                </View>
            )}

            {isUnsupportedRole ? (
                <View style={styles.unsupportedRoleContainer}>
                    <View style={styles.unsupportedRoleCard}>
                        <View style={styles.unsupportedRoleIconWrap}>
                            <Ionicons
                                name="shield-checkmark"
                                size={32}
                                color={Palette.primary.forestGreen}
                            />
                        </View>

                        <View style={styles.unsupportedRolePill}>
                            <Text style={styles.unsupportedRolePillText}>WEB PORTAL ROLE</Text>
                        </View>

                        <Text style={styles.unsupportedRoleTitle}>Admin Workspace on Web</Text>
                        <Text style={styles.unsupportedRoleBody}>
                            Your current staff role is managed through the TapRent Web Admin Portal. Open it in your browser, or switch to a mobile role to use the app.
                        </Text>

                        <View style={styles.supportedRolesRow}>
                            {['Tenant', 'Landlord', 'Agent', 'Service Pro'].map((roleLabel) => (
                                <View key={roleLabel} style={styles.supportedRoleChip}>
                                    <Text style={styles.supportedRoleChipText}>{roleLabel}</Text>
                                </View>
                            ))}
                        </View>

                        <View style={styles.unsupportedRoleActions}>
                            <TouchableOpacity
                                style={styles.switchRoleButton}
                                onPress={() => router.push('/(app)/profile/switch-type' as any)}
                                activeOpacity={0.85}
                                accessibilityRole="button"
                                accessibilityLabel="Switch Account Role"
                            >
                                <Ionicons name="swap-horizontal" size={18} color="#FFFFFF" />
                                <Text style={styles.switchRoleButtonText}>Switch Account Role</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.openPortalButton}
                                onPress={() => void Linking.openURL('https://admin.usetaprent.com')}
                                activeOpacity={0.85}
                                accessibilityRole="button"
                                accessibilityLabel="Open Web Admin Portal"
                            >
                                <Ionicons
                                    name="open-outline"
                                    size={17}
                                    color={Palette.primary.forestGreen}
                                />
                                <Text style={styles.openPortalButtonText}>Open Web Admin Portal</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            ) : isServiceProvider ? (
                <ServiceProviderJobFeed />
            ) : (
                <>
                    {/* Dynamic Filter Chips Bar (All, Match Alert, Type, Category, Filters) */}
                    <FilterChips
                        filters={filters}
                        onOpenMatchAlert={handleOpenMatchAlert}
                        onOpenTypeFilter={handleOpenTypeFilter}
                        onOpenCategoryFilter={handleOpenCategoryFilter}
                        onSelectCategory={handleSelectCategory}
                        onOpenAllFilters={() => setFilterModalVisible(true)}
                        onResetFilters={handleResetFilters}
                    />

                    {/* Property Grid List / Loading Skeleton / Empty State */}
                    <View style={styles.gridWrapper}>
                        {isFetchingProperties ? (
                            <PropertyGridSkeleton count={6} />
                        ) : (
                            <PropertyGrid
                                properties={filteredProperties}
                                onPropertyPress={handlePropertyPress}
                                onToggleFavorite={handleToggleFavorite}
                                refreshing={isRefreshing}
                                onRefresh={handleRefresh}
                                onEndReached={handleLoadMore}
                                onEndReachedThreshold={0.4}
                                ListHeaderComponent={
                                    sponsoredProperties.length > 0 ? (
                                        <SponsoredSection
                                            properties={sponsoredProperties}
                                            onPropertyPress={handlePropertyPress}
                                            onToggleFavorite={handleToggleFavorite}
                                        />
                                    ) : null
                                }
                                ListFooterComponent={
                                    isLoadingMore ? (
                                        <View style={styles.paginationFooter}>
                                            <ActivityIndicator size="small" color={Palette.primary.darkGreen} />
                                            <Text style={styles.paginationFooterText}>Loading more properties...</Text>
                                        </View>
                                    ) : isPaginationError ? (
                                        <View style={styles.paginationFooter}>
                                            <Text style={styles.paginationErrorText}>
                                                Could not load more properties.
                                            </Text>
                                            <TouchableOpacity
                                                style={styles.retryLoadMoreBtn}
                                                onPress={handleRetryLoadMore}
                                                activeOpacity={0.8}
                                            >
                                                <Text style={styles.retryLoadMoreBtnText}>Retry</Text>
                                            </TouchableOpacity>
                                        </View>
                                    ) : !hasMoreProperties && filteredProperties.length > 0 ? (
                                        <View style={styles.paginationFooter}>
                                            <Text style={styles.paginationEndText}>
                                                You have reached the end of available listings
                                            </Text>
                                        </View>
                                    ) : null
                                }
                                ListEmptyComponent={
                                    isInitialLoadError ? (
                                        <EmptyState
                                            variant="error"
                                            iconName="cloud-offline-outline"
                                            title="Unable to Load Properties"
                                            subtitle="Check your internet connection and try again."
                                            actionLabel="Retry"
                                            onAction={handleRetryLoadMore}
                                        />
                                    ) : (
                                        <EmptyState
                                            variant="empty"
                                            iconName="search-outline"
                                            title="No Properties Found"
                                            subtitle="Try adjusting your filters or search terms."
                                            actionLabel="Reset Filters"
                                            onAction={handleResetFilters}
                                        />
                                    )
                                }
                            />
                        )}
                    </View>
                </>
            )}

            {/* Interactive Bottom Sheet Filter Modal */}
            <FilterModal
                visible={filterModalVisible}
                onClose={() => setFilterModalVisible(false)}
                filters={filters}
                onApplyFilters={handleApplyFilters}
                onResetFilters={handleResetFilters}
                matchingCount={filteredProperties.length}
                computeMatchingCount={computeMatchingCount}
            />

            {/* Match Alert Preferences Modal */}
            <MatchAlertModal
                visible={matchAlertModalVisible}
                onClose={() => setMatchAlertModalVisible(false)}
            />
        </SafeAreaView>
    );
};

export default Home;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Palette.primary.darkGreen,
    },
    gridWrapper: {
        flex: 1,
        backgroundColor: Surface.canvas,
    },
    emptyScrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: SpacingScale.xl,
        paddingVertical: 80,
    },
    emptyTitle: {
        ...Typography.h3,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        marginTop: SpacingScale.md,
        marginBottom: SpacingScale.xs,
    },
    emptySubtitle: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        textAlign: 'center',
        marginBottom: SpacingScale.lg,
    },
    resetButton: {
        backgroundColor: Palette.primary.darkGreen,
        paddingHorizontal: SpacingScale.lg,
        paddingVertical: SpacingScale.sm,
        borderRadius: 12,
    },
    resetButtonText: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    paginationFooter: {
        paddingVertical: SpacingScale.md,
        paddingHorizontal: SpacingScale.md,
        alignItems: 'center',
        justifyContent: 'center',
        gap: SpacingScale.xs,
    },
    paginationFooterText: {
        ...Typography.caption,
        fontFamily: 'P500',
        color: Palette.neutrals.ash,
    },
    paginationErrorText: {
        ...Typography.caption,
        fontFamily: 'P600',
        color: Palette.semantic.error,
        textAlign: 'center',
    },
    paginationEndText: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        textAlign: 'center',
    },
    retryLoadMoreBtn: {
        backgroundColor: Palette.primary.paleGreen,
        borderWidth: 1,
        borderColor: Palette.primary.darkGreen,
        paddingHorizontal: SpacingScale.md,
        paddingVertical: SpacingScale.xs,
        borderRadius: 8,
    },
    retryLoadMoreBtnText: {
        ...Typography.caption,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    agentFilterBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Palette.primary.paleGreen,
        paddingHorizontal: SpacingScale.md,
        paddingVertical: SpacingScale.sm,
        marginHorizontal: SpacingScale.md,
        marginTop: SpacingScale.xs,
        marginBottom: SpacingScale.xs,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Palette.primary.lightGreen,
    },
    agentFilterContent: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        marginRight: SpacingScale.sm,
    },
    agentFilterText: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: Palette.neutrals.ink,
        marginLeft: SpacingScale.xs,
        flex: 1,
    },
    agentFilterName: {
        fontFamily: 'P700',
        color: Palette.primary.forestGreen,
    },
    agentFilterClearButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 2,
        paddingHorizontal: SpacingScale.xs,
        backgroundColor: Palette.neutrals.white,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Palette.neutrals.border,
    },
    agentFilterClearText: {
        ...Typography.caption,
        fontFamily: 'P600',
        color: Palette.neutrals.ash,
        marginLeft: 2,
    },
    unsupportedRoleContainer: {
        flex: 1,
        backgroundColor: Surface.canvas,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingHorizontal: SpacingScale.lg,
        paddingVertical: SpacingScale.xl,
        justifyContent: 'center',
        alignItems: 'center',
    },
    unsupportedRoleCard: {
        backgroundColor: Palette.neutrals.white,
        borderRadius: 20,
        paddingHorizontal: SpacingScale.lg,
        paddingVertical: SpacingScale.xl,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: Palette.neutrals.border,
        width: '100%',
        maxWidth: 380,
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.06,
        shadowRadius: 16,
        elevation: 3,
    },
    unsupportedRoleIconWrap: {
        width: 64,
        height: 64,
        borderRadius: 32,
        backgroundColor: Palette.primary.paleGreen,
        borderWidth: 1,
        borderColor: Palette.primary.lightGreen,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SpacingScale.sm,
    },
    unsupportedRolePill: {
        backgroundColor: Palette.primary.paleGreen,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
        marginBottom: SpacingScale.sm,
    },
    unsupportedRolePillText: {
        fontSize: 10,
        fontFamily: 'P700',
        letterSpacing: 0.8,
        color: Palette.primary.forestGreen,
    },
    unsupportedRoleTitle: {
        ...Typography.h3,
        fontFamily: 'P700',
        color: Palette.neutrals.ink,
        marginBottom: SpacingScale.xs,
        textAlign: 'center',
    },
    unsupportedRoleBody: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: SpacingScale.md,
    },
    supportedRolesRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 6,
        marginBottom: SpacingScale.lg,
    },
    supportedRoleChip: {
        backgroundColor: Surface.canvas,
        borderWidth: 1,
        borderColor: Palette.neutrals.border,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
    },
    supportedRoleChipText: {
        fontSize: 11,
        fontFamily: 'P600',
        color: Palette.neutrals.ink,
    },
    unsupportedRoleActions: {
        width: '100%',
        gap: 10,
    },
    switchRoleButton: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: Palette.primary.forestGreen,
        paddingHorizontal: SpacingScale.lg,
        paddingVertical: 13,
        borderRadius: 12,
    },
    switchRoleButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P600',
        color: Palette.neutrals.white,
    },
    openPortalButton: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        backgroundColor: Palette.primary.paleGreen,
        borderWidth: 1,
        borderColor: Palette.primary.lightGreen,
        paddingHorizontal: SpacingScale.lg,
        paddingVertical: 12,
        borderRadius: 12,
    },
    openPortalButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P600',
        color: Palette.primary.forestGreen,
    },
});