import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BorderRadius, Palette, SpacingScale, Typography } from '@/constants/theme';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Dimensions, ImageBackground, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const SLIDES = [
    {
        image: require('../../../assets/onboarding/Onboard1.jpg'),
        title: 'Your Complete\nRental Hub',
        description: 'Everything you need to find, connect, and rent with confidence in one seamless platform.',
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
    },
];

export default function OnboardingScreen() {
    const router = useRouter();
    const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

    const translateX = useSharedValue(0);
    const contextX = useSharedValue(0);

    const handleNextSlide = () => {
        if (currentSlideIndex < SLIDES.length - 1) {
            const nextIndex = currentSlideIndex + 1;
            setCurrentSlideIndex(nextIndex);
            translateX.value = withSpring(-nextIndex * SCREEN_WIDTH, { damping: 200 });
        } else {
            router.push('/welcome');
        }
    };

    // Carousel swipe gestures
    const panGesture = Gesture.Pan()
        .onStart(() => {
            contextX.value = translateX.value;
        })
        .onUpdate((event) => {
            const newX = contextX.value + event.translationX;
            const minX = -(SLIDES.length - 1) * SCREEN_WIDTH;
            const maxX = 0;
            if (newX > maxX) {
                translateX.value = maxX + (newX - maxX) * 0.2;
            } else if (newX < minX) {
                translateX.value = minX + (newX - minX) * 0.2;
            } else {
                translateX.value = newX;
            }
        })
        .onEnd((event) => {
            const currentPos = translateX.value;
            const predictedIndex = Math.round(-currentPos / SCREEN_WIDTH);

            let targetIndex = currentSlideIndex;
            if (event.velocityX < -500 && currentSlideIndex < SLIDES.length - 1) {
                targetIndex = currentSlideIndex + 1;
            } else if (event.velocityX > 500 && currentSlideIndex > 0) {
                targetIndex = currentSlideIndex - 1;
            } else {
                targetIndex = Math.max(0, Math.min(SLIDES.length - 1, predictedIndex));
            }

            runOnJS(setCurrentSlideIndex)(targetIndex);
            translateX.value = withSpring(-targetIndex * SCREEN_WIDTH, { damping: 200 });
        });

    const animatedContainerStyle = useAnimatedStyle(() => {
        return {
            transform: [{ translateX: translateX.value }],
        };
    });

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <ThemedView style={styles.container}>
                <GestureDetector gesture={panGesture}>
                    <Animated.View style={[styles.carouselContainer, animatedContainerStyle]}>
                        {SLIDES.map((slide, index) => (
                            <View key={index} style={styles.slide}>
                                <ImageBackground
                                    source={slide.image}
                                    style={styles.backgroundImage}
                                    resizeMode="contain"
                                >
                                    <View style={styles.overlay} />

                                    <View style={styles.slideContent}>
                                        <ThemedText style={styles.title}>
                                            {slide.title}
                                        </ThemedText>
                                        <ThemedText style={styles.description}>
                                            {slide.description}
                                        </ThemedText>
                                    </View>
                                </ImageBackground>
                            </View>
                        ))}
                    </Animated.View>
                </GestureDetector>

                {/* Progress indicators and next button fixed at bottom overlay */}
                <View style={styles.footer}>
                    <View style={styles.pagination}>
                        {SLIDES.map((_, index) => {
                            const animatedDotStyle = useAnimatedStyle(() => {
                                const isActive = currentSlideIndex === index;
                                return {
                                    width: withTiming(isActive ? 24 : 8),
                                    opacity: withTiming(isActive ? 1 : 0.4),
                                    backgroundColor: Palette.neutrals.white,
                                };
                            });

                            return (
                                <Animated.View
                                    key={index}
                                    style={[styles.dot, animatedDotStyle]}
                                />
                            );
                        })}
                    </View>


                </View>
            </ThemedView>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Palette.neutrals.ink,
    },
    carouselContainer: {
        flex: 1,
        flexDirection: 'row',
        width: SCREEN_WIDTH * SLIDES.length,
    },
    slide: {
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
    },
    backgroundImage: {
        width: SCREEN_WIDTH,
        height: SCREEN_HEIGHT,
        justifyContent: 'flex-end',
        backgroundColor: '#E2E4E0',
    },
    overlay: {
        ...StyleSheet.absoluteFill,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
    },
    slideContent: {
        paddingHorizontal: SpacingScale.xl,
        paddingBottom: 160,
        alignItems: 'center',
    },
    title: {
        color: Palette.neutrals.white,
        fontFamily: Typography.h2.fontFamily,
        fontSize: Typography.h1.fontSize,
        lineHeight: Typography.h1.lineHeight,
        letterSpacing: Typography.h1.letterSpacing,
        textAlign: 'center',
        marginBottom: SpacingScale.sm,
    },
    description: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontFamily: Typography.bodyM.fontFamily,
        fontSize: Typography.bodyM.fontSize,
        lineHeight: Typography.bodyM.lineHeight,
        textAlign: 'center',
        paddingHorizontal: SpacingScale.sm,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        paddingHorizontal: SpacingScale.xl,
        paddingBottom: SpacingScale['5xl'],
        alignItems: 'center',
    },
    pagination: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SpacingScale.xl,
    },
    dot: {
        height: 8,
        borderRadius: BorderRadius.sm,
        marginHorizontal: 4,
    },
    nextBtnContainer: {
        width: '100%',
    },
});
