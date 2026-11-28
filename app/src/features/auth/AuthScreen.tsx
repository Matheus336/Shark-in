import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useAuth } from "./auth-context";

export default function AuthScreen() {
  const { signIn, signUp, isLoading } = useAuth();
  const [registering, setRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit() {
    setMessage("");
    if (!email.trim() || !password || (registering && !name.trim())) {
      setMessage(registering ? "Preencha seu nome, e-mail e senha." : "Preencha seu e-mail e senha.");
      return;
    }

    setBusy(true);
    try {
      const result = registering
        ? await signUp(email.trim(), password, name.trim())
        : await signIn(email.trim(), password);
      if (result.error) throw result.error;
      if (registering && !result.data.session) {
        setMessage("Cadastro criado. Confira seu e-mail para confirmar a conta.");
      }
    } catch (error) {
      setMessage(getAuthErrorMessage(error, registering ? "criar sua conta" : "entrar"));
    } finally {
      setBusy(false);
    }
  }

  if (isLoading) {
    return <View style={styles.loading}><ActivityIndicator color="#580848" /></View>;
  }

  return (
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <View style={styles.card}>
        <Text style={styles.brand}>Shark-In</Text>
        <Text style={styles.title}>{registering ? "Criar conta" : "Entrar"}</Text>
        <Text style={styles.subtitle}>Acesse sua comunidade e suas conexões.</Text>

        {registering && (
          <TextInput
            accessibilityLabel="Nome"
            value={name}
            onChangeText={setName}
            placeholder="Seu nome"
            autoCapitalize="words"
            returnKeyType="next"
            style={styles.input}
          />
        )}
        <TextInput
          accessibilityLabel="E-mail"
          value={email}
          onChangeText={setEmail}
          placeholder="E-mail"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          returnKeyType="next"
          style={styles.input}
        />
        <TextInput
          accessibilityLabel="Senha"
          value={password}
          onChangeText={setPassword}
          placeholder="Senha"
          secureTextEntry
          autoComplete={registering ? "new-password" : "current-password"}
          returnKeyType="done"
          onSubmitEditing={() => void submit()}
          style={styles.input}
        />

        {message !== "" && (
          <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>
        )}

        <Pressable
          accessibilityRole="button"
          onPress={() => void submit()}
          disabled={busy}
          style={[styles.primary, busy && styles.disabled]}
        >
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>{registering ? "Cadastrar" : "Entrar"}</Text>}
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={() => { setRegistering(!registering); setMessage(""); }}
          disabled={busy}
          style={styles.toggle}
        >
          <Text style={styles.toggleText}>
            {registering ? "Já tem conta? Entrar" : "Ainda não tem conta? Cadastre-se"}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function getAuthErrorMessage(error: unknown, action: string) {
  const details = error instanceof Error ? error.message : String(error);
  if (/database error saving new user/i.test(details)) {
    return "O Supabase não conseguiu criar o perfil da conta. Verifique se as migrações do projeto foram executadas no SQL Editor.";
  }
  if (/email not confirmed/i.test(details)) {
    return "Confirme seu e-mail antes de entrar. Verifique também a caixa de spam.";
  }
  return `Não foi possível ${action}: ${details}`;
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: "center", padding: 22, backgroundColor: "#faf8fa" },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#faf8fa" },
  card: { width: "100%", maxWidth: 480, alignSelf: "center", padding: 24, gap: 14, borderRadius: 20, backgroundColor: "#fff" },
  brand: { color: "#805477", fontWeight: "800", letterSpacing: 1 },
  title: { color: "#352331", fontSize: 28, fontWeight: "800" },
  subtitle: { color: "#766a75", marginBottom: 5 },
  input: { minHeight: 48, paddingHorizontal: 14, borderWidth: 1, borderColor: "#e7dfe6", borderRadius: 12, color: "#352331" },
  primary: { minHeight: 48, alignItems: "center", justifyContent: "center", borderRadius: 12, backgroundColor: "#580848" },
  primaryText: { color: "#fff", fontWeight: "700" },
  disabled: { opacity: 0.55 },
  toggle: { alignItems: "center", padding: 8 },
  toggleText: { color: "#805477", fontWeight: "600" },
  message: { color: "#9b4055", lineHeight: 19 },
});
