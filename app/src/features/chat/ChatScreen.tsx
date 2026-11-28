import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getSupabaseClient } from "@/lib/supabase";
import { useAuth } from "@/features/auth/auth-context";
import { getInitials, type Conversation } from "./chat-data";

export default function ChatScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [query, setQuery] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const { width } = useWindowDimensions();
  const load = useCallback(async () => {
    if (!user?.id) return;
    const { data, error } = await getSupabaseClient().from("conversation_members")
      .select("user_id, conversation_id, last_read_at, conversations(id, created_at, conversation_members(user_id, profiles!conversation_members_user_id_fkey(display_name, role)), messages(content, created_at, sender_id))")
      .eq("user_id", user.id)
      .order("joined_at", { ascending: false });
    if (error) throw error;
    const rows = (data ?? []) as any[];
    const sorted = rows.map((membership) => {
      const conversation = Array.isArray(membership.conversations) ? membership.conversations[0] : membership.conversations;
      const members = conversation?.conversation_members ?? [];
      const other = members.find((member: any) => member.user_id !== user?.id);
      const messages = [...(conversation?.messages ?? [])].sort((a: any, b: any) => a.created_at.localeCompare(b.created_at));
      const latest = messages[messages.length - 1];
      const unread = messages.filter((message: any) => message.sender_id !== membership.user_id && (!membership.last_read_at || message.created_at > membership.last_read_at)).length;
      const otherName = other?.profiles?.display_name ?? "Conversa";
      return {
        activity: latest?.created_at ?? conversation?.created_at ?? "",
        item: { id: conversation?.id ?? membership.conversation_id, name: otherName, subtitle: other?.profiles?.role ?? "Membro da comunidade", initials: getInitials(otherName), tint: "#ead8e8", online: false, unread, time: latest ? new Date(latest.created_at).toLocaleDateString("pt-BR") : "", preview: latest?.content ?? "Conversa iniciada" },
      };
    }).sort((first, second) => second.activity.localeCompare(first.activity));
    setConversations(sorted.map(({ item }) => item));
  }, [user]);
  useEffect(() => { void Promise.resolve().then(load).catch((error) => console.warn("Falha ao carregar conversas:", error)).finally(() => setLoading(false)); }, [load]);
  const filtered = useMemo(() => conversations.filter((item) => `${item.name} ${item.preview}`.toLowerCase().includes(query.trim().toLowerCase())), [conversations, query]);
  const unreadCount = conversations.filter((item) => item.unread > 0).length;
  async function markAllRead() {
    const client = getSupabaseClient();
    const results = await Promise.all(conversations.filter((item) => item.unread > 0).map((item) => client.rpc("mark_conversation_read", { target_conversation_id: item.id })));
    const failure = results.find((result) => result.error)?.error;
    if (failure) {
      console.warn("Falha ao marcar conversas como lidas:", failure);
      return;
    }
    await load();
  }
  return <SafeAreaView style={styles.safe} edges={["right", "left", "bottom"]}>
    <View style={styles.content}>
      <View style={[styles.heading, width < 380 && styles.compact]}><View style={{ flex: 1 }}><Text style={styles.title}>Mensagens</Text><Text style={styles.subtitle}>Continue as conversas que aproximam boas ideias.</Text></View></View>
      <View style={styles.search}><Ionicons name="search" size={18} color="#8b7d89" /><TextInput accessibilityLabel="Buscar conversas" value={query} onChangeText={setQuery} placeholder="Buscar conversas" placeholderTextColor="#958995" style={styles.input} /></View>
      {loading ? <ActivityIndicator style={{ marginTop: 24 }} color="#805477" /> : <FlatList data={filtered} keyExtractor={(item) => item.id} contentContainerStyle={styles.list} ListHeaderComponent={<View style={styles.listHeading}><Text style={styles.section}>Conversas</Text><Text style={styles.count}>{unreadCount}</Text><Pressable accessibilityRole="button" onPress={markAllRead} style={styles.mark}><Text style={styles.markText}>Marcar todas como lidas</Text></Pressable></View>} ListEmptyComponent={<View style={styles.empty}><Ionicons name="chatbubble-ellipses-outline" size={30} color="#a78fa2"/><Text style={styles.section}>Nenhuma conversa encontrada</Text><Text style={styles.subtitle}>Conversas aparecem quando uma conexão aceita seu pedido de Match.</Text></View>} renderItem={({ item }) => <Pressable accessibilityRole="button" onPress={() => router.navigate({ pathname: "/(main)/(home)/conversation/[id]", params: { id: item.id } })} style={styles.row}><View style={[styles.avatar, { backgroundColor: item.tint }]}><Text style={styles.initials}>{item.initials}</Text></View><View style={styles.copy}><View style={styles.nameRow}><Text numberOfLines={1} style={styles.name}>{item.name}</Text><Text style={styles.time}>{item.time}</Text></View><View style={styles.nameRow}><Text numberOfLines={1} style={[styles.preview, item.unread > 0 && styles.unread]}>{item.preview}</Text>{item.unread > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{item.unread}</Text></View>}</View></View><Ionicons name="chevron-forward" size={16} color="#b5a6b2"/></Pressable>} />}
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: "#faf8fa" }, content: { flex: 1, backgroundColor: "#faf8fa" }, heading: { paddingHorizontal: 22, paddingTop: 22, paddingBottom: 18 }, compact: { paddingHorizontal: 16, paddingTop: 18 }, title: { color: "#352331", fontSize: 22, fontWeight: "800" }, subtitle: { marginTop: 4, color: "#766a75", fontSize: 13, lineHeight: 19 }, search: { flexDirection: "row", alignItems: "center", gap: 9, marginHorizontal: 20, marginBottom: 18, paddingHorizontal: 13, height: 44, borderRadius: 14, backgroundColor: "#fff", borderWidth: 1, borderColor: "#f0e8ef" }, input: { flex: 1, color: "#352b34" }, list: { paddingHorizontal: 20, paddingBottom: 20 }, listHeading: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 8 }, section: { color: "#493b47", fontSize: 16, fontWeight: "700" }, count: { paddingHorizontal: 7, borderRadius: 8, color: "#805477", backgroundColor: "#f0e6ef", fontSize: 11, overflow: "hidden" }, mark: { marginLeft: "auto", minHeight: 44, justifyContent: "center" }, markText: { color: "#766a75", fontSize: 11, fontWeight: "700" }, row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 78, paddingVertical: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#e7dfe6" }, avatar: { width: 48, height: 48, alignItems: "center", justifyContent: "center", borderRadius: 24 }, initials: { color: "#54334f", fontSize: 14, fontWeight: "800" }, copy: { flex: 1, minWidth: 0, gap: 6 }, nameRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }, name: { flex: 1, color: "#352b34", fontSize: 14, fontWeight: "700" }, time: { color: "#9b8d99", fontSize: 11 }, preview: { flex: 1, color: "#867984", fontSize: 12 }, unread: { color: "#493b47", fontWeight: "600" }, badge: { minWidth: 19, height: 19, alignItems: "center", justifyContent: "center", borderRadius: 10, backgroundColor: "#580848" }, badgeText: { color: "#fff", fontSize: 10, fontWeight: "700" }, empty: { alignItems: "center", padding: 34, gap: 8 } });
