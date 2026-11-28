import Ionicons from "@react-native-vector-icons/ionicons";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const resources = [
  {
    icon: "bulb-outline" as const,
    type: "GUIA PRÁTICO",
    title: "Valide sua ideia de negócio",
    description:
      "Aprenda a testar hipóteses e conversar com seus primeiros clientes.",
    duration: "Leitura de 8 min",
  },
  {
    icon: "trending-up-outline" as const,
    type: "TRILHA",
    title: "Primeiros passos para captar investimento",
    description:
      "Organize seu pitch, conheça os tipos de investimento e prepare sua startup.",
    duration: "4 materiais",
  },
  {
    icon: "people-outline" as const,
    type: "MATERIAL",
    title: "Como encontrar seu primeiro mentor",
    description:
      "Dicas para identificar especialistas e aproveitar bem uma mentoria.",
    duration: "Leitura de 5 min",
  },
];

export default function ResourcesScreen() {
  const { width } = useWindowDimensions();
  const compact = width < 380;

  return (
    <SafeAreaView style={styles.screen} edges={["right", "left", "bottom"]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={[styles.page, compact && styles.compactPage]}>
          <View style={styles.heading}>
            <Text style={styles.title}>Guias e materiais</Text>
            <Text style={styles.subtitle}>
              Conteúdos para ajudar você a transformar ideias em projetos mais
              fortes.
            </Text>
          </View>
          <Text style={styles.sectionTitle}>Recomendados para você</Text>
          {resources.map((resource) => (
            <View key={resource.title} style={styles.resourceCard}>
              <View style={styles.resourceIcon}>
                <Ionicons name={resource.icon} size={22} color="#7d4673" />
              </View>
              <View style={styles.resourceCopy}>
                <Text style={styles.resourceType}>{resource.type}</Text>
                <Text style={styles.resourceTitle}>{resource.title}</Text>
                <Text style={styles.resourceDescription}>
                  {resource.description}
                </Text>
                <Text style={styles.resourceDuration}>{resource.duration}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#a88aa2" />
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#faf8fa" },
  scroll: { flex: 1, backgroundColor: "#faf8fa" },
  content: { paddingBottom: 28 },
  page: {
    width: "100%",
    maxWidth: 860,
    alignSelf: "center",
    padding: 24,
    gap: 18,
  },
  compactPage: { padding: 16, gap: 14 },
  heading: { gap: 6, paddingVertical: 8 },
  eyebrow: {
    color: "#9b6b91",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
  title: { color: "#352331", fontSize: 26, fontWeight: "800" },
  subtitle: { color: "#766a75", fontSize: 14, lineHeight: 21 },
  featured: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    padding: 20,
    borderRadius: 20,
    backgroundColor: "#580848",
  },
  featuredIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.16)",
  },
  featuredCopy: { flex: 1, gap: 4 },
  featuredEyebrow: {
    color: "#e3c9df",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  featuredTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  featuredText: { color: "#f0e4ee", fontSize: 13, lineHeight: 18 },
  sectionTitle: {
    marginTop: 6,
    color: "#352331",
    fontSize: 18,
    fontWeight: "700",
  },
  resourceCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#f0e8ef",
  },
  resourceIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f7eff6",
  },
  resourceCopy: { flex: 1, minWidth: 0, gap: 4 },
  resourceType: {
    color: "#9b6b91",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  resourceTitle: { color: "#382b37", fontSize: 15, fontWeight: "700" },
  resourceDescription: { color: "#766a75", fontSize: 13, lineHeight: 19 },
  resourceDuration: { marginTop: 3, color: "#8d7c8a", fontSize: 12 },
});
