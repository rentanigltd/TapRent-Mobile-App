import { FilterChips } from '@/components/home/FilterChips';
import { FilterModal } from '@/components/home/FilterModal';
import { HomeHeader } from '@/components/home/HomeHeader';
import { MatchAlertModal } from '@/components/home/MatchAlertModal';
import { PropertyGrid } from '@/components/home/PropertyGrid';
import { ServiceProviderJobFeed } from '@/components/home/ServiceProviderJobFeed';
import { SponsoredSection } from '@/components/home/SponsoredSection';
import { PropertyGridSkeleton } from '@/components/ui/property-card-skeleton';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { useHome } from '@/hooks/useHome';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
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
        handlePropertyPress,
        handleToggleFavorite,
        sponsoredProperties,
        selectedAgentFilter,
        handleClearAgentFilter,
    } = useHome();

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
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
                hasUnreadNotifications={true}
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
                        <Ionicons name="shield-outline" size={44} color={Palette.primary.forestGreen} />
                        <Text style={styles.unsupportedRoleTitle}>Admin Platform Account</Text>
                        <Text style={styles.unsupportedRoleBody}>
                            This account role is managed through the web Admin Portal and does not have dedicated mobile workspace features.
                            {'\n\n'}
                            To use the TapRent mobile experience, please switch to a supported mobile account role (Tenant, Landlord, Agent, or Service Provider).
                        </Text>
                        <TouchableOpacity
                            style={styles.switchRoleButton}
                            onPress={() => router.push('/(app)/profile/switch-type' as any)}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="swap-horizontal" size={18} color="#FFFFFF" />
                            <Text style={styles.switchRoleButtonText}>Switch Account Role</Text>
                        </TouchableOpacity>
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
                                        <View style={styles.emptyContainer}>
                                            <Ionicons name="cloud-offline-outline" size={48} color={Palette.semantic.error} />
                                            <Text style={styles.emptyTitle}>Unable to Load Properties</Text>
                                            <Text style={styles.emptySubtitle}>
                                                Check your internet connection and try again.
                                            </Text>
                                            <TouchableOpacity
                                                style={styles.resetButton}
                                                onPress={handleRetryLoadMore}
                                                activeOpacity={0.8}
                                            >
                                                <Text style={styles.resetButtonText}>Retry</Text>
                                            </TouchableOpacity>
                                        </View>
                                    ) : (
                                        <View style={styles.emptyContainer}>
                                            <Ionicons name="search-outline" size={48} color={Palette.primary.darkGreen} />
                                            <Text style={styles.emptyTitle}>No Properties Found</Text>
                                            <Text style={styles.emptySubtitle}>
                                                Try adjusting your filters or search terms.
                                            </Text>
                                            <TouchableOpacity
                                                style={styles.resetButton}
                                                onPress={handleResetFilters}
                                                activeOpacity={0.8}
                                            >
                                                <Text style={styles.resetButtonText}>Reset Filters</Text>
                                            </TouchableOpacity>
                                        </View>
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
        backgroundColor: Palette.neutrals.white,
    },
    gridWrapper: {
        flex: 1,
        backgroundColor: Palette.neutrals.white,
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
        padding: SpacingScale.lg,
        justifyContent: 'center',
        alignItems: 'center',
    },
    unsupportedRoleCard: {
        backgroundColor: Palette.neutrals.white,
        borderRadius: 16,
        padding: SpacingScale.xl,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        width: '100%',
        maxWidth: 380,
    },
    unsupportedRoleTitle: {
        ...Typography.h3,
        fontFamily: 'P700',
        color: Palette.neutrals.ink,
        marginTop: SpacingScale.md,
        marginBottom: SpacingScale.xs,
        textAlign: 'center',
    },
    unsupportedRoleBody: {
        ...Typography.bodyM,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: SpacingScale.lg,
    },
    switchRoleButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        backgroundColor: Palette.primary.forestGreen,
        paddingHorizontal: SpacingScale.xl,
        paddingVertical: SpacingScale.md,
        borderRadius: 12,
    },
    switchRoleButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P600',
        color: Palette.neutrals.white,
    },
});