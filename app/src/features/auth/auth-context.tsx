import type { Session, User } from "@supabase/supabase-js";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";

import {
  getSupabaseClient,
  isSupabaseConfigured,
  supabase,
} from "@/lib/supabase";

type SupabaseAuth = ReturnType<typeof getSupabaseClient>["auth"];
type SignInResult = Awaited<ReturnType<SupabaseAuth["signInWithPassword"]>>;
type SignUpResult = Awaited<ReturnType<SupabaseAuth["signUp"]>>;
type SignOutResult = Awaited<ReturnType<SupabaseAuth["signOut"]>>;

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isConfigured: boolean;
  signIn: (email: string, password: string) => Promise<SignInResult>;
  signUp: (
    email: string,
    password: string,
    displayName: string,
  ) => Promise<SignUpResult>;
  updateAccount: (values: {
    displayName: string;
    email: string;
    password?: string;
  }) => Promise<void>;
  deleteAccount: () => Promise<void>;
  signOut: () => Promise<SignOutResult>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!supabase) return;

    let isMounted = true;
    let receivedAuthEvent = false;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      receivedAuthEvent = true;
      if (isMounted) {
        setSession(nextSession);
        setIsLoading(false);
      }
    });

    void supabase.auth
      .getSession()
      .then(({ data }) => {
        if (isMounted && !receivedAuthEvent) setSession(data.session);
      })
      .catch(() => {
        if (isMounted) setSession(null);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      user: session?.user ?? null,
      isLoading,
      isConfigured: isSupabaseConfigured,
      signIn: (email, password) =>
        getSupabaseClient().auth.signInWithPassword({ email, password }),
      signUp: (email, password, displayName) =>
        getSupabaseClient().auth.signUp({
          email,
          password,
          options: { data: { display_name: displayName } },
        }),
      updateAccount: async ({ displayName, email, password }) => {
        const client = getSupabaseClient();
        const { error: authError } = await client.auth.updateUser({
          email,
          ...(password ? { password } : {}),
          data: { display_name: displayName },
        });
        if (authError) throw authError;
        const {
          data: { user },
        } = await client.auth.getUser();
        if (user) {
          const { error } = await client
            .from("profiles")
            .update({ display_name: displayName })
            .eq("id", user.id);
          if (error) throw error;
        }
      },
      deleteAccount: async () => {
        const { error } = await getSupabaseClient().functions.invoke(
          "delete-account",
          { method: "POST" },
        );
        if (error) throw error;
        await getSupabaseClient().auth.signOut();
      },
      signOut: () => getSupabaseClient().auth.signOut(),
    }),
    [session, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider.");
  }

  return context;
}
