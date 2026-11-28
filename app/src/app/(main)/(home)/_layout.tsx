import { Stack } from "expo-router";

export default function HomeStackLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="notifications" dangerouslySingular />
      <Stack.Screen name="chat" dangerouslySingular />
      <Stack.Screen
        name="conversation/[id]"
        dangerouslySingular={(_name, params) => String(params.id)}
      />
    </Stack>
  );
}
