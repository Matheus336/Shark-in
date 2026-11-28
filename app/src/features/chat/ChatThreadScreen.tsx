import Ionicons from "@react-native-vector-icons/ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/features/auth/auth-context";
import { getSupabaseClient } from "@/lib/supabase";
import { formatChatTime, getInitials, type ChatMessage } from "./chat-data";

export default function ChatThreadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [name, setName] = useState("Conversa");
  const [role, setRole] = useState("Membro da comunidade");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    const client = getSupabaseClient();
    const [{ data: members, error: memberError }, { data, error }] = await Promise.all([
      client.from("conversation_members").select("user_id, profiles!conversation_members_user_id_fkey(display_name, role)").eq("conversation_id", id),
      client.from("messages").select("id, content, created_at, sender_id").eq("conversation_id", id).order("created_at", { ascending: true }),
    ]);
    if (memberError) throw memberError;
    if (error) throw error;
    const other = (members ?? []).find((member: any) => member.user_id !== user?.id) as any;
    setName(other?.profiles?.display_name ?? "Conversa");
    setRole(other?.profiles?.role ?? "Membro da comunidade");
    setMessages((data ?? []).map((message: any) => ({ id: message.id, text: message.content, time: formatChatTime(message.created_at), mine: message.sender_id === user?.id })));
    const { error: readError } = await client.rpc("mark_conversation_read", { target_conversation_id: id });
    if (readError) throw readError;
  }, [id, user?.id]);
  useEffect(() => { void Promise.resolve().then(load).catch((error) => console.warn("Falha ao carregar mensagens:", error)).finally(() => setLoading(false)); }, [load]);
  async function sendMessage() {
    const content = draft.trim();
    if (!content || !user) return;
    const { error } = await getSupabaseClient().from("messages").insert({ conversation_id: id, sender_id: user.id, content });
    if (error) { console.warn("Falha ao enviar mensagem:", error); return; }
    setDraft("");
    await load();
  }
  return <SafeAreaView style={styles.safe} edges={["right", "left", "bottom"]}>
    <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={12}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar para conversas" onPress={() => router.back()} style={styles.back}><Ionicons name="arrow-back" size={22} color="#493b47" /></Pressable>
        <View style={styles.avatar}><Text style={styles.initials}>{getInitials(name)}</Text></View>
        <View style={styles.headerCopy}><Text numberOfLines={1} style={styles.name}>{name}</Text><Text style={styles.status}>{role}</Text></View>
      </View>
      {loading ? <ActivityIndicator style={{ flex: 1 }} color="#805477" /> : <FlatList data={messages} keyExtractor={(item) => item.id} contentContainerStyle={styles.messages} ListHeaderComponent={<Text style={styles.note}>Conversa da comunidade Shark-In</Text>} ListEmptyComponent={<Text style={styles.note}>Nenhuma mensagem ainda.</Text>} renderItem={({ item }) => <View style={[styles.messageRow, item.mine && styles.myRow]}><View style={[styles.bubble, item.mine ? styles.myBubble : styles.theirBubble]}><Text style={[styles.messageText, item.mine && styles.myText]}>{item.text}</Text><Text style={[styles.time, item.mine && styles.myTime]}>{item.time}</Text></View></View>} />}
      <View style={styles.composer}><TextInput accessibilityLabel="Escreva uma mensagem" value={draft} onChangeText={setDraft} placeholder="Escreva uma mensagem..." placeholderTextColor="#9b8d99" style={styles.input} multiline maxLength={1000} /><Pressable accessibilityRole="button" accessibilityLabel="Enviar mensagem" onPress={sendMessage} disabled={!draft.trim()} style={[styles.send, !draft.trim() && styles.disabled]}><Ionicons name="send" size={17} color="#fff" /></Pressable></View>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: "#faf8fa" }, keyboard: { flex: 1, backgroundColor: "#faf8fa" }, header: { minHeight: 68, flexDirection: "row", alignItems: "center", gap: 11, paddingHorizontal: 14, backgroundColor: "#fff", borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#e7dfe6" }, back: { width: 30 }, avatar: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 21, backgroundColor: "#ead8e8" }, initials: { color: "#54334f", fontSize: 13, fontWeight: "800" }, headerCopy: { flex: 1, gap: 3 }, name: { color: "#352b34", fontSize: 14, fontWeight: "700" }, status: { color: "#827481", fontSize: 11 }, messages: { flexGrow: 1, justifyContent: "flex-end", padding: 16, gap: 12 }, note: { alignSelf: "center", marginVertical: 8, color: "#9b8d99", fontSize: 11 }, messageRow: { alignItems: "flex-start" }, myRow: { alignItems: "flex-end" }, bubble: { maxWidth: "84%", paddingHorizontal: 13, paddingTop: 10, paddingBottom: 7, borderRadius: 17 }, theirBubble: { borderBottomLeftRadius: 5, backgroundColor: "#fff" }, myBubble: { borderBottomRightRadius: 5, backgroundColor: "#580848" }, messageText: { color: "#352b34", fontSize: 14, lineHeight: 20 }, myText: { color: "#fff" }, time: { alignSelf: "flex-end", marginTop: 4, color: "#9b8d99", fontSize: 10 }, myTime: { color: "#e2c9df" }, composer: { flexDirection: "row", alignItems: "flex-end", gap: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#fff", borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#e7dfe6" }, input: { flex: 1, maxHeight: 100, minHeight: 42, paddingHorizontal: 14, paddingTop: 11, paddingBottom: 9, borderRadius: 21, backgroundColor: "#f5f1f5", color: "#352b34", fontSize: 14 }, send: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: 20, backgroundColor: "#580848" }, disabled: { backgroundColor: "#bba8b7" } });
