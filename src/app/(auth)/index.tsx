import SLIDES from "@/components/mock/onboarding/onboard-slice";
import { AppButton } from "@/components/ui/app-button";
import {
  Palette,
  Radii,
  SpacingScale,
  Surface,
  TouchTarget,
  Typography,
} from "@/constants/theme";
import {
  getOnboardingCompleted,
  setOnboardingCompleted,
} from "@/utils/onboardingStorage";
import { Redirect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

// Isolated component so useAnimatedStyle respects Rules of Hooks
function Dot({ isActive }: { isActive: boolean }) {
  const style = useAnimatedStyle(() => ({
    width: withTiming(isActive ? 24 : 8, { duration: 250 }),
    backgroundColor: withTiming(
      isActive ? Palette.primary.darkGreen : Palette.neutrals.fog,
      { duration: 250 },
    ),
  }));
  return <Animated.View style={[styles.dot, style]} />;
}

export default function OnboardingScreen() {
  const router = useRouter();
  const { width: screenWidth, height: screenHeight } = useWindowDimensions();
  const imageAreaHeight = Math.min(screenHeight * 0.42, 340);
  const bubbleSize = Math.min(screenWidth * 0.74, 290);

  const [isLoading, setIsLoading] = useState(true);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const isCompletingRef = useRef(false);

  const translateX = useSharedValue(0);
  const contextX = useSharedValue(0);

  useEffect(() => {
    let isMounted = true;
    async function checkStatus() {
      const completed = await getOnboardingCompleted();
      if (isMounted) {
        if (completed) {
          setHasCompleted(true);
        }
        setIsLoading(false);
      }
    }
    checkStatus();
    return () => {
      isMounted = false;
    };
  }, []);

  const isLastSlide = currentSlideIndex === SLIDES.length - 1;

  const handleGetStarted = async () => {
    if (isCompletingRef.current) return;
    isCompletingRef.current = true;
    setIsCompleting(true);
    try {
      await setOnboardingCompleted();
    } catch (error) {
      console.error("Error storing onboarding status:", error);
    }
    router.replace("/(auth)/welcome");
  };

  const handleNextSlide = async () => {
    if (isCompletingRef.current) return;
    if (currentSlideIndex < SLIDES.length - 1) {
      const next = currentSlideIndex + 1;
      setCurrentSlideIndex(next);
      translateX.value = withSpring(-next * screenWidth, { damping: 200 });
    } else {
      await handleGetStarted();
    }
  };

  const panGesture = Gesture.Pan()
    .onStart(() => {
      contextX.value = translateX.value;
    })
    .onUpdate((e) => {
      const newX = contextX.value + e.translationX;
      const minX = -(SLIDES.length - 1) * screenWidth;
      const maxX = 0;
      translateX.value =
        newX > maxX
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
        targetIndex = Math.max(
          0,
          Math.min(
            SLIDES.length - 1,
            Math.round(-translateX.value / screenWidth),
          ),
        );
      }
      runOnJS(setCurrentSlideIndex)(targetIndex);
      translateX.value = withSpring(-targetIndex * screenWidth, {
        damping: 200,
      });
    });

  const animatedContainerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  if (hasCompleted) {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar style="dark" />
        <ActivityIndicator size="large" color={Palette.primary.darkGreen} />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <StatusBar style="dark" />
      <SafeAreaView style={styles.safeArea}>
        {/* Top Utility Row: Skip on non-final slides */}
        <View style={styles.header}>
          {!isLastSlide ? (
            <TouchableOpacity
              style={styles.skipBtn}
              onPress={handleGetStarted}
              disabled={isCompleting}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Skip onboarding"
              accessibilityState={{ disabled: isCompleting }}
            >
              <Text style={styles.skipBtnText}>Skip</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.skipPlaceholder} />
          )}
        </View>

        {/* Carousel */}
        <GestureDetector gesture={panGesture}>
          <Animated.View
            style={[
              styles.carousel,
              { width: screenWidth * SLIDES.length },
              animatedContainerStyle,
            ]}
          >
            {SLIDES.map((slide, index) => (
              <View key={index} style={[styles.slide, { width: screenWidth }]}>
                {/* Illustration area */}
                <View style={[styles.imageArea, { height: imageAreaHeight }]}>
                  <View
                    style={[
                      styles.bubble,
                      {
                        width: bubbleSize,
                        height: bubbleSize,
                        borderRadius: bubbleSize / 2,
                      },
                    ]}
                  />
                  <Image
                    source={slide.image}
                    style={{
                      width: Math.min(screenWidth * 0.76, 300),
                      height: imageAreaHeight * 0.88,
                    }}
                    resizeMode="contain"
                  />
                </View>

                {/* Text content */}
                <View style={styles.content}>
                  <Text style={styles.title}>{slide.title}</Text>
                  <Text style={styles.description}>{slide.description}</Text>
                </View>
              </View>
            ))}
          </Animated.View>
        </GestureDetector>

        {/* Footer */}
        <View style={styles.footer}>
          {/* Pagination dots */}
          <View
            style={styles.pagination}
            accessibilityLabel={`Slide ${currentSlideIndex + 1} of ${SLIDES.length}`}
          >
            {SLIDES.map((_, i) => (
              <Dot key={i} isActive={currentSlideIndex === i} />
            ))}
          </View>

          {/* Primary Navigation Action */}
          <View style={styles.navRow}>
            {isLastSlide ? (
              <AppButton
                title="Get Started"
                onPress={handleGetStarted}
                loading={isCompleting}
                disabled={isCompleting}
              />
            ) : (
              <AppButton
                title="Next"
                onPress={handleNextSlide}
                disabled={isCompleting}
              />
            )}
          </View>
        </View>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Surface.canvas,
  },
  safeArea: {
    flex: 1,
    backgroundColor: Surface.canvas,
    justifyContent: "space-between",
  },
  header: {
    minHeight: TouchTarget.min + SpacingScale.sm,
    paddingHorizontal: SpacingScale.xl,
    paddingTop: SpacingScale.xs,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  skipBtn: {
    minWidth: TouchTarget.min,
    minHeight: TouchTarget.min,
    paddingHorizontal: SpacingScale.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  skipBtnText: {
    ...Typography.bodyM,
    fontFamily: "P600",
    color: Palette.neutrals.ash,
  },
  skipPlaceholder: {
    minHeight: TouchTarget.min,
  },
  carousel: {
    flexDirection: "row",
    flex: 1,
  },
  slide: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  imageArea: {
    alignItems: "center",
    justifyContent: "center",
  },
  bubble: {
    position: "absolute",
    backgroundColor: Surface.tint,
    borderWidth: 1,
    borderColor: Palette.primary.lightGreen,
  },
  content: {
    paddingHorizontal: SpacingScale.xl,
    paddingTop: SpacingScale.xl,
    alignItems: "center",
    maxWidth: 420,
  },
  title: {
    ...Typography.h1,
    fontFamily: "P700",
    color: Palette.neutrals.ink,
    marginBottom: SpacingScale.sm,
    textAlign: "center",
  },
  description: {
    ...Typography.bodyM,
    fontFamily: "P400",
    color: Palette.neutrals.ash,
    textAlign: "center",
  },
  footer: {
    paddingHorizontal: SpacingScale.xl,
    paddingBottom: SpacingScale.xl,
    paddingTop: SpacingScale.md,
    gap: SpacingScale.lg,
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  dot: {
    height: 8,
    borderRadius: Radii.pill,
  },
  navRow: {
    width: "100%",
    minHeight: 48,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Surface.canvas,
    justifyContent: "center",
    alignItems: "center",
  },
});
