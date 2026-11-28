import { DefaultTheme, Stack, ThemeProvider, useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { NavigationBar } from "expo-navigation-bar";
import { StatusBar, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AnimatedSplashOverlay } from "@/components/animated-icon";
import { AuthProvider, useAuth } from "@/features/auth/auth-context";
import { FeedHeader } from "@/features/feed/components/FeedHeader";
import { FeedStateProvider, useFeed } from "@/features/feed/feed-context";
import { scrollFeedToTop } from "@/features/feed/feed-scroll";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <ThemeProvider value={DefaultTheme}>
      <AuthProvider>
        <FeedStateProvider>
          <RootNavigator />
        </FeedStateProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

function RootNavigator() {
  const { user } = useAuth();
  const router = useRouter();
  const feed = useFeed();

  function openHome() {
    router.navigate("/(main)/(home)");
    scrollFeedToTop();
  }

  return (
    <View style={styles.app}>
      <NavigationBar style="light" />
      <AnimatedSplashOverlay />
      {user && (
        <>
          <SafeAreaView style={styles.headerSafeArea} edges={["top", "right", "left"]}>
            <StatusBar barStyle="light-content" />
            <FeedHeader
              searchQuery={feed.searchQuery}
              onSearchChange={feed.setSearchQuery}
              onLogoPress={openHome}
              onNotificationsPress={() => router.navigate("/(main)/(home)/notifications")}
              onChatsPress={() => router.navigate("/(main)/(home)/chat")}
            />
          </SafeAreaView>
        </>
      )}
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={!user}>
          <Stack.Screen name="login" />
        </Stack.Protected>
        <Stack.Protected guard={!!user} redirectTo="/login">
          <Stack.Screen name="(main)" />
        </Stack.Protected>
      </Stack>
    </View>
  );
}

const styles = {
  app: { flex: 1, backgroundColor: "#fff" },
  headerSafeArea: { backgroundColor: "#580848" },
};
