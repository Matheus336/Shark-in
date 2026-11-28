import { useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { SymbolView } from "expo-symbols";

import { AnimatedPressable } from "@/components/AnimatedPressable";

import { postCategories, postStages } from "../data/post-options";
import { SelectField } from "./SelectField";

type PostComposerProps = {
  draft: string;
  category: string;
  stage: string;
  imageUri: string | null;
  onDraftChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onStageChange: (value: string) => void;
  onPickImage: () => void;
  onPublish: () => void;
};

export function PostComposer({
  draft,
  category,
  stage,
  imageUri,
  onDraftChange,
  onCategoryChange,
  onStageChange,
  onPickImage,
  onPublish,
}: PostComposerProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { width } = useWindowDimensions();
  const compactLayout = width < 380;
  const canPublish = draft.trim().length > 0;

  return (
    <View style={[styles.container, compactLayout && styles.compactContainer]}>
      <View style={styles.messageRow}>
        <Image
          source={require("../../../../assets/shark-in/logo.png")}
          style={[styles.avatar, compactLayout && styles.compactAvatar]}
          accessibilityLabel="Seu perfil"
        />
        <TextInput
          style={[styles.messageInput, compactLayout && styles.compactMessageInput]}
          placeholder="Sua ideia aqui..."
          placeholderTextColor="#925c86"
          value={draft}
          onChangeText={onDraftChange}
          multiline
          accessibilityLabel="Escreva uma publicação"
        />
      </View>

      {isExpanded && (
        <View style={[styles.details, compactLayout && styles.compactDetails]}>
          <View style={styles.selectRow}>
            <SelectField
              label="Categoria"
              placeholder="Categoria"
              value={category}
              options={postCategories}
              onChange={onCategoryChange}
            />
            <SelectField
              label="Estágio"
              placeholder="Estágio"
              value={stage}
              options={postStages}
              onChange={onStageChange}
            />
          </View>
        </View>
      )}

      <View style={[styles.toolbar, compactLayout && styles.compactToolbar]}>
        <View style={styles.toolbarSpacer} />
        <AnimatedPressable
          onPress={onPickImage}
          accessibilityRole="button"
          accessibilityLabel="Adicionar imagem"
          hitSlop={8}
          style={styles.iconButton}
        >
          {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={styles.imageThumbnail}
            resizeMode="cover"
          />
          ) : (
            <SymbolView
              name={{ ios: "photo", android: "image", web: "image" }}
              size={22}
              tintColor="#9b638f"
            />
          )}
        </AnimatedPressable>
        <AnimatedPressable
          onPress={() => setIsExpanded((expanded) => !expanded)}
          accessibilityRole="button"
          accessibilityLabel={
            isExpanded ? "Ocultar detalhes" : "Mostrar detalhes"
          }
          hitSlop={8}
          style={styles.iconButton}
        >
          <SymbolView
            name={{
              ios: isExpanded ? "chevron.up" : "chevron.down",
              android: isExpanded ? "keyboard_arrow_up" : "keyboard_arrow_down",
              web: isExpanded ? "keyboard_arrow_up" : "keyboard_arrow_down",
            }}
            size={20}
            tintColor="#9b638f"
          />
        </AnimatedPressable>
        <AnimatedPressable
          style={[
            styles.publishButton,
            !canPublish && styles.publishButtonDisabled,
          ]}
          onPress={onPublish}
          disabled={!canPublish}
          accessibilityRole="button"
        >
          <Text style={styles.publishText}>Publicar</Text>
        </AnimatedPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    margin: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#f0e8ef",
    borderRadius: 16,
    backgroundColor: "#fff",
    shadowColor: "#281427",
    shadowOpacity: 0.05,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  compactContainer: { margin: 12, padding: 12 },
  messageRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, marginTop: 4 },
  compactAvatar: { width: 40, height: 40 },
  messageInput: {
    flex: 1,
    minHeight: 90,
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: "#fbfaf4",
    color: "#63335b",
    fontSize: 16,
    textAlignVertical: "top",
  },
  compactMessageInput: { minHeight: 72, paddingHorizontal: 12 },
  details: { gap: 14, paddingTop: 14, paddingLeft: 58 },
  compactDetails: { paddingLeft: 0 },
  selectRow: { flexDirection: "row", gap: 12 },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 16,
    paddingTop: 14,
    paddingLeft: 58,
  },
  compactToolbar: { paddingLeft: 0 },
  toolbarSpacer: { flex: 1 },
  iconButton: {
    minWidth: 24,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  imageThumbnail: { width: 30, height: 30, borderRadius: 6 },
  publishButton: {
    minWidth: 106,
    width: 106,
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: "#580848",
  },
  publishButtonDisabled: { opacity: 0.55 },
  publishText: { color: "#fff", fontWeight: "700" },
});
