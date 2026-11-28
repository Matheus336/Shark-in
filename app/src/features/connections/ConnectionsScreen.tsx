import Ionicons from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/features/auth/auth-context";
import { getSupabaseClient } from "@/lib/supabase";

type Profile = { id: string; display_name: string; role: string; expertise: string[]; bio: string | null };

export default function ConnectionsScreen() {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const { width } = useWindowDimensions();
  useEffect(() => {
    let active = true;
    void getSupabaseClient().from("profiles").select("id, display_name, role, expertise, bio").neq("id", user?.id ?? "").order("created_at", { ascending: false })
      .then(({ data, error }) => { if (active) { if (error) console.warn("Falha ao carregar conexões:", error); else setProfiles((data ?? []) as Profile[]); setLoading(false); } });
    return () => { active = false; };
  }, [user?.id]);
  return <SafeAreaView style={styles.safe} edges={["right", "left", "bottom"]}>
    <ScrollView contentContainerStyle={[styles.page, width < 380 && styles.compact]}>
      <Text style={styles.title}>Conexões</Text>
      <Text style={styles.subtitle}>Pessoas da comunidade que podem contribuir com a próxima etapa do seu projeto.</Text>
      <Text style={styles.section}>Membros da comunidade</Text>
      {loading ? <ActivityIndicator color="#805477" /> : profiles.length === 0 ? <Text style={styles.subtitle}>Ainda não há outros perfis cadastrados.</Text> : profiles.map((profile, index) => {
        const initials = profile.display_name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();
        return <View key={profile.id} style={styles.card}>
          <View style={[styles.avatar, { backgroundColor: index % 2 ? "#dce7f3" : "#e9d8e8" }]}><Text style={styles.initials}>{initials}</Text></View>
          <View style={styles.copy}><Text style={styles.name}>{profile.display_name}</Text><Text style={styles.role}>{profile.role || "Membro"}</Text><Text style={styles.detail}>{profile.expertise?.join(" · ") || profile.bio || "Novo na comunidade"}</Text></View>
          <Ionicons name="people-outline" size={18} color="#8b5a81" />
        </View>;
      })}
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: "#faf8fa" }, page: { width: "100%", maxWidth: 860, alignSelf: "center", padding: 24, paddingBottom: 32, gap: 14 }, compact: { padding: 16, gap: 12 }, title: { color: "#352331", fontSize: 26, fontWeight: "800", marginTop: 8 }, subtitle: { color: "#766a75", fontSize: 14, lineHeight: 21 }, section: { marginTop: 12, color: "#352331", fontSize: 17, fontWeight: "700" }, card: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 16, backgroundColor: "#fff", borderWidth: 1, borderColor: "#f0e8ef" }, avatar: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center" }, initials: { color: "#54334f", fontWeight: "800" }, copy: { flex: 1, gap: 3 }, name: { color: "#382b37", fontSize: 15, fontWeight: "700" }, role: { color: "#6c5969", fontSize: 13 }, detail: { color: "#928491", fontSize: 11, lineHeight: 16 } });
