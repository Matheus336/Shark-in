import Ionicons from "@react-native-vector-icons/ionicons";
import { useEffect, useState } from "react";
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/features/auth/auth-context";
import { getSupabaseClient } from "@/lib/supabase";

export default function MenuScreen() {
  const { user, signOut, updateAccount, deleteAccount } = useAuth();
  const [displayName, setDisplayName] = useState(user?.user_metadata?.display_name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!user) return;
    void getSupabaseClient().from("profiles").select("display_name, role").eq("id", user.id).single()
      .then(({ data, error }) => { if (error) setMessage(error.message); else { setDisplayName(data.display_name); setRole(data.role ?? ""); } });
  }, [user]);

  async function saveProfile() {
    setBusy(true); setMessage("");
    try {
      await updateAccount({ displayName: displayName.trim(), email: email.trim(), password: password || undefined });
      const { error } = await getSupabaseClient().from("profiles").update({ role: role.trim() || "Empreendedor(a)" }).eq("id", user?.id);
      if (error) throw error;
      setPassword(""); setEditing(false); setMessage("Dados atualizados.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Não foi possível atualizar os dados."); }
    finally { setBusy(false); }
  }
  function confirmDelete() {
    Alert.alert("Excluir conta", "Essa ação remove sua conta e os dados associados. Deseja continuar?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => { void (async () => { setBusy(true); try { await deleteAccount(); } catch (error) { setMessage(error instanceof Error ? error.message : "Não foi possível excluir a conta."); } finally { setBusy(false); } })(); } },
    ]);
  }
  const options = [
    { title: "Editar usuário", description: "Atualize nome, e-mail, perfil ou senha", icon: "person-outline" as const, action: () => setEditing(true) },
    { title: "Configurações do app", description: "Preferências e informações do aplicativo", icon: "settings-outline" as const, action: () => setMessage("As configurações do aplicativo estarão disponíveis em breve.") },
    { title: "Sair", description: "Encerrar sua sessão", icon: "log-out-outline" as const, action: () => { void signOut(); } },
    { title: "Excluir usuário", description: "Excluir permanentemente sua conta", icon: "trash-outline" as const, action: confirmDelete, danger: true },
  ];
  return <SafeAreaView style={styles.safe} edges={["right", "left", "bottom"]}>
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.profile}><View style={styles.profileAvatar}><Ionicons name="person" size={26} color="#805477" /></View><View style={styles.copy}><Text style={styles.profileTitle}>{displayName || "Seu perfil"}</Text><Text style={styles.description}>{email}</Text></View></View>
      <Text style={styles.section}>Opções</Text><View style={styles.card}>{options.map((option, index) => <Pressable key={option.title} accessibilityRole="button" onPress={option.action} style={[styles.option, index < options.length - 1 && styles.border]}><View style={[styles.optionIcon, option.danger && styles.dangerBg]}><Ionicons name={option.icon} size={20} color={option.danger ? "#b64056" : "#805477"} /></View><View style={styles.copy}><Text style={[styles.optionTitle, option.danger && styles.dangerText]}>{option.title}</Text><Text style={styles.description}>{option.description}</Text></View><Ionicons name="chevron-forward" size={18} color="#aa9eaa" /></Pressable>)}</View>
      {message !== "" && <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>}
    </ScrollView>
    <Modal visible={editing} animationType="slide" transparent onRequestClose={() => setEditing(false)}><View style={styles.backdrop}><View style={styles.modal}><Text style={styles.modalTitle}>Editar usuário</Text><TextInput accessibilityLabel="Nome" value={displayName} onChangeText={setDisplayName} placeholder="Nome" style={styles.input} /><TextInput accessibilityLabel="E-mail" value={email} onChangeText={setEmail} placeholder="E-mail" autoCapitalize="none" keyboardType="email-address" style={styles.input} /><TextInput accessibilityLabel="Tipo de perfil" value={role} onChangeText={setRole} placeholder="Tipo de perfil" style={styles.input} /><TextInput accessibilityLabel="Nova senha opcional" value={password} onChangeText={setPassword} placeholder="Nova senha (opcional)" secureTextEntry style={styles.input} /><View style={styles.buttons}><Pressable onPress={() => setEditing(false)} style={styles.cancel}><Text style={styles.cancelText}>Cancelar</Text></Pressable><Pressable disabled={busy || !displayName.trim() || !email.trim()} onPress={() => void saveProfile()} style={styles.save}><Text style={styles.saveText}>{busy ? "Salvando..." : "Salvar"}</Text></Pressable></View><Text style={styles.hint}>A alteração do e-mail pode exigir confirmação por e-mail.</Text></View></View></Modal>
  </SafeAreaView>;
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: "#faf8fa" }, content: { flexGrow: 1, paddingHorizontal: 20, paddingBottom: 28, paddingTop: 20 }, profile: { flexDirection: "row", alignItems: "center", gap: 14, padding: 16, borderRadius: 18, backgroundColor: "#f0e6ef" }, profileAvatar: { width: 52, height: 52, alignItems: "center", justifyContent: "center", borderRadius: 26, backgroundColor: "#fff" }, copy: { flex: 1 }, profileTitle: { color: "#493b47", fontSize: 15, fontWeight: "700" }, description: { marginTop: 3, color: "#827481", fontSize: 11 }, section: { marginTop: 26, marginBottom: 10, color: "#493b47", fontSize: 16, fontWeight: "700" }, card: { overflow: "hidden", borderRadius: 16, borderWidth: 1, borderColor: "#f0e8ef", backgroundColor: "#fff" }, option: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 14, paddingVertical: 12 }, border: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#e7dfe6" }, optionIcon: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: "#f5eef5" }, dangerBg: { backgroundColor: "#fff0f2" }, optionTitle: { color: "#382b37", fontSize: 14, fontWeight: "700" }, dangerText: { color: "#b64056" }, message: { marginTop: 16, padding: 14, borderRadius: 12, backgroundColor: "#f0e6ef", color: "#493b47", fontSize: 12, lineHeight: 18 }, backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(24,12,22,.45)" }, modal: { width: "100%", maxWidth: 540, alignSelf: "center", gap: 12, padding: 22, paddingBottom: 30, borderTopLeftRadius: 22, borderTopRightRadius: 22, backgroundColor: "#fff" }, modalTitle: { color: "#352331", fontSize: 21, fontWeight: "800", marginBottom: 4 }, input: { minHeight: 46, paddingHorizontal: 13, borderWidth: 1, borderColor: "#e7dfe6", borderRadius: 11, color: "#352331" }, buttons: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 4 }, cancel: { padding: 13 }, cancelText: { color: "#805477", fontWeight: "700" }, save: { paddingHorizontal: 20, paddingVertical: 13, borderRadius: 11, backgroundColor: "#580848" }, saveText: { color: "#fff", fontWeight: "700" }, hint: { color: "#827481", fontSize: 11 } });
