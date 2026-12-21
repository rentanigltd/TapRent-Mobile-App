import { Palette } from '@/constants/theme';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useMemo } from 'react';
import { StyleSheet, Vibration, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    Extrapolation,
    interpolate,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
} from 'react-native-reanimated';

export interface SwipeableMessageRowProps {
    children: React.ReactNode;
    onSwipeReply: () => void;
    isSender?: boolean;
    disabled?: boolean;
}

const SWIPE_THRESHOLD = 50;
const MAX_SWIPE = 75;

export const SwipeableMessageRow: React.FC<SwipeableMessageRowProps> = ({
    children,
    onSwipeReply,
    isSender = false,
    disabled = false,
}) => {
    const translateX = useSharedValue(0);
    const hasTriggeredHaptic = useSharedValue(false);

    const triggerHaptic = () => {
        try {
            Vibration.vibrate(12);
        } catch {}
    };

    const panGesture = useMemo(
        () =>
            Gesture.Pan()
                .enabled(!disabled)
                .maxPointers(1)
                .activeOffsetX([24, 1000])
                .failOffsetY([-12, 12])
                .onUpdate((event) => {
                    if (event.translationX > 0) {
                        translateX.value = Math.min(event.translationX * 0.72, MAX_SWIPE);
                        if (translateX.value >= SWIPE_THRESHOLD && !hasTriggeredHaptic.value) {
                            hasTriggeredHaptic.value = true;
                            runOnJS(triggerHaptic)();
                        }
                    }
                })
                .onEnd(() => {
                    if (translateX.value >= SWIPE_THRESHOLD) {
                        runOnJS(onSwipeReply)();
                    }
                    translateX.value = withSpring(0, { damping: 18, stiffness: 220 });
                    hasTriggeredHaptic.value = false;
                }),
        [disabled, hasTriggeredHaptic, onSwipeReply, translateX]
    );

    const animatedBubbleStyle = useAnimatedStyle(() => ({
        transform: [{ translateX: translateX.value }],
    }));

    const animatedIconStyle = useAnimatedStyle(() => {
        const opacity = interpolate(
            translateX.value,
            [0, 15, SWIPE_THRESHOLD],
            [0, 0.4, 1],
            Extrapolation.CLAMP
        );
        const scale = interpolate(
            translateX.value,
            [0, 15, SWIPE_THRESHOLD],
            [0.2, 0.6, 1],
            Extrapolation.CLAMP
        );
        return {
            opacity,
            transform: [{ scale }],
        };
    });

    if (disabled) {
        return <View style={styles.container}>{children}</View>;
    }

    return (
        <View style={styles.container}>
            {/* The circular WhatsApp-style reply icon revealed behind the sliding bubble */}
            <Animated.View
                pointerEvents="none"
                style={[
                    styles.iconWrapper,
                    isSender ? styles.iconWrapperSender : styles.iconWrapperReceiver,
                    animatedIconStyle,
                ]}
            >
                <View style={styles.iconCircle}>
                    <Ionicons name="arrow-undo" size={15} color={Palette.primary.darkGreen} />
                </View>
            </Animated.View>

            <GestureDetector gesture={panGesture}>
                <Animated.View style={[styles.bubbleContentWrapper, animatedBubbleStyle]}>
                    {children}
                </Animated.View>
            </GestureDetector>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'relative',
    },
    bubbleContentWrapper: {
        zIndex: 1,
    },
    iconWrapper: {
        position: 'absolute',
        top: '50%',
        marginTop: -16,
        zIndex: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    iconWrapperReceiver: {
        left: 14,
    },
    iconWrapperSender: {
        left: 14,
    },
    iconCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#E7F3EF',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
});
