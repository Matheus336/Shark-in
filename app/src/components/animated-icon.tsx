import { Image } from "expo-image";
import * as SplashScreen from "expo-splash-screen";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, Keyframe } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

const SPLASH_DURATION = 600;

const splashKeyframe = new Keyframe({
  0: { transform: [{ scale: 1 }], opacity: 1 },
  20: { opacity: 1 },
  70: { opacity: 0, easing: Easing.elastic(0.7) },
  100: {
    opacity: 0,
    transform: [{ scale: 1 }],
    easing: Easing.elastic(0.7),
  },
});

export function AnimatedSplashOverlay() {
  const [isAnimating, setIsAnimating] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  const logo = (
    <Image
      source={require("@/assets/shark-in/logo.png")}
      style={styles.logo}
      contentFit="cover"
    />
  );

  if (isAnimating) {
    return (
      <Animated.View
        entering={splashKeyframe.duration(SPLASH_DURATION).withCallback((finished) => {
          "worklet";
          if (finished) scheduleOnRN(setIsVisible, false);
        })}
        style={styles.overlay}>
        {logo}
      </Animated.View>
    );
  }

  return (
    <View
      onLayout={() => {
        SplashScreen.hideAsync().finally(() => setIsAnimating(true));
      }}
      style={styles.overlay}>
      {logo}
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#580848",
    zIndex: 1000,
  },
  logo: { width: 84, height: 84, borderRadius: 20 },
});
