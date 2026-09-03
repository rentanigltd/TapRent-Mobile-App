import Ionicons from '@react-native-vector-icons/ionicons';
import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Dimensions,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const IMAGE_AREA_HEIGHT = SCREEN_HEIGHT * 0.5;
const BUBBLE_SIZE = SCREEN_WIDTH * 0.8;

type Badge = { icon: string; label: string };
type Slide = { image: any; title: string; description: string; badges?: Badge[] };

const SLIDES: Slide[] = [
    {
        image: require('../../../assets/onboarding/Onboard1.jpg'),
        title: 'Your Complete\nRental Hub',
        description: 'Everything you need to find, connect, and rent with confidence in one seamless platform.',
        badges: [
            { icon: 'home-outline', label: 'Verified\nListings' },
            { icon: 'shield-checkmark-outline', label: 'Secure\n& Safe' },
            { icon: 'people-outline', label: 'For\nEveryone' },
        ],
    },
    {
        image: require('../../../assets/onboarding/Onboard2.jpg'),
        title: 'Find the\nPerfect Match',
        description: 'Browse thousands of verified listings with smart search and filters that match your lifestyle and budget.',
    },
    {
        image: require('../../../assets/onboarding/Onboard3.jpg'),
        title: 'Connect with\nConfidence',
        description: 'Message, share, and schedule with landlords, agents, or tenants securely within the app.',
    },
    {
        image: require('../../../assets/onboarding/Onboard4.jpg'),
        title: 'Finalize with\nSecurity',
        description: 'Sign agreements and make payments securely. Your data and transactions are always protected.',
        badges: [
            { icon: 'document-text-outline', label: 'Legally\nBinding' },
            { icon: 'lock-closed-outline', label: 'Encrypted\nPayments' },
            { icon: 'shield-checkmark-outline', label: 'Your Data\nProtected' },
        ],
    },
];

// Isolated component so useAnimatedStyle respects Rules of Hooks
function Dot({ isActive }: { isActive: boolean }) {
    const style = useAnimatedStyle(() => ({
        width: withTiming(isActive ? 24 : 8, { duration: 250 }),
        backgroundColor: withTiming(isActive ? Palette.primary.darkGreen : '#CCCCCC', { duration: 250 }),
    }));
    return <Animated.View style={[styles.dot, style]} />;
}

export default function OnboardingScreen() {
    const router = useRouter();
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

    const translateX = useSharedValue(0);
    const contextX = useSharedValue(0);

    const isLastSlide = currentSlideIndex === SLIDES.length - 1;

    const handleNextSlide = () => {
        if (currentSlideIndex < SLIDES.length - 1) {
            const next = currentSlideIndex + 1;
            setCurrentSlideIndex(next);
            translateX.value = withSpring(-next * SCREEN_WIDTH, { damping: 200 });
        } else {
            router.push('/welcome');
        }
    };

    const handlePrevSlide = () => {
        if (currentSlideIndex > 0) {
            const prev = currentSlideIndex - 1;
            setCurrentSlideIndex(prev);
            translateX.value = withSpring(-prev * SCREEN_WIDTH, { damping: 200 });
        }
    };

    const panGesture = Gesture.Pan()
        .onStart(() => { contextX.value = translateX.value; })
        .onUpdate((e) => {
            const newX = contextX.value + e.translationX;
            const minX = -(SLIDES.length - 1) * SCREEN_WIDTH;
            const maxX = 0;
            translateX.value = newX > maxX
                ? maxX + (newX - maxX) * 0.2
                : newX < minX
                ? minX + (newX - minX) * 0.2
                : newX;
        })
        .onEnd((e) => {
            let targetIndex = currentSlideIndex;
            if (e.velocityX < -500 && currentSlideIndex < SLIDES.length - 1) {
                targetIndex = currentSlideIndex + 1;
            } else if (e.velocityX > 500 && currentSlideIndex > 0) {
                targetIndex = currentSlideIndex - 1;
            } else {
                targetIndex = Math.max(0, Math.min(SLIDES.length - 1, Math.round(-translateX.value / SCREEN_WIDTH)));
            }
            runOnJS(setCurrentSlideIndex)(targetIndex);
            translateX.value = withSpring(-targetIndex * SCREEN_WIDTH, { damping: 200 });
        });

    const animatedContainerStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    return (
        <GestureHandlerRootView style={styles.root}>
            {/* Header */}
            <View style={styles.header}>
                {currentSlideIndex > 0 ? (
                    <Pressable onPress={handlePrevSlide} style={styles.backBtn} hitSlop={12}>
                        <Ionicons name="chevron-back" size={22} color={Palette.primary.darkGreen} />
                    </Pressable>
                ) : (
                    <View style={styles.backBtn} />
                )}
            </View>

            {/* Carousel */}
            <GestureDetector gesture={panGesture}>
                <Animated.View style={[styles.carousel, animatedContainerStyle]}>
                    {SLIDES.map((slide, index) => (
                        <View key={index} style={styles.slide}>
                            {/* Illustration area */}
                            <View style={styles.imageArea}>
                                <View style={styles.bubble} />
                                <Image
                                    source={slide.image}
                                    style={styles.slideImage}
                                    resizeMode="contain"
                                />
                            </View>

                            {/* Text content */}
                            <View style={styles.content}>
                                <Text style={styles.title}>{slide.title}</Text>
                                <Text style={styles.description}>{slide.description}</Text>

                                {slide.badges && (
                                    <View style={styles.badgesRow}>
                                        {slide.badges.map((badge, i) => (
                                            <View key={i} style={styles.badge}>
                                                <View style={styles.badgeIconWrap}>
                                                    <Ionicons
                                                        name={badge.icon as any}
                                                        size={20}
                                                        color={Palette.primary.forestGreen}
                                                    />
                                                </View>
                                                <Text style={styles.badgeLabel}>{badge.label}</Text>
                                            </View>
                                        ))}
                                    </View>
                                )}
                            </View>
                        </View>
                    ))}
                </Animated.View>
            </GestureDetector>

            {/* Footer */}
            <View style={styles.footer}>
                {/* Pagination dots */}
                <View style={styles.pagination}>
                    {SLIDES.map((_, i) => (
                        <Dot key={i} isActive={currentSlideIndex === i} />
                    ))}
                </View>

                {/* Nav row */}
                <View style={styles.navRow}>
                    {/* Left spacer / back arrow */}
                    {currentSlideIndex > 0 ? (
                        <Pressable onPress={handlePrevSlide} hitSlop={12}>
                            <Ionicons name="chevron-back-outline" size={20} color={Palette.primary.darkGreen} />
                        </Pressable>
                    ) : (
                        <View style={{ width: 24 }} />
                    )}

                    {/* Next / Get Started */}
                    <Pressable
                        style={[styles.nextBtn, isLastSlide && styles.nextBtnFull]}
                        onPress={handleNextSlide}
                    >
                        <Text style={styles.nextBtnText}>
                            {isLastSlide ? 'Get Started' : 'Next'}
                        </Text>
                        {!isLastSlide && (
                            <Ionicons name="chevron-forward" size={16} color={Palette.neutrals.white} />
                        )}
                    </Pressable>
                </View>
            </View>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        height: 56,
        paddingHorizontal: SpacingScale.xl,
        justifyContent: 'center',
    },
    backBtn: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
    },
    carousel: {
        flexDirection: 'row',
        width: SCREEN_WIDTH * SLIDES.length,
    },
    slide: {
        width: SCREEN_WIDTH,
    },
    imageArea: {
        height: IMAGE_AREA_HEIGHT,
        alignItems: 'center',
        justifyContent: 'center',
    },
    bubble: {
        position: 'absolute',
        width: BUBBLE_SIZE,
        height: BUBBLE_SIZE,
        borderRadius: BUBBLE_SIZE / 2,
        backgroundColor: '#EEF3ED',
    },
    slideImage: {
        width: SCREEN_WIDTH * 0.78,
        height: IMAGE_AREA_HEIGHT * 0.88,
    },
    content: {
        paddingHorizontal: SpacingScale.xl,
        paddingTop: SpacingScale.lg,
    },
    title: {
        fontFamily: Typography.h1.fontFamily,
        fontSize: Typography.h1.fontSize,
        lineHeight: Typography.h1.lineHeight,
        color: '#1A1A1A',
        marginBottom: SpacingScale.sm,
    },
    description: {
        fontFamily: Typography.bodyM.fontFamily,
        fontSize: Typography.bodyM.fontSize,
        lineHeight: Typography.bodyM.lineHeight,
        color: '#666666',
    },
    badgesRow: {
        flexDirection: 'row',
        marginTop: SpacingScale.lg,
        gap: SpacingScale.md,
    },
    badge: {
        flex: 1,
        alignItems: 'center',
        gap: SpacingScale.xs,
    },
    badgeIconWrap: {
        width: 44,
        height: 44,
        borderRadius: BorderRadius.md,
        backgroundColor: '#EEF3ED',
        alignItems: 'center',
        justifyContent: 'center',
    },
    badgeLabel: {
        fontFamily: Typography.caption.fontFamily,
        fontSize: Typography.caption.fontSize,
        color: '#444444',
        textAlign: 'center',
    },
    footer: {
        paddingHorizontal: SpacingScale.xl,
        paddingBottom: SpacingScale['5xl'],
        paddingTop: SpacingScale.md,
        gap: SpacingScale.lg,
    },
    pagination: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    dot: {
        height: 8,
        borderRadius: BorderRadius.sm,
    },
    navRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    nextBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: Palette.primary.darkGreen,
        paddingHorizontal: SpacingScale.xl,
        paddingVertical: SpacingScale.md,
        borderRadius: BorderRadius.full,
    },
    nextBtnFull: {
        flex: 1,
        justifyContent: 'center',
    },
    nextBtnText: {
        fontFamily: Typography.bodyM.fontFamily,
        fontSize: Typography.bodyM.fontSize,
        color: '#FFFFFF',
        fontWeight: '600',
    },
});
