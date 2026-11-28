import { useState } from 'react';
import {
  Animated,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

type AnimatedPressableProps = Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
};

const AnimatedPressableBase = Animated.createAnimatedComponent(Pressable);

export function AnimatedPressable({
  onPressIn,
  onPressOut,
  style,
  ...props
}: AnimatedPressableProps) {
  const [scale] = useState(() => new Animated.Value(1));

  function animateTo(value: number) {
    Animated.spring(scale, {
      toValue: value,
      stiffness: 500,
      damping: 22,
      mass: 0.6,
      useNativeDriver: true,
    }).start();
  }

  return (
    <AnimatedPressableBase
      {...props}
      style={[style, { transform: [{ scale }] }]}
      onPressIn={(event) => {
        animateTo(0.96);
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animateTo(1);
        onPressOut?.(event);
      }}
    />
  );
}
