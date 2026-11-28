import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getSupabaseClient } from "@/lib/supabase";

type Notice = { id: string; notification_type: "post_like" | "post_hype" | "match_request" | "message"; actor_id: string | null; read_at: string | null; created_at: string; match_request_id: string | null; conversation_id: string | null; actor?: { display_name: string } | null; match_request?: { id: string; requester_id: string; status: string; post?: { author_id: string } | null } | null };
const visual = { post_like: { icon: "heart" as const, color: "#e94d69", bg: "#fff0f2" }, post_hype: { icon: "flame" as const, color: "#db7e38", bg: "#fff3e8" }, match_request: { icon: "people" as const, color: "#805477", bg: "#f2e8f1" }, message: { icon: "chatbubble" as const, color: "#507a63", bg: "#eaf4ed" } };

export default function NotificationsScreen() {
  const router = useRouter();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const load = useCallback(async () => {
    const { data, error } = await getSupabaseClient().from("notifications").select("id, notification_type, actor_id, read_at, created_at, match_request_id, conversation_id, actor:profiles!notifications_actor_id_fkey(display_name), match_request:match_requests(id, requester_id, status, post:posts(author_id))").order("created_at", { ascending: false });
    if (error) throw error;
    setNotices((data ?? []) as unknown as Notice[]);
  }, []);
  useEffect(() => { void Promise.resolve().then(load).catch((error) => setErrorMessage(error.message)).finally(() => setLoading(false)); }, [load]);
  const unreadCount = notices.filter((notice) => !notice.read_at).length;
  async function markRead(id: string) {
    const { error } = await getSupabaseClient().from("notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
    if (error) setErrorMessage(error.message); else await load();
  }
  async function markAllRead() {
    const { error } = await getSupabaseClient().from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
    if (error) setErrorMessage(error.message); else await load();
  }
  async function answerMatch(notice: Notice, status: "accepted" | "declined") {
    if (!notice.match_request_id || !notice.match_request) return;
    const { error } = await getSupabaseClient().from("match_requests").update({ status, responded_at: new Date().toISOString() }).eq("id", notice.match_request_id);
    if (error) { setErrorMessage(error.message); return; }
    await markRead(notice.id);
    if (status === "accepted") {
      const { data, error: conversationError } = await getSupabaseClient().rpc("create_conversation", { participant_id: notice.match_request.requester_id });
      if (conversationError) setErrorMessage(conversationError.message);
      else if (data) router.navigate({ pathname: "/(main)/(home)/conversation/[id]", params: { id: data } });
    }
  }
  function description(notice: Notice) {
    const actor = notice.actor?.display_name ?? "Alguém";
    if (notice.notification_type === "post_like") return `${actor} curtiu sua publicação.`;
    if (notice.notification_type === "post_hype") return `${actor} deu Hype na sua publicação.`;
    if (notice.notification_type === "match_request") return `${actor} quer se conectar com você.`;
    return `${actor} enviou uma mensagem.`;
  }
  return <SafeAreaView style={styles.safe} edges={["right", "left", "bottom"]}><ScrollView contentContainerStyle={styles.content}>
    <View style={styles.heading}><View style={styles.titleRow}><Text style={styles.title}>Notificações</Text>{unreadCount > 0 && <Text style={styles.count}>{unreadCount}</Text>}</View><Pressable accessibilityRole="button" onPress={markAllRead} disabled={!unreadCount}><Text style={[styles.mark, !unreadCount && styles.disabled]}>Marcar todas como lidas</Text></Pressable></View>
    {errorMessage !== "" && <Text style={styles.error}>{errorMessage}</Text>}
    {loading ? <ActivityIndicator style={{ marginTop: 30 }} color="#805477" /> : notices.length === 0 ? <Text style={styles.empty}>Você ainda não tem notificações.</Text> : notices.map((notice) => { const style = visual[notice.notification_type]; const match = notice.match_request; return <Pressable key={notice.id} onPress={() => !notice.read_at && void markRead(notice.id)} style={[styles.card, notice.read_at && styles.read]}>
      <View style={[styles.icon, { backgroundColor: style.bg }]}><Ionicons name={style.icon} size={19} color={style.color} /></View>
      <View style={styles.copy}><View style={styles.titleRow}><Text style={styles.noticeTitle}>{description(notice)}</Text>{!notice.read_at && <View style={styles.dot} />}</View><Text style={styles.time}>{new Date(notice.created_at).toLocaleString("pt-BR")}</Text>
        {notice.notification_type === "match_request" && match?.status === "pending" && <View style={styles.actions}><Pressable onPress={() => void answerMatch(notice, "accepted")} style={styles.accept}><Text style={styles.acceptText}>Aceitar</Text></Pressable><Pressable onPress={() => void answerMatch(notice, "declined")} style={styles.decline}><Text style={styles.declineText}>Recusar</Text></Pressable></View>}
        {notice.notification_type === "match_request" && match?.status === "accepted" && <Text style={styles.accepted}>Conexão aceita.</Text>}
        {notice.notification_type === "message" && notice.conversation_id && <Pressable onPress={() => router.navigate({ pathname: "/(main)/(home)/conversation/[id]", params: { id: notice.conversation_id! } })}><Text style={styles.openChat}>Abrir conversa</Text></Pressable>}
      </View>
    </Pressable>; })}
  </ScrollView></SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: "#faf8fa" }, content: { flexGrow: 1, paddingBottom: 24 }, heading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingHorizontal: 22, paddingTop: 22, paddingBottom: 20 }, titleRow: { flexDirection: "row", alignItems: "center", gap: 9 }, title: { color: "#352331", fontSize: 22, fontWeight: "800" }, count: { minWidth: 22, paddingHorizontal: 5, borderRadius: 10, backgroundColor: "#e94d69", color: "#fff", fontSize: 11, textAlign: "center", overflow: "hidden" }, mark: { color: "#766a75", fontSize: 11, fontWeight: "700" }, disabled: { opacity: 0.4 }, card: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginHorizontal: 16, marginTop: 8, padding: 14, borderRadius: 16, backgroundColor: "#fff", borderWidth: 1, borderColor: "#f0e8ef" }, read: { backgroundColor: "#fcfbfc" }, icon: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: 13 }, copy: { flex: 1, minWidth: 0 }, noticeTitle: { flex: 1, color: "#382b37", fontSize: 13, lineHeight: 18, fontWeight: "700" }, dot: { width: 7, height: 7, marginTop: 5, borderRadius: 4, backgroundColor: "#9a4f8b" }, time: { marginTop: 7, color: "#a0929e", fontSize: 10 }, actions: { flexDirection: "row", gap: 8, marginTop: 12 }, accept: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10, backgroundColor: "#580848" }, acceptText: { color: "#fff", fontSize: 12, fontWeight: "700" }, decline: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10, backgroundColor: "#f4eef3" }, declineText: { color: "#6f576b", fontSize: 12, fontWeight: "600" }, accepted: { marginTop: 10, color: "#387d5b", fontSize: 12 }, openChat: { marginTop: 10, color: "#805477", fontWeight: "700" }, error: { marginHorizontal: 16, color: "#b64056" }, empty: { padding: 26, textAlign: "center", color: "#766a75" } });
