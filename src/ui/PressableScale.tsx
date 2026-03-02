import React from 'react';
import { Pressable, type ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { motion } from './motion';

type Props = {
  onPress: () => void;
  style?: ViewStyle | ViewStyle[];
  disabled?: boolean;
  haptic?: 'light' | 'medium' | 'none';
  children: React.ReactNode;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PressableScale({
  onPress,
  style,
  disabled,
  haptic = 'light',
  children,
}: Props) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const doHaptic = () => {
    if (haptic === 'light') Haptics.selectionAsync();
    else if (haptic === 'medium') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  return (
    <AnimatedPressable
      onPressIn={() => {
        scale.value = withSpring(motion.pressScaleDown, motion.pressSpring);
        opacity.value = withTiming(0.92, { duration: 90 });
        if (haptic !== 'none') runOnJS(doHaptic)();
      }}
      onPressOut={() => {
        scale.value = withSpring(1, motion.pressSpring);
        opacity.value = withTiming(1, { duration: 120 });
      }}
      onPress={onPress}
      disabled={disabled}
      style={[animStyle, style]}
    >
      {children}
    </AnimatedPressable>
  );
}
