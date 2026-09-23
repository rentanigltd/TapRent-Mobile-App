import { ReviewList } from '@/components/review/ReviewList';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { PropertyDetailsSkeleton } from '@/components/ui/property-details-skeleton';
import { usePropertyDetails } from '@/hooks/usePropertyDetails';
import { UserAvatar } from '@/utils/avatar';
import Ionicons from '@react-native-vector-icons/ionicons';
import React from 'react';
import {
    ActivityIndicator,
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PropertyDetails = () => {
    const {
        property,
        propertyImages,
        activeImageIndex,
        setActiveImageIndex,
        isApplying,
        handleFavToggle,
        handleShare,
        handleCallAgent,
        handleMessageAgent,
        handleBookInspection,
        handleApplyRent,
        handleReportListing,
        handleOwnerPress,
        router,
    } = usePropertyDetails();

    if (!property) return <PropertyDetailsSkeleton />;

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Image Banner Header */}
                <View style={styles.imageContainer}>
                    <Image
                        source={{ uri: propertyImages[activeImageIndex] }}
                        style={styles.heroImage}
                        resizeMode="cover"
                    />

                    {/* Top Translucent Floating Actions Bar */}
                    <View style={styles.floatingActionBar}>
                        <TouchableOpacity
                            style={styles.iconCircleButton}
                            onPress={() => router.back()}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="arrow-back" size={20} color={Palette.primary.darkGreen} />
                        </TouchableOpacity>

                        <View style={styles.rightFloatingActions}>
                            <TouchableOpacity
                                style={styles.iconCircleButton}
                                onPress={handleShare}
                                activeOpacity={0.8}
                            >
                                <Ionicons name="share-social-outline" size={20} color={Palette.primary.darkGreen} />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.iconCircleButton}
                                onPress={handleFavToggle}
                                activeOpacity={0.8}
                            >
                                <Ionicons
                                    name={property.isFavorite ? 'heart' : 'heart-outline'}
                                    size={20}
                                    color={property.isFavorite ? Palette.semantic.error : Palette.primary.darkGreen}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Time Badge & Image Counter */}
                    <View style={styles.imageOverlayBadges}>
                        <View style={styles.timeBadge}>
                            <Text style={styles.timeBadgeText}>{property.timePosted}</Text>
                        </View>

                        <View style={styles.imageCountBadge}>
                            <Ionicons name="images-outline" size={12} color="#FFFFFF" />
                            <Text style={styles.imageCountText}>
                                {activeImageIndex + 1}/{propertyImages.length}
                            </Text>
                        </View>
                    </View>

                    {/* Image Thumbnails Selector */}
                    {propertyImages.length > 1 && (
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            style={styles.thumbnailsContainer}
                            contentContainerStyle={styles.thumbnailsContent}
                        >
                            {propertyImages.map((img, idx) => (
                                <TouchableOpacity
                                    key={idx}
                                    activeOpacity={0.8}
                                    onPress={() => setActiveImageIndex(idx)}
                                    style={[
                                        styles.thumbnailWrapper,
                                        activeImageIndex === idx && styles.thumbnailActive,
                                    ]}
                                >
                                    <Image source={{ uri: img }} style={styles.thumbnailImage} />
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    )}
                </View>

                {/* Main Info Section */}
                <View style={styles.mainInfoSection}>
                    <View style={styles.titlePriceRow}>
                        <Text style={styles.title}>{property.title}</Text>
                        <Text style={styles.price}>{property.price}</Text>
                    </View>

                    <View style={styles.locationRow}>
                        <Ionicons name="location-outline" size={16} color={Palette.primary.forestGreen} />
                        <Text style={styles.locationText}>{property.location}</Text>
                    </View>
                </View>

                {/* Total Package Price Breakdown Card */}
                <View style={styles.packageCard}>
                    <View style={styles.packageHeader}>
                        <Ionicons name="receipt-outline" size={18} color={Palette.primary.darkGreen} />
                        <Text style={styles.packageTitle}>Total Package Price Breakdown</Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>Annual Rent:</Text>
                        <Text style={styles.packageValue}>{property.price}</Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>Caution Fee / Deposit:</Text>
                        <Text style={styles.packageValue}>₦50,000</Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>Legal & Agreement Fee:</Text>
                        <Text style={styles.packageValue}>₦30,000</Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>Service Charge:</Text>
                        <Text style={styles.packageValue}>₦20,000</Text>
                    </View>
                </View>

                {/* Reporting Warning Disclaimer Banner */}
                <View style={styles.disclaimerBox}>
                    <Ionicons name="warning" size={18} color="#D97706" />
                    <Text style={styles.disclaimerText}>
                        <Text style={{ fontFamily: 'P700' }}>Warning: </Text>
                        Do not pay unverified upfront fees. If an agent misleads you on total costs or pricing, report them to Renta immediately.
                    </Text>
                </View>

                {/* Key Features Badges */}
                <View style={styles.featuresRow}>
                    <View style={styles.featureCard}>
                        <Ionicons name="bed-outline" size={20} color={Palette.primary.darkGreen} />
                        <Text style={styles.featureText}>{property.bedrooms ?? 1} Bed</Text>
                    </View>

                    <View style={styles.featureCard}>
                        <Ionicons name="water-outline" size={20} color={Palette.primary.darkGreen} />
                        <Text style={styles.featureText}>{property.bathrooms ?? 1} Bath</Text>
                    </View>

                    <View style={styles.featureCard}>
                        <Ionicons name="flash-outline" size={20} color={Palette.primary.darkGreen} />
                        <Text style={styles.featureText}>{property.powerSupply ?? '22 Hours'}</Text>
                    </View>
                </View>

                {/* Description Section */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>About this Property</Text>
                    <Text style={styles.descriptionText}>{property.description}</Text>
                </View>

                {/* Facilities & Amenities Grid */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>Facilities & Amenities</Text>
                    <View style={styles.amenitiesContainer}>
                        {['Fenced & Gated', 'Borehole Water', 'Furnished', 'Parking Space', '24/7 Security'].map((item, index) => (
                            <View key={index} style={styles.amenityChip}>
                                <Ionicons name="checkmark-circle" size={16} color={Palette.primary.forestGreen} />
                                <Text style={styles.amenityText}>{item}</Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Reviews & Ratings Section */}
                <View style={styles.sectionContainer}>
                    <ReviewList targetType="listing" targetId={property.id} />
                </View>

                {/* Agent / Owner Card */}
                <View style={styles.agentCard}>
                    <TouchableOpacity
                        style={styles.agentInfoRow}
                        onPress={handleOwnerPress}
                        activeOpacity={0.8}
                    >
                        <UserAvatar name={property.agentName} avatarUrl={property.agentAvatar} size={44} />
                        <View style={styles.agentDetails}>
                            <View style={styles.agentNameRow}>
                                <Text style={styles.agentName}>{property.agentName}</Text>
                                <Ionicons name="checkmark-circle" size={16} color={Palette.primary.forestGreen} />
                            </View>
                            <Text style={styles.agentRole}>{property.agentRole || 'Verified Property Landlord'}</Text>
                        </View>
                    </TouchableOpacity>

                    <View style={styles.agentActionsRow}>
                        <TouchableOpacity
                            style={styles.agentCallButton}
                            onPress={handleCallAgent}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="call-outline" size={16} color={Palette.primary.darkGreen} />
                            <Text style={styles.agentCallText}>Call Agent</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.agentMessageButton}
                            onPress={handleMessageAgent}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="chatbubble-ellipses-outline" size={16} color={Palette.neutrals.white} />
                            <Text style={styles.agentMessageText}>Message</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Discreet Report Listing Link */}
                <TouchableOpacity
                    style={styles.reportContainer}
                    onPress={handleReportListing}
                    activeOpacity={0.7}
                >
                    <Ionicons name="flag-outline" size={14} color={Palette.neutrals.ash} />
                    <Text style={styles.reportText}>Report this listing</Text>
                </TouchableOpacity>
            </ScrollView>

            {/* Bottom Sticky Action Bar */}
            <View style={styles.bottomBar}>
                <TouchableOpacity
                    style={styles.applyButton}
                    onPress={handleApplyRent}
                    disabled={isApplying}
                    activeOpacity={0.85}
                >
                    {isApplying ? (
                        <ActivityIndicator color={Palette.primary.darkGreen} size="small" />
                    ) : (
                        <Text style={styles.applyButtonText}>Apply for Rent</Text>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.bookButton}
                    onPress={handleBookInspection}
                    activeOpacity={0.85}
                >
                    <Text style={styles.bookButtonText}>Book Inspection</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default PropertyDetails;

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: Palette.primary.darkGreen,
    },
    scrollContent: {
        backgroundColor: Palette.neutrals.white,
        paddingBottom: 90,
    },
    imageContainer: {
        width: '100%',
        height: 280,
        position: 'relative',
        backgroundColor: Palette.neutrals.cloud,
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    floatingActionBar: {
        position: 'absolute',
        top: SpacingScale.md,
        left: SpacingScale.md,
        right: SpacingScale.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    rightFloatingActions: {
        flexDirection: 'row',
        gap: SpacingScale.sm,
    },
    iconCircleButton: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
    },
    imageOverlayBadges: {
        position: 'absolute',
        bottom: SpacingScale.md,
        left: SpacingScale.md,
        right: SpacingScale.md,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    timeBadge: {
        backgroundColor: Palette.primary.deepForest,
        paddingHorizontal: SpacingScale.md,
        paddingVertical: 4,
        borderRadius: 12,
    },
    timeBadgeText: {
        ...Typography.caption,
        fontFamily: 'P600',
        color: Palette.neutrals.white,
    },
    imageCountBadge: {
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        paddingHorizontal: SpacingScale.md,
        paddingVertical: 4,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    imageCountText: {
        ...Typography.caption,
        fontFamily: 'P600',
        color: Palette.neutrals.white,
    },
    thumbnailsContainer: {
        position: 'absolute',
        bottom: 40,
        left: SpacingScale.md,
        right: SpacingScale.md,
    },
    thumbnailsContent: {
        gap: 8,
    },
    thumbnailWrapper: {
        width: 44,
        height: 44,
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: 'transparent',
    },
    thumbnailActive: {
        borderColor: Palette.primary.forestGreen,
    },
    thumbnailImage: {
        width: '100%',
        height: '100%',
    },
    mainInfoSection: {
        paddingHorizontal: SpacingScale.lg,
        paddingTop: SpacingScale.lg,
        paddingBottom: SpacingScale.md,
    },
    titlePriceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SpacingScale.xs,
    },
    title: {
        ...Typography.h2,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        flex: 1,
        marginRight: SpacingScale.sm,
    },
    price: {
        ...Typography.h2,
        fontFamily: 'P700',
        color: Palette.primary.forestGreen,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    locationText: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
    },
    featuresRow: {
        flexDirection: 'row',
        paddingHorizontal: SpacingScale.lg,
        gap: SpacingScale.md,
        marginBottom: SpacingScale.lg,
    },
    featureCard: {
        flex: 1,
        backgroundColor: Palette.primary.paleGreen,
        paddingVertical: SpacingScale.md,
        paddingHorizontal: SpacingScale.sm,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        borderWidth: 1,
        borderColor: Palette.primary.lightGreen,
    },
    featureText: {
        ...Typography.caption,
        fontFamily: 'P600',
        color: Palette.primary.darkGreen,
    },
    sectionContainer: {
        paddingHorizontal: SpacingScale.lg,
        marginBottom: SpacingScale.lg,
    },
    sectionTitle: {
        ...Typography.h3,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        marginBottom: SpacingScale.xs,
    },
    descriptionText: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        color: Palette.neutrals.charcoal,
        lineHeight: 20,
    },
    amenitiesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SpacingScale.sm,
        marginTop: SpacingScale.xs,
    },
    amenityChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: Palette.primary.paleGreen,
        paddingHorizontal: SpacingScale.md,
        paddingVertical: SpacingScale.xs,
        borderRadius: 20,
    },
    amenityText: {
        ...Typography.bodyS,
        fontFamily: 'P500',
        color: Palette.primary.darkGreen,
    },
    agentCard: {
        marginHorizontal: SpacingScale.lg,
        backgroundColor: Palette.primary.paleGreen,
        borderRadius: 16,
        padding: SpacingScale.lg,
        borderWidth: 1,
        borderColor: Palette.primary.lightGreen,
        marginBottom: SpacingScale.lg,
    },
    agentInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: SpacingScale.md,
    },
    agentAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        marginRight: SpacingScale.md,
    },
    agentDetails: {
        flex: 1,
    },
    agentNameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    agentName: {
        ...Typography.h3,
        fontFamily: 'P700',
        fontSize: 16,
        color: Palette.primary.darkGreen,
    },
    agentRole: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
    },
    agentActionsRow: {
        flexDirection: 'row',
        gap: SpacingScale.md,
    },
    agentCallButton: {
        flex: 1,
        height: 40,
        borderRadius: 10,
        backgroundColor: Palette.neutrals.white,
        borderWidth: 1,
        borderColor: Palette.primary.forestGreen,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    agentCallText: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    agentMessageButton: {
        flex: 1,
        height: 40,
        borderRadius: 10,
        backgroundColor: Palette.primary.darkGreen,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    agentMessageText: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    packageCard: {
        backgroundColor: '#F9FAFB',
        borderRadius: 14,
        padding: SpacingScale.md,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        marginBottom: SpacingScale.md,
        gap: 6,
    },
    packageHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    packageTitle: {
        ...Typography.caption,
        fontFamily: 'P700',
        fontSize: 13,
        color: Palette.primary.darkGreen,
    },
    packageRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 2,
    },
    packageLabel: {
        ...Typography.caption,
        fontFamily: 'P500',
        color: Palette.neutrals.ink,
    },
    packageValue: {
        ...Typography.caption,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    disclaimerBox: {
        backgroundColor: '#FEF3C7',
        borderRadius: 10,
        padding: SpacingScale.md,
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
        marginBottom: SpacingScale.md,
        borderWidth: 1,
        borderColor: '#FDE68A',
    },
    disclaimerText: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: '#92400E',
        flex: 1,
        fontSize: 11.5,
        lineHeight: 16,
    },
    reportContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingVertical: SpacingScale.md,
        marginBottom: SpacingScale.md,
    },
    reportText: {
        ...Typography.caption,
        fontFamily: 'P500',
        color: Palette.neutrals.ash,
        textDecorationLine: 'underline',
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 74,
        backgroundColor: Palette.neutrals.white,
        borderTopWidth: 1,
        borderTopColor: Palette.neutrals.mist,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SpacingScale.lg,
    },
    bottomPriceContainer: {
        justifyContent: 'center',
    },
    bottomPriceLabel: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
    },
    bottomPriceValue: {
        ...Typography.h3,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    applyButton: {
        backgroundColor: Palette.primary.paleGreen,
        paddingHorizontal: SpacingScale.lg,
        height: 46,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Palette.primary.forestGreen,
    },
    applyButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    bookButton: {
        flex: 1,
        marginLeft: SpacingScale.sm,
        backgroundColor: Palette.primary.darkGreen,
        paddingHorizontal: SpacingScale.lg,
        height: 46,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    bookButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
});
