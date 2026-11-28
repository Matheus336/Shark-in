import {
  Image,
  Alert,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";

import { AnimatedPressable } from "@/components/AnimatedPressable";
import type { FeedPost } from "../types/feed-post";

type FeedPostCardProps = {
  post: FeedPost;
  onLike: (postId: string) => void;
  onHype: (postId: string) => void;
  onSave: (postId: string) => void;
  onMatch: (postId: string) => void;
  onDelete: (postId: string) => Promise<void>;
};

export function FeedPostCard({
  post,
  onLike,
  onHype,
  onSave,
  onMatch,
  onDelete,
}: FeedPostCardProps) {
  const { width } = useWindowDimensions();
  const compactLayout = width < 380;
  const horizontalPadding = compactLayout ? 12 : 16;
  const imageWidth = Math.max(Math.min(width, 860) - horizontalPadding * 2, 1);
  const imageHeight = Math.min(
    imageWidth / (post.imageAspectRatio ?? 4 / 3),
    420,
  );
  const matchPending = post.matchRequest?.status === 'pending';
  const matchAccepted = post.matchRequest?.status === 'accepted';
  const matchDisabled = Boolean(post.isMine || matchPending || matchAccepted);

  function confirmDelete() {
    const removePost = () => {
      void onDelete(post.id).catch((error: unknown) => {
        const message = error instanceof Error ? error.message : 'Tente novamente.';
        if (Platform.OS === 'web') window.alert(`Não foi possível excluir a publicação. ${message}`);
        else Alert.alert('Erro ao excluir', `Não foi possível excluir a publicação. ${message}`);
      });
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Deseja excluir esta publicação? Essa ação não pode ser desfeita.')) removePost();
      return;
    }

    Alert.alert('Excluir publicação', 'Essa ação não pode ser desfeita.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: removePost },
    ]);
  }

  return (
    <View
      style={[
        styles.container,
        compactLayout && styles.compactContainer,
      ]}>
      <View style={styles.authorRow}>
        <Image
          source={post.avatar}
          style={styles.avatar}
          accessibilityLabel={`Foto de ${post.author}`}
        />
        <View style={styles.authorDetails}>
          <Text style={styles.author} numberOfLines={1} ellipsizeMode="tail">
            {post.author}
          </Text>
          <Text style={styles.timestamp} numberOfLines={1}>
            {post.publishedAt}
          </Text>
        </View>
        <AnimatedPressable
          style={styles.saveButton}
          accessibilityRole="button"
          accessibilityLabel={post.isSaved ? "Remover dos salvos" : "Salvar publicação"}
          accessibilityState={{ selected: Boolean(post.isSaved) }}
          onPress={() => onSave(post.id)}
          hitSlop={8}
        >
          <Ionicons
            name={post.isSaved ? "bookmark" : "bookmark-outline"}
            size={22}
            color={post.isSaved ? "#580848" : "#444"}
          />
        </AnimatedPressable>
        {post.isMine && (
          <AnimatedPressable
            style={styles.saveButton}
            accessibilityRole="button"
            accessibilityLabel="Excluir publicação"
            onPress={confirmDelete}
            hitSlop={8}
          >
            <Ionicons name="trash-outline" size={21} color="#a32938" />
          </AnimatedPressable>
        )}
      </View>

      <Text style={styles.postText}>{post.text}</Text>

      {(post.category || post.stage) && (
        <View style={styles.metadata}>
          {post.category && (
            <Text style={styles.metadataTag}>{post.category}</Text>
          )}
          {post.stage && <Text style={styles.metadataTag}>{post.stage}</Text>}
        </View>
      )}

      {post.image && (
        <Image
          source={post.image}
          style={[styles.postImage, { height: imageHeight }]}
          resizeMode="contain"
          accessibilityLabel={`Imagem da publicação de ${post.author}`}
        />
      )}
      <View style={styles.actions}>
        <AnimatedPressable
          style={styles.actionButton}
          accessibilityRole="button"
          accessibilityLabel="Curtir publicação"
          accessibilityState={{ selected: Boolean(post.isLiked) }}
          onPress={() => onLike(post.id)}
          hitSlop={8}
        >
          <Ionicons
            name={post.isLiked ? "heart" : "heart-outline"}
            size={18}
            color={post.isLiked ? "#e53935" : "#555"}
          />
          <Text style={styles.action}>Like</Text>
        </AnimatedPressable>
        <AnimatedPressable
          style={styles.actionButton}
          accessibilityRole="button"
          accessibilityLabel="Hypar publicação"
          accessibilityState={{ selected: Boolean(post.isHyped) }}
          onPress={() => onHype(post.id)}
          hitSlop={8}
        >
          <Ionicons
            name={post.isHyped ? "flame" : "flame-outline"}
            size={18}
            color={post.isHyped ? "#f4511e" : "#555"}
          />
          <Text style={styles.action}>Hype</Text>
        </AnimatedPressable>
        <AnimatedPressable
          style={styles.actionButton}
          accessibilityRole="button"
          accessibilityLabel="Dar match na publicação"
          accessibilityState={{ selected: matchPending || matchAccepted, disabled: matchDisabled }}
          onPress={() => onMatch(post.id)}
          disabled={matchDisabled}
          hitSlop={8}
        >
          <Ionicons
            name={
              post.isMine
                ? "person-circle-outline"
                : matchAccepted
                  ? "checkmark-circle"
                  : matchPending
                    ? "time-outline"
                    : "rocket-outline"
            }
            size={18}
            color={matchAccepted ? "#388e3c" : matchPending ? "#9b8798" : "#555"}
          />
          <Text style={styles.action}>
            {post.isMine ? "Sua publicação" : matchAccepted ? "Conectado" : matchPending ? "Pendente" : "Match"}
          </Text>
        </AnimatedPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e5e5",
    backgroundColor: "#fff",
  },
  compactContainer: { padding: 12 },
  authorRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, marginRight: 10 },
  authorDetails: { flex: 1, minWidth: 0 },
  author: { color: "#171717", fontWeight: "700", fontSize: 16 },
  timestamp: { color: "#777", fontSize: 13, marginTop: 2 },
  saveButton: {
    marginLeft: "auto",
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  postText: { color: "#222", fontSize: 15, lineHeight: 22, marginBottom: 10 },
  metadata: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 10,
  },
  metadataTag: {
    overflow: "hidden",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: "#f5edf4",
    color: "#844e7a",
    fontSize: 12,
  },
  postImage: {
    width: "100%",
    maxHeight: 420,
    marginBottom: 4,
    borderRadius: 12,
    backgroundColor: "#f8f5f8",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    paddingTop: 8,
  },
  actionButton: {
    minWidth: 80,
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 8,
  },
  action: { color: "#555", fontSize: 14, paddingVertical: 6 },
});
