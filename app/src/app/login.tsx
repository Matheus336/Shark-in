import { Redirect } from "expo-router";
import { useAuth } from "@/features/auth/auth-context";
import AuthScreen from "@/features/auth/AuthScreen";

export default function LoginRoute() {
  const { user, isLoading } = useAuth();
  if (!isLoading && user) return <Redirect href="/(main)/(home)" />;
  return <AuthScreen />;
}
