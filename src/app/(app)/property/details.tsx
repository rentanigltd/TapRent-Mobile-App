import { ManageApplicationModal } from '@/components/property/details/ManageApplicationModal';
import { PropertySpecsRow } from '@/components/property/details/PropertySpecsRow';
import { RecommendInspectionModal } from '@/components/property/details/RecommendInspectionModal';
import { TenancyApplicationModal } from '@/components/property/details/TenancyApplicationModal';
import { ReviewList } from '@/components/review/ReviewList';
import { PropertyDetailsSkeleton } from '@/components/ui/property-details-skeleton';
import { Palette, SpacingScale, Typography } from '@/constants/theme';
import { usePropertyDetails } from '@/hooks/usePropertyDetails';
import { UserAvatar } from '@/utils/avatar';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    FlatList,
    Image,
    Modal,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const formatFeeValue = (feeVal: any, percentVal?: any): string => {
    if (feeVal !== undefined && feeVal !== null && feeVal !== '') {
        if (typeof feeVal === 'number') {
            return `₦${feeVal.toLocaleString()}`;
        }
        const str = String(feeVal).trim();
        if (str && str !== '₦0') {
            return str.startsWith('₦') ? str : `₦${str}`;
        }
    }
    if (percentVal !== undefined && percentVal !== null && percentVal !== '') {
        return `${percentVal}%`;
    }
    return 'Not specified';
};

const formatListingTime = (dateStr?: string, defaultLabel: string = 'Recently'): string => {
    if (!dateStr || typeof dateStr !== 'string') return defaultLabel;
    const parsed = Date.parse(dateStr.trim());
    if (!Number.isFinite(parsed)) return defaultLabel;
    const diffMs = Date.now() - parsed;
    if (diffMs < 0) return 'Just now';
    const diffMins = Math.floor(diffMs / (60 * 1000));
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return new Date(parsed).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
};

const extractPropertyAmenities = (property: any): string[] => {
    if (!property) return [];
    const result: string[] = [];
    const seen = new Set<string>();

    const add = (label?: string | null) => {
        if (!label || typeof label !== 'string') return;
        const trimmed = label.trim();
        if (!trimmed) return;
        const key = trimmed.toLowerCase();
        if (!seen.has(key)) {
            seen.add(key);
            result.push(trimmed);
        }
    };

    const formatSnake = (str: string): string => {
        return str
            .split('_')
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
            .join(' ')
            .replace(/\bPop\b/g, 'POP')
            .replace(/\bHvac\b/g, 'HVAC')
            .replace(/\bCctv\b/g, 'CCTV')
            .replace(/\bBq\b/g, 'BQ')
            .replace(/\b24 7\b/g, '24/7');
    };

    const details = property.details || property.specifications || {};

    // 1. Raw array amenities on property or details
    const rawAmenities = property.amenities || details.amenities;
    if (Array.isArray(rawAmenities)) {
        for (const a of rawAmenities) {
            if (typeof a === 'string') add(formatSnake(a));
        }
    } else if (rawAmenities && typeof rawAmenities === 'object') {
        for (const [k, v] of Object.entries(rawAmenities)) {
            if (v === true || v === 'true' || v === 1) add(formatSnake(k));
            else if (typeof v === 'string' && v.trim() && v !== 'false' && v !== '0') add(formatSnake(v));
        }
    }

    // 2. Feature arrays in details
    const featureArrays = [
        details.interior_features,
        details.exterior_features,
        details.security_features,
        details.fire_safety_equipment,
        details.potential_uses,
        details.permitted_uses,
    ];

    for (const arr of featureArrays) {
        if (Array.isArray(arr)) {
            for (const f of arr) {
                if (typeof f === 'string') add(formatSnake(f));
            }
        }
    }

    // 3. Boolean flags & structured specs in details or property
    if (details.is_serviced || property.is_serviced) {
        add('Serviced Property');
    }

    const furnishedVal = details.furnished || property.furnished;
    if (furnishedVal && furnishedVal !== 'unfurnished') {
        add(formatSnake(furnishedVal));
    } else if (details.is_furnished || property.is_furnished) {
        add('Furnished');
    }

    if (details.has_parking || (typeof details.parking_spaces === 'number' && details.parking_spaces > 0)) {
        add(details.parking_spaces ? `${details.parking_spaces} Parking Spaces` : 'Parking Space');
    }

    if (details.is_fenced || property.is_fenced) {
        add('Fenced & Gated');
    }

    if (details.has_security || property.has_security) {
        add('24/7 Security');
    }

    if (details.has_swimming_pool || property.has_swimming_pool) {
        add('Swimming Pool');
    }

    if (details.has_elevator || property.has_elevator) {
        add('Elevator Access');
    }

    if (details.has_balcony) {
        add('Balcony');
    }

    if (details.has_bq) {
        add('Boys Quarters (BQ)');
    }

    if (details.water_source && details.water_source !== 'none') {
        add(formatSnake(details.water_source));
    }

    if (details.power_backup && details.power_backup !== 'none') {
        add(formatSnake(details.power_backup));
    } else if (property.powerSupply && property.powerSupply !== 'None' && property.powerSupply !== 'none') {
        add(`Power: ${formatSnake(property.powerSupply)}`);
    }

    if (details.compound_type) {
        add(`${formatSnake(details.compound_type)} Compound`);
    }

    if (details.cooling_system && details.cooling_system !== 'none') {
        add(formatSnake(details.cooling_system));
    }

    if (details.internet_infrastructure && details.internet_infrastructure !== 'none') {
        add(formatSnake(details.internet_infrastructure));
    }

    if (details.road_access && details.road_access !== 'none') {
        add(`Access: ${formatSnake(details.road_access)}`);
    }

    if (details.drainage_system && details.drainage_system !== 'none') {
        add(formatSnake(details.drainage_system));
    }

    return result;
};

const PropertyDetails = () => {
    const {
        property,
        propertyImages,
        activeImageIndex,
        setActiveImageIndex,
        similarProperties,
        isLoadingProperty,
        refetchProperty,
        isApplying,
        hasApplied,
        isRejected,
        isAccepted,
        isWithdrawn,
        existingApplication,
        isCancellingApplication,
        handleCancelApplication,
        isRental,
        isForSale,
        isPublisherVerified,
        handleFavToggle,
        handleShare,
        handleCallAgent,
        handleMessageAgent,
        handleBookInspection,
        handleApplyRent,
        handleInquirePurchase,
        handleReportListing,
        handleOwnerPress,
        isInspectionModalVisible,
        handleCloseInspectionModal,
        handleBookInspectionFromModal,
        handleProceedApplyFromModal,
        isApplyModalVisible,
        handleCloseApplyModal,
        handleSubmitApplication,
        router,
    } = usePropertyDetails();

    const [isViewerVisible, setIsViewerVisible] = useState(false);
    const [isManageModalVisible, setIsManageModalVisible] = useState(false);
    const insets = useSafeAreaInsets();
    const topInset = insets.top > 0 ? insets.top + 8 : (Platform.OS === 'ios' ? 52 : 24);
    const [favScaleAnim] = useState(() => new Animated.Value(1));

    const amenitiesList = property ? extractPropertyAmenities(property) : [];

    const displayTimePosted = property
        ? formatListingTime(
            (property as any).created_at || (property as any).listing_date || (property as any).updated_at,
            property.timePosted && property.timePosted !== 'Recently' && property.timePosted !== 'Just now'
                ? property.timePosted
                : 'Recently'
        )
        : 'Recently';

    const rawTotalPackage = property
        ? (property as any).total_package_price ??
        (property as any).price_breakdown?.total_package_price
        : null;

    const totalPackageFormatted =
        typeof rawTotalPackage === 'number' && rawTotalPackage > 0
            ? `₦${rawTotalPackage.toLocaleString()}`
            : typeof rawTotalPackage === 'string' && rawTotalPackage.trim() && rawTotalPackage !== '₦0'
                ? (rawTotalPackage.startsWith('₦') ? rawTotalPackage : `₦${rawTotalPackage}`)
                : null;

    const isLandlord = Boolean(
        property?.agentRole === 'Landlord' ||
        property?.agentRole?.toLowerCase()?.includes('landlord') ||
        (property as any)?.owner?.role === 'landlord' ||
        (property as any)?.is_landlord_listing
    );

    const isShortLet = Boolean(
        property?.listing_type === 'short_let' ||
        property?.category === 'Short Let' ||
        (property as any)?.category?.toLowerCase()?.includes('short') ||
        property?.pricing_model === 'daily'
    );

    const isLand = Boolean(
        property?.listing_type === 'land' ||
        property?.category === 'Land' ||
        (property as any)?.category?.toLowerCase()?.includes('land')
    );

    const isCommercial = Boolean(
        property?.listing_type === 'commercial' ||
        property?.category === 'Commercial' ||
        (property as any)?.category?.toLowerCase()?.includes('commercial')
    );

    const onFavPress = () => {
        Animated.sequence([
            Animated.timing(favScaleAnim, {
                toValue: 1.35,
                duration: 120,
                useNativeDriver: true,
            }),
            Animated.spring(favScaleAnim, {
                toValue: 1,
                friction: 3,
                tension: 40,
                useNativeDriver: true,
            }),
        ]).start();
        handleFavToggle();
    };

    if (isLoadingProperty && !property) {
        return <PropertyDetailsSkeleton />;
    }

    if (!property) {
        return (
            <SafeAreaView style={styles.safeArea} edges={['top']}>
                <View style={styles.errorHeaderBar}>
                    <TouchableOpacity
                        style={styles.iconCircleButton}
                        onPress={() => router.back()}
                        activeOpacity={0.8}
                        accessibilityLabel="Go back"
                    >
                        <Ionicons name="arrow-back" size={20} color={Palette.primary.darkGreen} />
                    </TouchableOpacity>
                    <Text style={styles.errorHeaderTitle}>Listing Details</Text>
                    <View style={{ width: 40 }} />
                </View>
                <View style={styles.errorContainer}>
                    <View style={styles.errorIconCircle}>
                        <Ionicons name="home-outline" size={44} color={Palette.neutrals.ash} />
                    </View>
                    <Text style={styles.errorTitle}>Listing Not Found</Text>
                    <Text style={styles.errorMessage}>
                        The property listing you are looking for does not exist, has been removed, or could not be loaded.
                    </Text>
                    <View style={styles.errorActionsRow}>
                        <TouchableOpacity
                            style={styles.errorRetryBtn}
                            activeOpacity={0.8}
                            onPress={() => refetchProperty()}
                        >
                            <Ionicons name="refresh-outline" size={18} color={Palette.neutrals.white} />
                            <Text style={styles.errorRetryBtnText}>Retry</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.errorBackBtn}
                            activeOpacity={0.8}
                            onPress={() => router.back()}
                        >
                            <Ionicons name="arrow-back-outline" size={18} color={Palette.primary.darkGreen} />
                            <Text style={styles.errorBackBtnText}>Go Back</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                {/* Image Banner Header */}
                <View style={styles.imageContainer}>
                    {propertyImages.length > 0 && propertyImages[activeImageIndex] ? (
                        <TouchableOpacity
                            activeOpacity={0.95}
                            onPress={() => setIsViewerVisible(true)}
                            style={styles.heroImageTouchable}
                        >
                            <Image
                                source={{ uri: propertyImages[activeImageIndex] }}
                                style={styles.heroImage}
                                resizeMode="cover"
                            />
                        </TouchableOpacity>
                    ) : (
                        <View style={styles.heroImagePlaceholder}>
                            <Ionicons name="home-outline" size={52} color={Palette.neutrals.ash} />
                            <Text style={styles.heroImagePlaceholderText}>No photos available</Text>
                        </View>
                    )}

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
                                onPress={onFavPress}
                                activeOpacity={0.8}
                            >
                                <Animated.View style={{ transform: [{ scale: favScaleAnim }] }}>
                                    <Ionicons
                                        name={property.isFavorite ? 'heart' : 'heart-outline'}
                                        size={20}
                                        color={property.isFavorite ? Palette.semantic.error : Palette.primary.darkGreen}
                                    />
                                </Animated.View>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Time Badge & Image Counter */}
                    <View style={styles.imageOverlayBadges}>
                        <View style={styles.timeBadge}>
                            <Text style={styles.timeBadgeText}>{displayTimePosted}</Text>
                        </View>

                        {propertyImages.length > 0 && (
                            <View style={styles.imageCountBadge}>
                                <Ionicons name="images-outline" size={12} color="#FFFFFF" />
                                <Text style={styles.imageCountText}>
                                    {activeImageIndex + 1}/{propertyImages.length}
                                </Text>
                            </View>
                        )}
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

                {/* Main Info Section with Prominent Listing Type Badge */}
                <View style={styles.mainInfoSection}>
                    <View style={styles.tagRow}>
                        <View style={styles.categoryBadge}>
                            <Text style={styles.categoryBadgeText}>
                                {property.category || (isLand ? 'Land' : isCommercial ? 'Commercial' : 'Residential')}
                            </Text>
                        </View>
                        <View style={[styles.statusBadge, isForSale ? styles.statusBadgeSale : isShortLet ? styles.statusBadgeShortLet : null]}>
                            <Text style={[styles.statusBadgeText, isForSale ? styles.statusBadgeTextSale : isShortLet ? styles.statusBadgeTextShortLet : null]}>
                                {isForSale ? 'FOR SALE' : isShortLet ? 'SHORT LET' : 'FOR RENT'}
                            </Text>
                        </View>
                        <View
                            style={[
                                styles.publisherBadge,
                                isLandlord
                                    ? styles.publisherBadgeLandlord
                                    : isPublisherVerified
                                        ? styles.publisherBadgeVerified
                                        : styles.publisherBadgeUnverified,
                            ]}
                        >
                            <Ionicons
                                name={
                                    isLandlord
                                        ? 'ribbon-outline'
                                        : isPublisherVerified
                                            ? 'shield-checkmark'
                                            : 'shield-outline'
                                }
                                size={12}
                                color={
                                    isLandlord
                                        ? '#B45309'
                                        : isPublisherVerified
                                            ? '#059669'
                                            : '#D97706'
                                }
                            />
                            <Text
                                style={[
                                    styles.publisherBadgeText,
                                    isLandlord
                                        ? styles.publisherBadgeTextLandlord
                                        : isPublisherVerified
                                            ? styles.publisherBadgeTextVerified
                                            : styles.publisherBadgeTextUnverified,
                                ]}
                            >
                                {isLandlord
                                    ? 'Direct Landlord'
                                    : isPublisherVerified
                                        ? 'Verified Agent'
                                        : 'Unverified Agent'}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.titlePriceRow}>
                        <Text style={styles.title}>{property.title}</Text>
                        <View style={{ alignItems: 'flex-end' }}>
                            <Text style={styles.price}>{property.price}</Text>
                            {isShortLet ? (
                                <Text style={styles.pricePeriodText}>/ night</Text>
                            ) : isRental && property.pricing_model !== 'monthly' && property.pricing_model !== 'per_sqm_per_annum' ? (
                                <Text style={styles.pricePeriodText}>/ year</Text>
                            ) : null}
                        </View>
                    </View>

                    <View style={styles.locationRow}>
                        <Ionicons name="location-outline" size={16} color={Palette.primary.forestGreen} />
                        <Text style={styles.locationText}>{property.location}</Text>
                    </View>
                </View>

                {/* Section 3: Specifications (Polymorphic by listing_type) */}
                <PropertySpecsRow property={property} />

                {/* Section 4: Real Facilities & Amenities from API */}
                {amenitiesList.length > 0 && (
                    <View style={styles.sectionContainer}>
                        <Text style={styles.sectionTitle}>Facilities & Amenities</Text>
                        <View style={styles.amenitiesContainer}>
                            {amenitiesList.map((item, index) => (
                                <View key={index} style={styles.amenityChip}>
                                    <Ionicons name="checkmark-circle" size={16} color={Palette.primary.forestGreen} />
                                    <Text style={styles.amenityText}>{item}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Section 5: Complete price breakdown */}
                <View style={styles.packageCard}>
                    <View style={styles.packageHeader}>
                        <Ionicons name="receipt-outline" size={18} color={Palette.primary.darkGreen} />
                        <Text style={styles.packageTitle}>Total Package Price Breakdown</Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>
                            {property.status === 'for_sale'
                                ? 'Sale Price:'
                                : property.pricing_model === 'monthly'
                                    ? 'Monthly Rent:'
                                    : property.pricing_model === 'per_sqm_per_annum'
                                        ? 'Rate Per Sqm / Annum:'
                                        : 'Annual Rent:'}
                        </Text>
                        <Text style={styles.packageValue}>{property.price}</Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>
                            {property.listing_type === 'land' ? 'Survey / Demarcation Fee:' : 'Caution Deposit:'}
                        </Text>
                        <Text style={styles.packageValue}>
                            {formatFeeValue(
                                (property as any).caution_fee ??
                                (property as any).caution_deposit ??
                                (property as any).price_breakdown?.caution_fee ??
                                (property as any).details?.caution_fee
                            )}
                        </Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>
                            {property.listing_type === 'land' ? 'Deed / Legal Drafting:' : 'Legal Fee:'}
                        </Text>
                        <Text style={styles.packageValue}>
                            {formatFeeValue(
                                (property as any).legal_fee ??
                                (property as any).agreement_fee ??
                                (property as any).price_breakdown?.legal_fee ??
                                (property as any).details?.legal_fee,
                                (property as any).legal_fee_percent ??
                                (property as any).price_breakdown?.legal_fee_percent ??
                                (property as any).details?.legal_fee_percent
                            )}
                        </Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>Agency Fee:</Text>
                        <Text style={styles.packageValue}>
                            {formatFeeValue(
                                (property as any).agency_fee ??
                                (property as any).agent_fee ??
                                (property as any).price_breakdown?.agency_fee ??
                                (property as any).details?.agency_fee,
                                (property as any).agency_fee_percent ??
                                (property as any).price_breakdown?.agency_fee_percent ??
                                (property as any).details?.agency_fee_percent
                            )}
                        </Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>Utility / Levy Cost:</Text>
                        <Text style={styles.packageValue}>
                            {formatFeeValue(
                                (property as any).utility_cost ??
                                (property as any).utility_levy_cost ??
                                (property as any).levy_cost ??
                                (property as any).price_breakdown?.utility_cost
                            )}
                        </Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>Service Charge:</Text>
                        <Text style={styles.packageValue}>
                            {formatFeeValue(
                                (property as any).service_charge ??
                                (property as any).price_breakdown?.service_charge ??
                                (property as any).details?.service_charge
                            )}
                        </Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>Inspection Fee:</Text>
                        <Text style={styles.packageValue}>
                            {typeof property.inspection_fee === 'number' && property.inspection_fee > 0
                                ? `₦${property.inspection_fee.toLocaleString()}`
                                : 'Free'}
                        </Text>
                    </View>
                    {totalPackageFormatted ? (
                        <View style={[styles.packageRow, styles.packageTotalRow]}>
                            <Text style={styles.packageTotalLabel}>Total Package Price:</Text>
                            <Text style={styles.packageTotalValue}>{totalPackageFormatted}</Text>
                        </View>
                    ) : null}
                </View>

                {/* Reporting Warning Disclaimer Banner */}
                <View style={styles.disclaimerBox}>
                    <Ionicons name="warning" size={18} color="#D97706" />
                    <Text style={styles.disclaimerText}>
                        <Text style={{ fontFamily: 'P700' }}>Warning: </Text>
                        Do not pay unverified upfront fees. If an agent misleads you on total costs or pricing, report them to TapRent immediately.
                    </Text>
                </View>

                {/* Section 6: About information */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>About this Property</Text>
                    <Text style={styles.descriptionText}>
                        {property.description && property.description.trim()
                            ? property.description
                            : 'No property description provided for this listing.'}
                    </Text>
                </View>

                {/* Section 7: Publisher information */}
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
                                <Ionicons
                                    name={isPublisherVerified ? 'shield-checkmark' : 'shield-outline'}
                                    size={16}
                                    color={isPublisherVerified ? '#059669' : '#D97706'}
                                />
                            </View>
                            <Text
                                style={[
                                    styles.agentRole,
                                    !isPublisherVerified && { color: '#D97706' },
                                ]}
                            >
                                {isLandlord
                                    ? (isPublisherVerified ? 'Verified Property Landlord' : 'Unverified Landlord')
                                    : (isPublisherVerified ? 'Verified Agent' : 'Unverified Agent')}
                            </Text>
                        </View>
                    </TouchableOpacity>

                    <View style={styles.agentActionsRow}>
                        <TouchableOpacity
                            style={styles.agentCallButton}
                            onPress={handleCallAgent}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="call-outline" size={16} color={Palette.primary.darkGreen} />
                            <Text style={styles.agentCallText}>
                                {isLandlord ? 'Call Landlord' : 'Call Agent'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.agentMessageButton}
                            onPress={handleMessageAgent}
                            activeOpacity={0.8}
                        >
                            <Ionicons name="chatbubble-ellipses-outline" size={16} color={Palette.neutrals.white} />
                            <Text style={styles.agentMessageText}>
                                {isLandlord ? 'Message Landlord' : 'Message Agent'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Reviews & Ratings Section */}
                <View style={styles.sectionContainer}>
                    <ReviewList targetType="listing" targetId={property.id} />
                </View>

                {/* PROPERTY YOU MAY ALSO LIKE (Boosted / Similar Listings Carousel) */}
                {similarProperties && similarProperties.length > 0 && (
                    <View style={styles.similarSection}>
                        <View style={styles.similarHeaderRow}>
                            <Ionicons name="home-outline" size={16} color={Palette.primary.forestGreen} />
                            <Text style={styles.similarSectionTitle}>PROPERTY YOU MAY ALSO LIKE</Text>
                        </View>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.similarList}
                        >
                            {similarProperties.map((item) => (
                                <TouchableOpacity
                                    key={item.id}
                                    style={styles.similarCard}
                                    activeOpacity={0.85}
                                    onPress={() => router.push({
                                        pathname: '/(app)/property/details',
                                        params: { id: item.id },
                                    })}
                                >
                                    {item.imageUrl || item.images?.[0] ? (
                                        <Image
                                            source={{ uri: item.imageUrl || item.images?.[0] }}
                                            style={styles.similarImage}
                                        />
                                    ) : (
                                        <View style={[styles.similarImage, styles.similarImagePlaceholder]}>
                                            <Ionicons name="home-outline" size={28} color={Palette.neutrals.ash} />
                                        </View>
                                    )}
                                    <View style={styles.boostedPill}>
                                        <Text style={styles.boostedPillText}>Featured</Text>
                                    </View>
                                    <View style={styles.similarCardContent}>
                                        <Text style={styles.similarPrice}>{item.price}</Text>
                                        <Text style={styles.similarTitle} numberOfLines={1}>{item.title}</Text>
                                        <Text style={styles.similarLocation} numberOfLines={1}>{item.location}</Text>
                                    </View>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                )}

                {/* Application Declined Notice Banner */}
                {isRejected && (
                    <View style={styles.declinedNoticeBanner}>
                        <Ionicons name="alert-circle-outline" size={20} color={Palette.semantic.error} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.declinedNoticeTitle}>Application Declined</Text>
                            <Text style={styles.declinedNoticeText}>
                                Your rental application for this property was declined by the landlord. Tap to view your application details or message the landlord.
                            </Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => setIsManageModalVisible(true)}
                            style={styles.declinedNoticeAction}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.declinedNoticeActionText}>Details</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Active / Accepted Tenancy Application Banner */}
                {hasApplied && !isRejected && (
                    <View style={styles.appliedNoticeBanner}>
                        <Ionicons name="checkmark-circle-outline" size={20} color={Palette.semantic.successGreen} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.appliedNoticeTitle}>
                                {isAccepted ? 'Application Accepted' : 'Application Submitted'}
                            </Text>
                            <Text style={styles.appliedNoticeText}>
                                {isAccepted
                                    ? 'Your tenancy application terms have been approved by the landlord. Tap to view your application details.'
                                    : 'Your tenancy application is under review by the landlord. Tap to view details or withdraw.'}
                            </Text>
                        </View>
                        <TouchableOpacity
                            onPress={() => setIsManageModalVisible(true)}
                            style={styles.appliedNoticeAction}
                            activeOpacity={0.8}
                            disabled={isCancellingApplication}
                        >
                            <Text style={styles.appliedNoticeActionText}>
                                {isAccepted ? 'Details' : 'Manage'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Withdrawn Tenancy Application Notice */}
                {isWithdrawn && !hasApplied && (
                    <View style={styles.withdrawnNoticeBanner}>
                        <Ionicons name="information-circle-outline" size={20} color={Palette.neutrals.ash} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.withdrawnNoticeTitle}>Application Withdrawn</Text>
                            <Text style={styles.withdrawnNoticeText}>
                                You withdrew your tenancy application for this listing. You can view your withdrawn application or submit a new one below.
                            </Text>
                        </View>
                        {Boolean(existingApplication?.id) && (
                            <TouchableOpacity
                                onPress={() => setIsManageModalVisible(true)}
                                style={styles.appliedNoticeAction}
                                activeOpacity={0.8}
                            >
                                <Text style={styles.appliedNoticeActionText}>Details</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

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
                {isRental ? (
                    <TouchableOpacity
                        style={[
                            styles.applyButton,
                            isRejected
                                ? styles.declinedButtonDisabled
                                : hasApplied
                                    ? styles.appliedButtonActive
                                    : null,
                        ]}
                        onPress={
                            hasApplied || isRejected
                                ? () => setIsManageModalVisible(true)
                                : handleApplyRent
                        }
                        disabled={isApplying || isCancellingApplication}
                        activeOpacity={0.85}
                    >
                        {isApplying || isCancellingApplication ? (
                            <ActivityIndicator color={Palette.primary.darkGreen} size="small" />
                        ) : isRejected ? (
                            <View style={styles.appliedButtonContent}>
                                <Ionicons name="close-circle" size={16} color={Palette.semantic.error} />
                                <Text style={styles.declinedButtonText}>Application Declined</Text>
                            </View>
                        ) : hasApplied ? (
                            <View style={styles.appliedButtonContent}>
                                <Ionicons name="checkmark-circle" size={16} color={Palette.semantic.successGreen} />
                                <Text style={styles.appliedButtonText}>
                                    {isAccepted ? 'Accepted' : 'Applied'}
                                </Text>
                                {!isAccepted && (
                                    <Ionicons
                                        name="chevron-down"
                                        size={14}
                                        color={Palette.semantic.successGreen}
                                        style={{ marginLeft: 2 }}
                                    />
                                )}
                            </View>
                        ) : (
                            <Text style={styles.applyButtonText}>
                                {isWithdrawn ? 'Re-apply for Rent' : 'Apply for Rent'}
                            </Text>
                        )}
                    </TouchableOpacity>
                ) : isForSale ? (
                    <TouchableOpacity
                        style={styles.applyButton}
                        onPress={handleInquirePurchase}
                        activeOpacity={0.85}
                    >
                        <Text style={styles.applyButtonText}>Purchase Inquiry</Text>
                    </TouchableOpacity>
                ) : null}

                <TouchableOpacity
                    style={styles.bookButton}
                    onPress={handleBookInspection}
                    activeOpacity={0.85}
                >
                    <Ionicons name="calendar-outline" size={16} color={Palette.neutrals.white} style={{ marginRight: 6 }} />
                    <Text style={styles.bookButtonText}>Book Inspection</Text>
                </TouchableOpacity>
            </View>

            {/* Full-Screen Unobstructed Image Viewer Modal */}
            <Modal
                visible={isViewerVisible}
                transparent={false}
                animationType="fade"
                onRequestClose={() => setIsViewerVisible(false)}
            >
                <StatusBar barStyle="light-content" backgroundColor="#000000" />
                <View style={[styles.fullscreenViewerContainer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
                    {/* Top Bar with Counter and Close Button */}
                    <View style={[styles.fullscreenTopBar, { paddingTop: topInset }]}>
                        <View style={styles.fullscreenCounterBadge}>
                            <Text style={styles.fullscreenCounter}>
                                {activeImageIndex + 1} / {propertyImages.length}
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={styles.fullscreenCloseBtn}
                            onPress={() => setIsViewerVisible(false)}
                            activeOpacity={0.8}
                            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                        >
                            <Ionicons name="close" size={22} color="#FFFFFF" />
                        </TouchableOpacity>
                    </View>

                    {/* Horizontal Swiping Fullscreen Images */}
                    <FlatList
                        data={propertyImages}
                        keyExtractor={(_, index) => index.toString()}
                        horizontal
                        pagingEnabled
                        initialScrollIndex={activeImageIndex}
                        getItemLayout={(_, index) => ({
                            length: Dimensions.get('window').width,
                            offset: Dimensions.get('window').width * index,
                            index,
                        })}
                        showsHorizontalScrollIndicator={false}
                        onMomentumScrollEnd={(e) => {
                            const newIndex = Math.round(
                                e.nativeEvent.contentOffset.x / Dimensions.get('window').width
                            );
                            if (newIndex >= 0 && newIndex < propertyImages.length) {
                                setActiveImageIndex(newIndex);
                            }
                        }}
                        renderItem={({ item }) => (
                            <View style={styles.fullscreenImageSlide}>
                                <Image
                                    source={{ uri: item }}
                                    style={styles.fullscreenImage}
                                    resizeMode="contain"
                                />
                            </View>
                        )}
                    />
                </View>
            </Modal>

            {/* Pre-application Recommend Physical Inspection Modal */}
            <RecommendInspectionModal
                visible={isInspectionModalVisible}
                onClose={handleCloseInspectionModal}
                onBookInspection={handleBookInspectionFromModal}
                onProceedApply={handleProceedApplyFromModal}
                isApplying={isApplying}
            />

            {/* Tenancy Application Form Modal (POST /properties/:id/apply) */}
            <TenancyApplicationModal
                visible={isApplyModalVisible}
                onClose={handleCloseApplyModal}
                property={property}
                onSubmit={handleSubmitApplication}
                isSubmitting={isApplying}
            />

            {/* Manage / Withdraw Tenancy Application Modal */}
            <ManageApplicationModal
                visible={isManageModalVisible}
                onClose={() => setIsManageModalVisible(false)}
                property={property}
                application={existingApplication}
                applicationId={existingApplication?.id}
                onWithdraw={handleCancelApplication}
                isWithdrawing={isCancellingApplication}
            />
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
    heroImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: Palette.neutrals.cloud,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
    },
    heroImagePlaceholderText: {
        ...Typography.caption,
        fontFamily: 'P500',
        color: Palette.neutrals.ash,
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
    tagRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 10,
    },
    categoryBadge: {
        backgroundColor: Palette.primary.paleGreen,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: Palette.primary.lightGreen,
    },
    categoryBadgeText: {
        ...Typography.caption,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        fontSize: 11,
    },
    statusBadge: {
        backgroundColor: '#ECFDF5',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#A7F3D0',
    },
    statusBadgeSale: {
        backgroundColor: '#FEF3C7',
        borderColor: '#F59E0B',
    },
    statusBadgeShortLet: {
        backgroundColor: '#EFF6FF',
        borderColor: '#93C5FD',
    },
    statusBadgeText: {
        fontSize: 10,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    statusBadgeTextSale: {
        color: '#B45309',
    },
    statusBadgeTextShortLet: {
        color: '#1D4ED8',
    },
    publisherBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#F3F4F6',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    publisherBadgeLandlord: {
        backgroundColor: '#FFFBEB',
        borderColor: '#FDE68A',
    },
    publisherBadgeVerified: {
        backgroundColor: '#ECFDF5',
        borderColor: '#A7F3D0',
    },
    publisherBadgeUnverified: {
        backgroundColor: '#FEF3C7',
        borderColor: '#F59E0B',
    },
    publisherBadgeText: {
        fontSize: 10,
        fontFamily: 'P600',
        color: Palette.primary.darkGreen,
    },
    publisherBadgeTextLandlord: {
        color: '#B45309',
    },
    publisherBadgeTextVerified: {
        color: '#059669',
    },
    publisherBadgeTextUnverified: {
        color: '#B45309',
    },
    pricePeriodText: {
        fontSize: 12,
        fontFamily: 'P500',
        color: Palette.neutrals.ash,
        marginTop: 2,
    },
    titlePriceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: SpacingScale.xs,
    },
    title: {
        ...Typography.h3,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        flex: 1,
        marginRight: SpacingScale.sm,
    },
    price: {
        ...Typography.h3,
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
        marginHorizontal: 10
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
    packageTotalRow: {
        borderTopWidth: 1,
        borderTopColor: Palette.primary.lightGreen,
        paddingTop: SpacingScale.sm,
        marginTop: SpacingScale.xs,
    },
    packageTotalLabel: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
    },
    packageTotalValue: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.primary.forestGreen,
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
    appliedButtonDisabled: {
        backgroundColor: '#E8F5E9',
        borderColor: Palette.semantic.successGreen,
        opacity: 0.9,
    },
    appliedButtonActive: {
        backgroundColor: '#E8F5E9',
        borderColor: Palette.semantic.successGreen,
        opacity: 1,
    },
    appliedButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    appliedButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.semantic.successGreen,
    },
    declinedButtonDisabled: {
        backgroundColor: '#FEE2E2',
        borderColor: Palette.semantic.error,
        opacity: 0.95,
    },
    declinedButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.semantic.error,
    },
    declinedNoticeBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        borderRadius: 12,
        padding: SpacingScale.md,
        marginHorizontal: SpacingScale.md,
        marginBottom: SpacingScale.md,
        gap: 10,
    },
    declinedNoticeTitle: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        color: Palette.semantic.error,
    },
    declinedNoticeText: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.charcoal,
        lineHeight: 16,
        marginTop: 2,
    },
    declinedNoticeAction: {
        backgroundColor: Palette.semantic.error,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    declinedNoticeActionText: {
        ...Typography.caption,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    appliedNoticeBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F0FDF4',
        borderWidth: 1,
        borderColor: '#BBF7D0',
        borderRadius: 12,
        padding: SpacingScale.md,
        marginHorizontal: SpacingScale.md,
        marginBottom: SpacingScale.md,
        gap: 10,
    },
    appliedNoticeTitle: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        color: Palette.primary.forestGreen,
    },
    appliedNoticeText: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.charcoal,
        lineHeight: 16,
        marginTop: 2,
    },
    appliedNoticeAction: {
        backgroundColor: Palette.primary.forestGreen,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    appliedNoticeActionText: {
        ...Typography.caption,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    withdrawnNoticeBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        padding: SpacingScale.md,
        marginHorizontal: SpacingScale.md,
        marginBottom: SpacingScale.md,
        gap: 10,
    },
    withdrawnNoticeTitle: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        color: Palette.neutrals.ink,
    },
    withdrawnNoticeText: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        lineHeight: 16,
        marginTop: 2,
    },
    contactLandlordButton: {
        flex: 1,
        marginLeft: SpacingScale.sm,
        backgroundColor: Palette.primary.darkGreen,
        paddingHorizontal: SpacingScale.md,
        height: 46,
        borderRadius: 12,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    contactLandlordButtonText: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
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
    heroImageTouchable: {
        width: '100%',
        height: '100%',
    },
    similarSection: {
        marginTop: SpacingScale.lg,
        paddingHorizontal: SpacingScale.md,
        marginBottom: SpacingScale.md,
    },
    similarHeaderRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: SpacingScale.sm,
    },
    similarSectionTitle: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        color: Palette.primary.darkGreen,
        fontSize: 14,
        letterSpacing: 0.5,
    },
    similarList: {
        gap: 12,
        paddingRight: SpacingScale.md,
    },
    similarCard: {
        width: 170,
        backgroundColor: Palette.neutrals.white,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        overflow: 'hidden',
        position: 'relative',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
    },
    similarImage: {
        width: '100%',
        height: 105,
    },
    similarImagePlaceholder: {
        backgroundColor: Palette.neutrals.cloud,
        alignItems: 'center',
        justifyContent: 'center',
    },
    boostedPill: {
        position: 'absolute',
        top: 6,
        left: 6,
        backgroundColor: 'rgba(16, 185, 129, 0.9)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    boostedPillText: {
        ...Typography.caption,
        fontFamily: 'P700',
        fontSize: 9,
        color: Palette.neutrals.white,
    },
    similarCardContent: {
        padding: 8,
    },
    similarPrice: {
        fontFamily: 'P700',
        fontSize: 13,
        color: Palette.primary.darkGreen,
    },
    similarTitle: {
        fontFamily: 'P600',
        fontSize: 11.5,
        color: Palette.neutrals.ink,
        marginTop: 2,
    },
    similarLocation: {
        fontFamily: 'P400',
        fontSize: 10.5,
        color: Palette.neutrals.ash,
        marginTop: 2,
    },
    fullscreenViewerContainer: {
        flex: 1,
        backgroundColor: '#000000',
    },
    fullscreenTopBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SpacingScale.md,
        paddingBottom: SpacingScale.sm,
        zIndex: 10,
    },
    fullscreenCounterBadge: {
        backgroundColor: 'rgba(255, 255, 255, 0.22)',
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 14,
    },
    fullscreenCounter: {
        fontFamily: 'P600',
        fontSize: 13,
        color: Palette.neutrals.white,
    },
    fullscreenCloseBtn: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: 'rgba(255, 255, 255, 0.22)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    fullscreenImageSlide: {
        width: Dimensions.get('window').width,
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullscreenImage: {
        width: '100%',
        height: '80%',
    },
    errorHeaderBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: SpacingScale.md,
        paddingVertical: SpacingScale.sm,
        backgroundColor: Palette.neutrals.offWhite,
        borderBottomWidth: 1,
        borderBottomColor: Palette.neutrals.border,
    },
    errorHeaderTitle: {
        ...Typography.h3,
        fontFamily: 'P700',
        color: Palette.neutrals.ink,
    },
    errorContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: SpacingScale.xl,
        backgroundColor: Palette.neutrals.offWhite,
        gap: SpacingScale.sm,
    },
    errorIconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Palette.neutrals.mist,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SpacingScale.xs,
    },
    errorTitle: {
        ...Typography.h2,
        fontFamily: 'P700',
        color: Palette.neutrals.ink,
        textAlign: 'center',
    },
    errorMessage: {
        ...Typography.bodyM,
        fontFamily: 'P400',
        color: Palette.neutrals.ash,
        textAlign: 'center',
        lineHeight: 20,
        marginBottom: SpacingScale.md,
    },
    errorActionsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SpacingScale.md,
    },
    errorRetryBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: Palette.primary.darkGreen,
        paddingHorizontal: SpacingScale.lg,
        paddingVertical: 12,
        borderRadius: 12,
    },
    errorRetryBtnText: {
        fontFamily: 'P600',
        fontSize: 14,
        color: Palette.neutrals.white,
    },
    errorBackBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: Palette.neutrals.white,
        paddingHorizontal: SpacingScale.lg,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Palette.primary.darkGreen,
    },
    errorBackBtnText: {
        fontFamily: 'P600',
        fontSize: 14,
        color: Palette.primary.darkGreen,
    },
});
