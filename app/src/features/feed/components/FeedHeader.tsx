import {
  Image,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import { AnimatedPressable } from "@/components/AnimatedPressable";

type FeedHeaderProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onLogoPress: () => void;
  onNotificationsPress: () => void;
  onChatsPress: () => void;
};

export function FeedHeader({
  searchQuery,
  onSearchChange,
  onLogoPress,
  onNotificationsPress,
  onChatsPress,
}: FeedHeaderProps) {
  const { width } = useWindowDimensions();
  const compactLayout = width < 360;

  return (
    <View style={[styles.container, compactLayout && styles.compactContainer]}>
      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="Tela Inicial"
        hitSlop={8}
        onPress={onLogoPress}
      >
        <Image
          source={require("@/assets/shark-in/logo.png")}
          style={[styles.avatar, compactLayout && styles.compactAvatar]}
          resizeMode="contain"
        />
      </AnimatedPressable>
      <TextInput
        accessibilityLabel="Buscar"
        style={[styles.searchInput, compactLayout && styles.compactSearchInput]}
        placeholder="Buscar"
        placeholderTextColor="#777"
        value={searchQuery}
        onChangeText={onSearchChange}
        returnKeyType="search"
      />

      <AnimatedPressable
        onPress={onNotificationsPress}
        accessibilityRole="button"
        accessibilityLabel="Notificações"
        hitSlop={8}
      >
        <View style={[styles.icon, compactLayout && styles.compactIcon]}>
          <Ionicons name="notifications-outline" size={24} color="#fff" />
        </View>
      </AnimatedPressable>

      <AnimatedPressable
        accessibilityRole="button"
        accessibilityLabel="Chats"
        hitSlop={8}
        onPress={onChatsPress}
      >
        <View style={[styles.icon, compactLayout && styles.compactIcon]}>
          <Ionicons name="chatbubbles-outline" size={24} color="#fff" />
        </View>
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 58,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#580848",
    gap: 12,
  },
  compactContainer: { paddingHorizontal: 12, gap: 8 },
  searchInput: {
    height: 38,
    flex: 1,
    minWidth: 0,
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 14,
    color: "#111",
  },
  avatar: { width: 42, height: 42, borderRadius: 21 },
  compactAvatar: { width: 36, height: 36 },
  compactSearchInput: { paddingHorizontal: 10 },
  icon: {
    width: 42,
    height: 42,
    backgroundColor: "#580848",
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  compactIcon: { width: 36, height: 36 },
});
