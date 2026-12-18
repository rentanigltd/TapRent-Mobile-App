import { ManageApplicationModal } from '@/components/property/details/ManageApplicationModal';
import { PropertySpecsRow } from '@/components/property/details/PropertySpecsRow';
import { RecommendInspectionModal } from '@/components/property/details/RecommendInspectionModal';
import { TenancyApplicationModal } from '@/components/property/details/TenancyApplicationModal';
import { ReviewList } from '@/components/review/ReviewList';
import { EmptyState } from '@/components/ui/empty-state';
import { PropertyDetailsSkeleton } from '@/components/ui/property-details-skeleton';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Palette, Radii, SpacingScale, Surface, TouchTarget, Typography } from '@/constants/theme';
import { usePropertyDetails } from '@/hooks/usePropertyDetails';
import { UserAvatar } from '@/utils/avatar';
import Ionicons from '@react-native-vector-icons/ionicons';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
    ActivityIndicator,
    Animated,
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
    useWindowDimensions,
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
        isPropertyError,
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
        isListingUnavailable,
        unavailableReason,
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
    const [heroImageError, setHeroImageError] = useState(false);
    const insets = useSafeAreaInsets();
    const { width: screenWidth } = useWindowDimensions();
    const topInset = insets.top > 0 ? insets.top + 8 : (Platform.OS === 'ios' ? 52 : 24);
    const bottomBarPadding = Math.max(insets.bottom, SpacingScale.md);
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
        property?.status === 'short_let' ||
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
                <ExpoStatusBar style="dark" />
                <ScreenHeader title="Listing Details" variant="light" onBack={() => router.back()} />
                <View style={styles.errorContainer}>
                    <EmptyState
                        variant={isPropertyError ? 'error' : 'empty'}
                        iconName={isPropertyError ? 'cloud-offline-outline' : 'home-outline'}
                        title={isPropertyError ? 'Unable to Load Listing' : 'Listing Not Found'}
                        subtitle={
                            isPropertyError
                                ? 'Check your internet connection and try again.'
                                : 'This property listing may have been removed or is no longer available.'
                        }
                        actionLabel="Retry"
                        onAction={() => refetchProperty()}
                    />
                    <TouchableOpacity
                        style={styles.errorBackBtn}
                        activeOpacity={0.8}
                        onPress={() => router.back()}
                        accessibilityRole="button"
                        accessibilityLabel="Go back"
                    >
                        <Text style={styles.errorBackBtnText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const cautionVal = formatFeeValue(
        (property as any).caution_fee ??
        (property as any).caution_deposit ??
        (property as any).price_breakdown?.caution_fee ??
        (property as any).details?.caution_fee
    );
    const legalVal = formatFeeValue(
        (property as any).legal_fee ??
        (property as any).agreement_fee ??
        (property as any).price_breakdown?.legal_fee ??
        (property as any).details?.legal_fee,
        (property as any).legal_fee_percent ??
        (property as any).price_breakdown?.legal_fee_percent ??
        (property as any).details?.legal_fee_percent
    );
    const agencyVal = formatFeeValue(
        (property as any).agency_fee ??
        (property as any).agent_fee ??
        (property as any).price_breakdown?.agency_fee ??
        (property as any).details?.agency_fee,
        (property as any).agency_fee_percent ??
        (property as any).price_breakdown?.agency_fee_percent ??
        (property as any).details?.agency_fee_percent
    );
    const utilityVal = formatFeeValue(
        (property as any).utility_cost ??
        (property as any).utility_levy_cost ??
        (property as any).levy_cost ??
        (property as any).price_breakdown?.utility_cost
    );
    const serviceChargeVal = formatFeeValue(
        (property as any).service_charge ??
        (property as any).price_breakdown?.service_charge ??
        (property as any).details?.service_charge
    );

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ExpoStatusBar style="dark" />
            <ScrollView
                contentContainerStyle={[
                    styles.scrollContent,
                    { paddingBottom: 108 + bottomBarPadding },
                ]}
                showsVerticalScrollIndicator={false}
            >
                {/* Hero Photography */}
                <View style={styles.imageContainer}>
                    {propertyImages.length > 0 && propertyImages[activeImageIndex] && !heroImageError ? (
                        <TouchableOpacity
                            activeOpacity={0.95}
                            onPress={() => setIsViewerVisible(true)}
                            style={styles.heroImageTouchable}
                            accessibilityRole="button"
                            accessibilityLabel={`View property photo ${activeImageIndex + 1} of ${propertyImages.length} full screen`}
                        >
                            <Image
                                source={{ uri: propertyImages[activeImageIndex] }}
                                style={styles.heroImage}
                                resizeMode="cover"
                                onError={() => setHeroImageError(true)}
                            />
                        </TouchableOpacity>
                    ) : (
                        <View style={styles.heroImagePlaceholder}>
                            <Ionicons name="home-outline" size={44} color={Palette.neutrals.silver} />
                            <Text style={styles.heroImagePlaceholderText}>Photo unavailable</Text>
                        </View>
                    )}

                    {/* Floating Top Controls (44x44 accessible targets) */}
                    <View style={styles.floatingActionBar}>
                        <TouchableOpacity
                            style={styles.iconCircleButton}
                            onPress={() => router.back()}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                            accessibilityLabel="Go back"
                        >
                            <Ionicons name="arrow-back" size={20} color={Palette.neutrals.ink} />
                        </TouchableOpacity>

                        <View style={styles.rightFloatingActions}>
                            <TouchableOpacity
                                style={styles.iconCircleButton}
                                onPress={handleShare}
                                activeOpacity={0.8}
                                accessibilityRole="button"
                                accessibilityLabel="Share listing"
                            >
                                <Ionicons name="share-social-outline" size={20} color={Palette.neutrals.ink} />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.iconCircleButton}
                                onPress={onFavPress}
                                activeOpacity={0.8}
                                accessibilityRole="button"
                                accessibilityLabel={
                                    property.isFavorite ? 'Remove from favorites' : 'Save to favorites'
                                }
                                accessibilityState={{ selected: Boolean(property.isFavorite) }}
                            >
                                <Animated.View style={{ transform: [{ scale: favScaleAnim }] }}>
                                    <Ionicons
                                        name={property.isFavorite ? 'heart' : 'heart-outline'}
                                        size={20}
                                        color={property.isFavorite ? Palette.semantic.error : Palette.neutrals.ink}
                                    />
                                </Animated.View>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {/* Minimal Bottom-Right Photo Counter */}
                    {propertyImages.length > 0 && (
                        <View style={styles.imageCountBadge}>
                            <Ionicons name="images-outline" size={12} color={Palette.neutrals.white} />
                            <Text style={styles.imageCountText}>
                                {activeImageIndex + 1}/{propertyImages.length}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Unobstructed Gallery Thumbnail Strip */}
                {propertyImages.length > 1 && (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={styles.thumbnailsStrip}
                        contentContainerStyle={styles.thumbnailsContent}
                    >
                        {propertyImages.map((img, idx) => (
                            <TouchableOpacity
                                key={idx}
                                activeOpacity={0.8}
                                onPress={() => {
                                    setHeroImageError(false);
                                    setActiveImageIndex(idx);
                                }}
                                style={[
                                    styles.thumbnailWrapper,
                                    activeImageIndex === idx && styles.thumbnailActive,
                                ]}
                                accessibilityRole="button"
                                accessibilityLabel={`Select photo ${idx + 1}`}
                                accessibilityState={{ selected: activeImageIndex === idx }}
                            >
                                <Image source={{ uri: img }} style={styles.thumbnailImage} />
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                )}

                {/* Main Info Section — Natural Continuation of Home PropertyCard */}
                <View style={styles.mainInfoSection}>
                    <View style={styles.tagRow}>
                        <View style={styles.categoryBadge}>
                            <Text style={styles.categoryBadgeText}>
                                {property.category || (isLand ? 'Land' : isCommercial ? 'Commercial' : 'Residential')}
                            </Text>
                        </View>
                        <View
                            style={[
                                styles.statusBadge,
                                isListingUnavailable
                                    ? styles.statusBadgeUnavailable
                                    : isForSale
                                        ? styles.statusBadgeSale
                                        : isShortLet
                                            ? styles.statusBadgeShortLet
                                            : null,
                            ]}
                        >
                            <Text
                                style={[
                                    styles.statusBadgeText,
                                    isListingUnavailable
                                        ? styles.statusBadgeTextUnavailable
                                        : isForSale
                                            ? styles.statusBadgeTextSale
                                            : isShortLet
                                                ? styles.statusBadgeTextShortLet
                                                : null,
                                ]}
                            >
                                {isListingUnavailable
                                    ? unavailableReason === 'sold'
                                        ? 'SOLD'
                                        : unavailableReason === 'rented'
                                            ? 'RENTED'
                                            : 'UNAVAILABLE'
                                    : isForSale ? 'FOR SALE' : isShortLet ? 'SHORT LET' : 'FOR RENT'}
                            </Text>
                        </View>
                        {typeof (property.available_units ?? (property.details as any)?.available_units) === 'number' &&
                            (property.available_units ?? (property.details as any)?.available_units) > 1 && (
                                <View
                                    style={{
                                        backgroundColor: '#ECFDF5',
                                        borderColor: '#A7F3D0',
                                        borderWidth: 1,
                                        paddingHorizontal: 8,
                                        paddingVertical: 3,
                                        borderRadius: 6,
                                    }}
                                >
                                    <Text
                                        style={{
                                            fontSize: 11,
                                            fontFamily: 'P600',
                                            color: Palette.primary.forestGreen,
                                        }}
                                    >
                                        {property.available_units ?? (property.details as any)?.available_units} units available
                                    </Text>
                                </View>
                            )}
                    </View>
                    {(Boolean(displayTimePosted) || Boolean(property.listing_id || property.id)) && (
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 4, marginBottom: 2 }}>
                            {Boolean(property.listing_id || property.id) && (
                                <Text
                                    selectable
                                    style={[
                                        styles.timeMetaText,
                                        {
                                            fontFamily: 'P600',
                                            color: Palette.primary.forestGreen,
                                            backgroundColor: Palette.primary.paleGreen,
                                            paddingHorizontal: 7,
                                            paddingVertical: 2,
                                            borderRadius: 5,
                                        },
                                    ]}
                                >
                                    ID: {property.listing_id || property.id}
                                </Text>
                            )}
                            {Boolean(displayTimePosted) && (
                                <Text style={styles.timeMetaText}>
                                    Posted {displayTimePosted}
                                </Text>
                            )}
                        </View>
                    )}

                    {/* Prominent Unobstructed Price Row */}
                    <View style={styles.priceRow}>
                        <Text
                            style={styles.price}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                            adjustsFontSizeToFit
                            minimumFontScale={0.85}
                        >
                            {property.price}
                        </Text>
                        {isShortLet || property.pricing_model === 'daily' ? (
                            <Text style={styles.pricePeriodText}>/ night</Text>
                        ) : property.pricing_model === 'monthly' ? (
                            <Text style={styles.pricePeriodText}>/ month</Text>
                        ) : property.pricing_model === 'quarterly' ? (
                            <Text style={styles.pricePeriodText}>/ 3 months</Text>
                        ) : property.pricing_model === 'biannual' ? (
                            <Text style={styles.pricePeriodText}>/ 6 months</Text>
                        ) : property.pricing_model === 'per_sqm_per_annum' ? (
                            <Text style={styles.pricePeriodText}>/ sqm / yr</Text>
                        ) : isRental ? (
                            <Text style={styles.pricePeriodText}>/ year</Text>
                        ) : null}
                    </View>

                    <Text style={styles.title}>{property.title}</Text>

                    <View style={styles.locationRow}>
                        <Ionicons name="location-outline" size={16} color={Palette.primary.forestGreen} />
                        <Text style={styles.locationText}>{property.location}</Text>
                    </View>
                    {Boolean((property as any).landmark) && (
                        <View style={[styles.locationRow, { marginTop: 4 }]}>
                            <Ionicons name="navigate-outline" size={15} color={Palette.neutrals.slate} />
                            <Text style={[styles.locationText, { color: Palette.neutrals.slate }]}>
                                Landmark: {(property as any).landmark}
                            </Text>
                        </View>
                    )}

                    {isListingUnavailable && (
                        <View
                            style={styles.unavailableBanner}
                            accessibilityRole="alert"
                        >
                            <Ionicons name="information-circle-outline" size={18} color={Palette.neutrals.charcoal} />
                            <Text style={styles.unavailableBannerText}>
                                {unavailableReason === 'sold'
                                    ? 'This property has been sold and is no longer accepting bookings or purchase inquiries.'
                                    : unavailableReason === 'rented'
                                        ? 'This property has been rented and is no longer accepting bookings or new applications.'
                                        : 'This listing is currently unavailable for new bookings, applications, or inquiries.'}
                            </Text>
                        </View>
                    )}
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
                                    <Ionicons name="checkmark-circle" size={15} color={Palette.primary.forestGreen} />
                                    <Text style={styles.amenityText}>{item}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Section 5: Complete Price & Fee Transparency */}
                <View style={styles.packageCard}>
                    <View style={styles.packageHeader}>
                        <Ionicons name="receipt-outline" size={18} color={Palette.primary.forestGreen} />
                        <Text style={styles.packageTitle}>Cost Breakdown</Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>
                            {property.status === 'for_sale'
                                ? 'Sale Price'
                                : property.pricing_model === 'daily' || isShortLet
                                    ? 'Daily Rate'
                                    : property.pricing_model === 'monthly'
                                        ? 'Monthly Rent'
                                        : property.pricing_model === 'quarterly'
                                            ? '3-Month Rent'
                                            : property.pricing_model === 'biannual'
                                                ? '6-Month Rent'
                                                : property.pricing_model === 'per_sqm_per_annum'
                                                    ? 'Rate Per Sqm / Annum'
                                                    : 'Annual Rent'}
                        </Text>
                        <Text style={styles.packageValue}>{property.price}</Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>
                            {property.listing_type === 'land' ? 'Survey / Demarcation Fee' : 'Caution Deposit'}
                        </Text>
                        <Text style={[styles.packageValue, cautionVal === 'Not specified' && styles.packageValueMuted]}>
                            {cautionVal}
                        </Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>
                            {property.listing_type === 'land' ? 'Deed / Legal Drafting' : 'Legal Fee'}
                        </Text>
                        <Text style={[styles.packageValue, legalVal === 'Not specified' && styles.packageValueMuted]}>
                            {legalVal}
                        </Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>Agency Fee</Text>
                        <Text style={[styles.packageValue, agencyVal === 'Not specified' && styles.packageValueMuted]}>
                            {agencyVal}
                        </Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>Utility / Levy Cost</Text>
                        <Text style={[styles.packageValue, utilityVal === 'Not specified' && styles.packageValueMuted]}>
                            {utilityVal}
                        </Text>
                    </View>
                    <View style={styles.packageRow}>
                        <Text style={styles.packageLabel}>Service Charge</Text>
                        <Text style={[styles.packageValue, serviceChargeVal === 'Not specified' && styles.packageValueMuted]}>
                            {serviceChargeVal}
                        </Text>
                    </View>
                    <View style={[styles.packageRow, !totalPackageFormatted && styles.packageRowLast]}>
                        <Text style={styles.packageLabel}>Inspection Fee</Text>
                        <Text style={styles.packageValue}>
                            {typeof property.inspection_fee === 'number' && property.inspection_fee > 0
                                ? `₦${property.inspection_fee.toLocaleString()}`
                                : 'Free'}
                        </Text>
                    </View>
                    {totalPackageFormatted ? (
                        <View style={styles.packageTotalRow}>
                            <Text style={styles.packageTotalLabel}>Total Package Price</Text>
                            <Text style={styles.packageTotalValue}>{totalPackageFormatted}</Text>
                        </View>
                    ) : null}
                </View>

                {/* Fee Safety Notice */}
                <View style={styles.disclaimerBox}>
                    <Ionicons name="shield-outline" size={18} color="#B45309" />
                    <Text style={styles.disclaimerText}>
                        <Text style={styles.disclaimerBold}>Safety reminder: </Text>
                        Do not pay unverified upfront fees. If a host or agent misleads you on total costs, report the listing to TAPRENT immediately.
                    </Text>
                </View>

                {/* Section 6: About this Property */}
                <View style={styles.sectionContainer}>
                    <Text style={styles.sectionTitle}>About this Property</Text>
                    <Text style={styles.descriptionText}>
                        {property.description && property.description.trim()
                            ? property.description
                            : 'No property description provided for this listing.'}
                    </Text>
                </View>

                {/* Section 6: Reviews & Ratings */}
                <View style={styles.sectionContainer}>
                    <ReviewList targetType="listing" targetId={property.id} />
                </View>

                {/* Section 7: Host / Publisher Details & Contact Actions */}
                <View style={styles.agentCard}>
                    <TouchableOpacity
                        style={styles.agentInfoRow}
                        onPress={handleOwnerPress}
                        activeOpacity={0.75}
                        accessibilityRole="button"
                        accessibilityLabel={`View profile for ${property.agentName}`}
                    >
                        <UserAvatar name={property.agentName} avatarUrl={property.agentAvatar} size={48} />
                        <View style={styles.agentDetails}>
                            <Text style={styles.agentName} numberOfLines={1}>
                                {property.agentName}
                            </Text>
                            <View style={styles.agentMetaRow}>
                                <Text style={styles.agentRole}>
                                    {isLandlord ? 'Direct Landlord' : 'Property Agent'}
                                </Text>
                                {isPublisherVerified && (
                                    <View style={styles.verifiedAccountBadge}>
                                        <Ionicons
                                            name="shield-checkmark"
                                            size={12}
                                            color={Palette.primary.forestGreen}
                                        />
                                        <Text style={styles.verifiedAccountText}>Verified Account</Text>
                                    </View>
                                )}
                            </View>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={Palette.neutrals.ash} />
                    </TouchableOpacity>

                    <View style={styles.agentActionsRow}>
                        <TouchableOpacity
                            style={styles.agentCallButton}
                            onPress={handleCallAgent}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                        >
                            <Ionicons name="call-outline" size={16} color={Palette.primary.forestGreen} />
                            <Text style={styles.agentCallText}>
                                {isLandlord ? 'Call Landlord' : 'Call Agent'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.agentMessageButton}
                            onPress={handleMessageAgent}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                        >
                            <Ionicons name="chatbubble-ellipses-outline" size={16} color={Palette.neutrals.white} />
                            <Text style={styles.agentMessageText}>
                                {isLandlord ? 'Message Landlord' : 'Message Agent'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Similar Listings Carousel */}
                {similarProperties && similarProperties.length > 0 && (
                    <View style={styles.similarSection}>
                        <Text style={styles.similarSectionTitle} accessibilityRole="header">
                            Similar Properties
                        </Text>
                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.similarList}
                        >
                            {similarProperties.map((item) => (
                                <TouchableOpacity
                                    key={item.id}
                                    style={styles.similarCard}
                                    activeOpacity={0.88}
                                    onPress={() => router.push({
                                        pathname: '/(app)/property/details',
                                        params: { id: item.id },
                                    })}
                                >
                                    {item.imageUrl || item.images?.[0] ? (
                                        <Image
                                            source={{ uri: item.imageUrl || item.images?.[0] }}
                                            style={styles.similarImage}
                                            resizeMode="cover"
                                        />
                                    ) : (
                                        <View style={[styles.similarImage, styles.similarImagePlaceholder]}>
                                            <Ionicons name="home-outline" size={26} color={Palette.neutrals.silver} />
                                        </View>
                                    )}
                                    {(item.is_sponsored || item.is_boosted) && (
                                        <View style={styles.boostedPill}>
                                            <Text style={styles.boostedPillText}>Sponsored</Text>
                                        </View>
                                    )}
                                    <View style={styles.similarCardContent}>
                                        <Text
                                            style={styles.similarPrice}
                                            numberOfLines={1}
                                            ellipsizeMode="tail"
                                            adjustsFontSizeToFit
                                            minimumFontScale={0.88}
                                        >
                                            {item.price}
                                        </Text>
                                        <Text style={styles.similarTitle} numberOfLines={2} ellipsizeMode="tail">
                                            {item.title}
                                        </Text>
                                        <Text style={styles.similarLocation} numberOfLines={1} ellipsizeMode="tail">
                                            {item.location}
                                        </Text>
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

            {/* Bottom Sticky Action Bar — Safe-Area Aware */}
            <View style={[styles.bottomBar, { paddingBottom: bottomBarPadding }]}>
                {isListingUnavailable ? (
                    <>
                        <View style={styles.unavailableBarInfo}>
                            <Ionicons name="ban-outline" size={17} color={Palette.neutrals.ash} />
                            <Text style={styles.unavailableBarText} numberOfLines={2}>
                                {unavailableReason === 'sold'
                                    ? 'Listing Sold'
                                    : unavailableReason === 'rented'
                                        ? 'Listing Rented'
                                        : 'Listing Unavailable'}
                            </Text>
                        </View>
                        {(hasApplied || isRejected || Boolean(existingApplication?.id)) && (
                            <TouchableOpacity
                                style={styles.manageHistoryButton}
                                onPress={() => setIsManageModalVisible(true)}
                                activeOpacity={0.85}
                                accessibilityRole="button"
                                accessibilityLabel="View your existing application"
                            >
                                <Text style={styles.manageHistoryButtonText}>View Application</Text>
                            </TouchableOpacity>
                        )}
                    </>
                ) : (
                    <>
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
                                accessibilityRole="button"
                            >
                                {isApplying || isCancellingApplication ? (
                                    <ActivityIndicator color={Palette.primary.forestGreen} size="small" />
                                ) : isRejected ? (
                                    <View style={styles.appliedButtonContent}>
                                        <Ionicons name="close-circle" size={16} color={Palette.semantic.error} />
                                        <Text style={styles.declinedButtonText} numberOfLines={1}>Declined</Text>
                                    </View>
                                ) : hasApplied ? (
                                    <View style={styles.appliedButtonContent}>
                                        <Ionicons name="checkmark-circle" size={16} color={Palette.primary.forestGreen} />
                                        <Text style={styles.appliedButtonText} numberOfLines={1}>
                                            {isAccepted ? 'Accepted' : 'Applied'}
                                        </Text>
                                        {!isAccepted && (
                                            <Ionicons
                                                name="chevron-down"
                                                size={14}
                                                color={Palette.primary.forestGreen}
                                            />
                                        )}
                                    </View>
                                ) : (
                                    <Text style={styles.applyButtonText} numberOfLines={1}>
                                        {isWithdrawn ? 'Re-apply' : 'Apply for Rent'}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        ) : isForSale ? (
                            <TouchableOpacity
                                style={styles.applyButton}
                                onPress={handleInquirePurchase}
                                activeOpacity={0.85}
                                accessibilityRole="button"
                            >
                                <Text style={styles.applyButtonText} numberOfLines={1}>Purchase Inquiry</Text>
                            </TouchableOpacity>
                        ) : null}

                        <TouchableOpacity
                            style={styles.bookButton}
                            onPress={handleBookInspection}
                            activeOpacity={0.85}
                            accessibilityRole="button"
                        >
                            <Ionicons name="calendar-outline" size={16} color={Palette.neutrals.white} />
                            <Text style={styles.bookButtonText} numberOfLines={1}>Book Inspection</Text>
                        </TouchableOpacity>
                    </>
                )}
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
                            accessibilityRole="button"
                            accessibilityLabel="Close full screen image viewer"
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
                            length: screenWidth,
                            offset: screenWidth * index,
                            index,
                        })}
                        showsHorizontalScrollIndicator={false}
                        onMomentumScrollEnd={(e) => {
                            const newIndex = Math.round(
                                e.nativeEvent.contentOffset.x / screenWidth
                            );
                            if (newIndex >= 0 && newIndex < propertyImages.length) {
                                setActiveImageIndex(newIndex);
                            }
                        }}
                        renderItem={({ item }) => (
                            <View style={[styles.fullscreenImageSlide, { width: screenWidth }]}>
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
        backgroundColor: Surface.card,
    },
    scrollContent: {
        backgroundColor: Surface.card,
    },
    imageContainer: {
        width: '100%',
        height: 290,
        position: 'relative',
        backgroundColor: Surface.subtle,
    },
    heroImageTouchable: {
        width: '100%',
        height: '100%',
    },
    heroImage: {
        width: '100%',
        height: '100%',
    },
    heroImagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: Surface.subtle,
        alignItems: 'center',
        justifyContent: 'center',
        gap: SpacingScale.xs,
    },
    heroImagePlaceholderText: {
        ...Typography.caption,
        fontFamily: 'P500',
        fontSize: 12,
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
        minWidth: TouchTarget.min,
        minHeight: TouchTarget.min,
        borderRadius: Radii.pill,
        backgroundColor: 'rgba(255, 255, 255, 0.94)',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.12,
        shadowRadius: 4,
        elevation: 2,
    },
    imageCountBadge: {
        position: 'absolute',
        bottom: SpacingScale.md,
        right: SpacingScale.md,
        backgroundColor: 'rgba(17, 24, 39, 0.72)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: Radii.sm,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    imageCountText: {
        ...Typography.caption,
        fontFamily: 'P600',
        fontSize: 11,
        color: Palette.neutrals.white,
    },
    thumbnailsStrip: {
        backgroundColor: Surface.card,
        borderBottomWidth: 1,
        borderBottomColor: Surface.hairline,
    },
    thumbnailsContent: {
        paddingHorizontal: SpacingScale.lg,
        paddingVertical: SpacingScale.sm,
        gap: SpacingScale.sm,
    },
    thumbnailWrapper: {
        width: 56,
        height: 44,
        borderRadius: Radii.sm,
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
        gap: SpacingScale.sm,
        marginBottom: SpacingScale.sm,
    },
    categoryBadge: {
        backgroundColor: Surface.subtle,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: Radii.sm,
        borderWidth: 1,
        borderColor: Surface.hairline,
    },
    categoryBadgeText: {
        ...Typography.caption,
        fontFamily: 'P600',
        color: Palette.neutrals.charcoal,
        fontSize: 11,
    },
    statusBadge: {
        backgroundColor: Surface.tint,
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: Radii.sm,
    },
    statusBadgeSale: {
        backgroundColor: '#FEF3C7',
    },
    statusBadgeShortLet: {
        backgroundColor: '#EFF6FF',
    },
    statusBadgeUnavailable: {
        backgroundColor: Surface.muted,
    },
    statusBadgeText: {
        fontSize: 10,
        fontFamily: 'P700',
        color: Palette.primary.forestGreen,
        letterSpacing: 0.3,
    },
    statusBadgeTextSale: {
        color: '#B45309',
    },
    statusBadgeTextShortLet: {
        color: '#1D4ED8',
    },
    statusBadgeTextUnavailable: {
        color: Palette.neutrals.charcoal,
    },
    unavailableBanner: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: SpacingScale.sm,
        backgroundColor: Surface.canvas,
        borderWidth: 1,
        borderColor: Surface.hairline,
        borderRadius: Radii.md,
        padding: SpacingScale.md,
        marginTop: SpacingScale.md,
    },
    unavailableBannerText: {
        ...Typography.caption,
        fontFamily: 'P500',
        fontSize: 13,
        lineHeight: 19,
        color: Palette.neutrals.charcoal,
        flex: 1,
    },
    timeMetaText: {
        ...Typography.caption,
        fontFamily: 'P400',
        fontSize: 12,
        color: Palette.neutrals.ash,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
        gap: 4,
        marginBottom: 6,
    },
    price: {
        ...Typography.h2,
        fontFamily: 'P700',
        fontSize: 24,
        lineHeight: 30,
        color: Palette.neutrals.ink,
        flexShrink: 1,
    },
    pricePeriodText: {
        fontSize: 13,
        fontFamily: 'P500',
        color: Palette.neutrals.ash,
        flexShrink: 0,
    },
    title: {
        ...Typography.h3,
        fontFamily: 'P700',
        fontSize: 19,
        lineHeight: 26,
        color: Palette.neutrals.ink,
        marginBottom: 6,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    locationText: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        fontSize: 14,
        lineHeight: 20,
        color: Palette.neutrals.ash,
        flex: 1,
    },
    sectionContainer: {
        paddingHorizontal: SpacingScale.lg,
        paddingTop: SpacingScale.md,
        marginBottom: SpacingScale.lg,
        borderTopWidth: 1,
        borderTopColor: Surface.hairline,
    },
    sectionTitle: {
        ...Typography.h4,
        fontFamily: 'P700',
        fontSize: 16,
        color: Palette.neutrals.ink,
        marginBottom: SpacingScale.sm,
    },
    descriptionText: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        fontSize: 14,
        color: Palette.neutrals.charcoal,
        lineHeight: 22,
    },
    amenitiesContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: SpacingScale.sm,
    },
    amenityChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: Surface.canvas,
        borderWidth: 1,
        borderColor: Surface.hairline,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: Radii.pill,
    },
    amenityText: {
        ...Typography.bodyS,
        fontFamily: 'P500',
        fontSize: 13,
        color: Palette.neutrals.ink,
    },
    packageCard: {
        marginHorizontal: SpacingScale.lg,
        backgroundColor: Surface.canvas,
        borderRadius: Radii.lg,
        padding: SpacingScale.md,
        borderWidth: 1,
        borderColor: Surface.hairline,
        marginBottom: SpacingScale.md,
    },
    packageHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SpacingScale.sm,
        marginBottom: SpacingScale.sm,
        paddingBottom: SpacingScale.sm,
        borderBottomWidth: 1,
        borderBottomColor: Surface.hairline,
    },
    packageTitle: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        fontSize: 15,
        color: Palette.neutrals.ink,
    },
    packageRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: Surface.hairline,
        gap: SpacingScale.sm,
    },
    packageRowLast: {
        borderBottomWidth: 0,
    },
    packageLabel: {
        ...Typography.bodyS,
        fontFamily: 'P400',
        fontSize: 13,
        color: Palette.neutrals.ash,
        flex: 1,
    },
    packageValue: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        fontSize: 13,
        color: Palette.neutrals.ink,
        textAlign: 'right',
    },
    packageValueMuted: {
        fontFamily: 'P400',
        color: Palette.neutrals.silver,
    },
    packageTotalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: Surface.tint,
        borderRadius: Radii.md,
        paddingHorizontal: SpacingScale.md,
        paddingVertical: 10,
        marginTop: SpacingScale.sm,
        gap: SpacingScale.sm,
    },
    packageTotalLabel: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        fontSize: 14,
        color: Palette.primary.darkGreen,
    },
    packageTotalValue: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        fontSize: 15,
        color: Palette.primary.forestGreen,
    },
    disclaimerBox: {
        marginHorizontal: SpacingScale.lg,
        backgroundColor: '#FFFBEB',
        borderRadius: Radii.md,
        padding: SpacingScale.md,
        flexDirection: 'row',
        gap: SpacingScale.sm,
        alignItems: 'flex-start',
        marginBottom: SpacingScale.lg,
        borderWidth: 1,
        borderColor: '#FDE68A',
    },
    disclaimerBold: {
        fontFamily: 'P700',
        color: '#92400E',
    },
    disclaimerText: {
        ...Typography.caption,
        fontFamily: 'P400',
        color: '#92400E',
        flex: 1,
        fontSize: 12,
        lineHeight: 18,
    },
    agentCard: {
        marginHorizontal: SpacingScale.lg,
        backgroundColor: Surface.card,
        borderRadius: Radii.lg,
        padding: SpacingScale.md,
        borderWidth: 1,
        borderColor: Surface.hairline,
        marginBottom: SpacingScale.lg,
        gap: SpacingScale.md,
    },
    agentInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SpacingScale.sm,
    },
    agentDetails: {
        flex: 1,
        minWidth: 0,
    },
    agentName: {
        ...Typography.bodyM,
        fontFamily: 'P700',
        fontSize: 16,
        color: Palette.neutrals.ink,
    },
    agentMetaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: SpacingScale.sm,
        marginTop: 3,
    },
    agentRole: {
        ...Typography.caption,
        fontFamily: 'P500',
        fontSize: 12,
        color: Palette.neutrals.ash,
    },
    verifiedAccountBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: Surface.tint,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: Radii.pill,
    },
    verifiedAccountText: {
        ...Typography.caption,
        fontFamily: 'P600',
        fontSize: 11,
        color: Palette.primary.forestGreen,
    },
    agentActionsRow: {
        flexDirection: 'row',
        gap: SpacingScale.sm,
    },
    agentCallButton: {
        flex: 1,
        minHeight: TouchTarget.min,
        borderRadius: Radii.md,
        backgroundColor: Surface.card,
        borderWidth: 1,
        borderColor: Palette.primary.forestGreen,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingHorizontal: SpacingScale.sm,
    },
    agentCallText: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        fontSize: 13,
        color: Palette.primary.forestGreen,
    },
    agentMessageButton: {
        flex: 1,
        minHeight: TouchTarget.min,
        borderRadius: Radii.md,
        backgroundColor: Palette.primary.forestGreen,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        paddingHorizontal: SpacingScale.sm,
    },
    agentMessageText: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        fontSize: 13,
        color: Palette.neutrals.white,
    },
    reportContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        minHeight: TouchTarget.min,
        paddingVertical: SpacingScale.sm,
        marginBottom: SpacingScale.md,
    },
    reportText: {
        ...Typography.caption,
        fontFamily: 'P500',
        fontSize: 13,
        color: Palette.neutrals.ash,
        textDecorationLine: 'underline',
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: Surface.card,
        borderTopWidth: 1,
        borderTopColor: Surface.hairline,
        flexDirection: 'row',
        alignItems: 'center',
        gap: SpacingScale.sm,
        paddingHorizontal: SpacingScale.md,
        paddingTop: 12,
    },
    applyButton: {
        flex: 1,
        backgroundColor: Surface.tint,
        paddingHorizontal: SpacingScale.md,
        minHeight: 48,
        borderRadius: Radii.md,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Palette.primary.forestGreen,
    },
    applyButtonText: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        fontSize: 14,
        color: Palette.primary.forestGreen,
    },
    appliedButtonActive: {
        backgroundColor: Surface.tint,
        borderColor: Palette.primary.forestGreen,
    },
    appliedButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
    },
    appliedButtonText: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        fontSize: 14,
        color: Palette.primary.forestGreen,
    },
    declinedButtonDisabled: {
        backgroundColor: '#FEF2F2',
        borderColor: Palette.semantic.error,
    },
    declinedButtonText: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        fontSize: 14,
        color: Palette.semantic.error,
    },
    declinedNoticeBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FEF2F2',
        borderWidth: 1,
        borderColor: '#FECACA',
        borderRadius: Radii.md,
        padding: SpacingScale.md,
        marginHorizontal: SpacingScale.lg,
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
        lineHeight: 17,
        marginTop: 2,
    },
    declinedNoticeAction: {
        backgroundColor: Palette.semantic.error,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: Radii.sm,
    },
    declinedNoticeActionText: {
        ...Typography.caption,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    appliedNoticeBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Surface.tint,
        borderWidth: 1,
        borderColor: Palette.primary.lightGreen,
        borderRadius: Radii.md,
        padding: SpacingScale.md,
        marginHorizontal: SpacingScale.lg,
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
        lineHeight: 17,
        marginTop: 2,
    },
    appliedNoticeAction: {
        backgroundColor: Palette.primary.forestGreen,
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: Radii.sm,
    },
    appliedNoticeActionText: {
        ...Typography.caption,
        fontFamily: 'P700',
        color: Palette.neutrals.white,
    },
    withdrawnNoticeBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Surface.canvas,
        borderWidth: 1,
        borderColor: Surface.hairline,
        borderRadius: Radii.md,
        padding: SpacingScale.md,
        marginHorizontal: SpacingScale.lg,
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
        lineHeight: 17,
        marginTop: 2,
    },
    bookButton: {
        flex: 1,
        backgroundColor: Palette.primary.forestGreen,
        paddingHorizontal: SpacingScale.md,
        minHeight: 48,
        borderRadius: Radii.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    bookButtonText: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        fontSize: 14,
        color: Palette.neutrals.white,
    },
    unavailableBarInfo: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: SpacingScale.sm,
        minHeight: 48,
        backgroundColor: Surface.subtle,
        borderRadius: Radii.md,
        paddingHorizontal: SpacingScale.md,
    },
    unavailableBarText: {
        ...Typography.bodyS,
        fontFamily: 'P600',
        fontSize: 14,
        color: Palette.neutrals.charcoal,
    },
    manageHistoryButton: {
        minHeight: 48,
        paddingHorizontal: SpacingScale.md,
        borderRadius: Radii.md,
        backgroundColor: Surface.tint,
        borderWidth: 1,
        borderColor: Palette.primary.forestGreen,
        alignItems: 'center',
        justifyContent: 'center',
    },
    manageHistoryButtonText: {
        ...Typography.bodyS,
        fontFamily: 'P700',
        fontSize: 13,
        color: Palette.primary.forestGreen,
    },
    similarSection: {
        paddingTop: SpacingScale.md,
        paddingHorizontal: SpacingScale.lg,
        marginBottom: SpacingScale.lg,
        borderTopWidth: 1,
        borderTopColor: Surface.hairline,
    },
    similarSectionTitle: {
        ...Typography.h4,
        fontFamily: 'P700',
        fontSize: 16,
        color: Palette.neutrals.ink,
        marginBottom: SpacingScale.sm,
    },
    similarList: {
        gap: 12,
        paddingRight: SpacingScale.md,
    },
    similarCard: {
        width: 220,
        backgroundColor: Surface.card,
        borderRadius: Radii.lg,
        borderWidth: 1,
        borderColor: Surface.hairline,
        overflow: 'hidden',
        position: 'relative',
    },
    similarImage: {
        width: '100%',
        height: 124,
        backgroundColor: Surface.subtle,
    },
    similarImagePlaceholder: {
        backgroundColor: Surface.subtle,
        alignItems: 'center',
        justifyContent: 'center',
    },
    boostedPill: {
        position: 'absolute',
        top: SpacingScale.sm,
        left: SpacingScale.sm,
        backgroundColor: 'rgba(23, 23, 23, 0.78)',
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: Radii.sm,
    },
    boostedPillText: {
        ...Typography.caption,
        fontFamily: 'P600',
        fontSize: 10,
        color: Palette.neutrals.white,
    },
    similarCardContent: {
        padding: 12,
        gap: 2,
    },
    similarPrice: {
        fontFamily: 'P700',
        fontSize: 15,
        color: Palette.neutrals.ink,
    },
    similarTitle: {
        fontFamily: 'P600',
        fontSize: 13,
        lineHeight: 18,
        minHeight: 36,
        color: Palette.neutrals.charcoal,
    },
    similarLocation: {
        fontFamily: 'P400',
        fontSize: 12,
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
        borderRadius: Radii.pill,
    },
    fullscreenCounter: {
        fontFamily: 'P600',
        fontSize: 13,
        color: Palette.neutrals.white,
    },
    fullscreenCloseBtn: {
        minWidth: TouchTarget.min,
        minHeight: TouchTarget.min,
        borderRadius: Radii.pill,
        backgroundColor: 'rgba(255, 255, 255, 0.22)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    fullscreenImageSlide: {
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullscreenImage: {
        width: '100%',
        height: '80%',
    },
    errorContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Surface.canvas,
        paddingBottom: SpacingScale.xl,
    },
    errorBackBtn: {
        paddingHorizontal: SpacingScale.lg,
        minHeight: TouchTarget.min,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: SpacingScale.xs,
    },
    errorBackBtnText: {
        fontFamily: 'P600',
        fontSize: 14,
        color: Palette.neutrals.ash,
    },
});
