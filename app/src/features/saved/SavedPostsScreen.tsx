import Ionicons from "@react-native-vector-icons/ionicons";
import { useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FeedPostCard } from "@/features/feed/components/FeedPostCard";
import { MatchRequestFlow } from "@/features/feed/components/MatchRequestFlow";
import { useFeed } from "@/features/feed/feed-context";
import type { FeedPost } from "@/features/feed/types/feed-post";

export default function SavedPostsScreen() {
  const {
    posts,
    toggleLike,
    toggleHype,
    toggleSave,
    deletePost,
    startMatchRequest,
    matchPost,
    matchReason,
    setMatchReason,
    matchMessage,
    setMatchMessage,
    matchStep,
    continueMatchRequest,
    backMatchRequest,
    sendMatchRequest,
    closeMatchRequest,
  } = useFeed();
  const savedPosts = useMemo(
    () => posts.filter((post) => post.isSaved),
    [posts],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={["right", "left", "bottom"]}>
      <FlatList<FeedPost>
        style={styles.list}
        data={savedPosts}
        keyExtractor={(post) => post.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Ionicons name="bookmark-outline" size={28} color="#9d8198" />
            </View>
            <Text style={styles.emptyTitle}>Sua lista está vazia</Text>
            <Text style={styles.emptyText}>
              Toque no ícone de marcador em um post para guardá-lo aqui.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <FeedPostCard
            post={item}
            onLike={toggleLike}
            onHype={toggleHype}
            onSave={toggleSave}
            onMatch={startMatchRequest}
            onDelete={deletePost}
          />
        )}
      />
      <MatchRequestFlow
        visible={Boolean(matchPost)}
        authorName={matchPost?.author ?? ""}
        reason={matchReason}
        message={matchMessage}
        step={matchStep}
        onSelectReason={setMatchReason}
        onMessageChange={setMatchMessage}
        onContinue={continueMatchRequest}
        onBack={backMatchRequest}
        onSend={sendMatchRequest}
        onClose={closeMatchRequest}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#faf8fa" },
  list: { flex: 1, backgroundColor: "#faf8fa", paddingTop: 12 },
  listContent: { flexGrow: 1, paddingBottom: 24 },
  header: {
    width: "100%",
    maxWidth: 860,
    alignSelf: "center",
    padding: 24,
    paddingBottom: 18,
  },
  headingIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f2e8f1",
    marginBottom: 12,
  },
  eyebrow: {
    color: "#9b6b91",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
  },
  title: { color: "#352331", fontSize: 26, fontWeight: "800", marginTop: 5 },
  subtitle: { color: "#766a75", fontSize: 14, lineHeight: 20, marginTop: 5 },
  emptyState: {
    alignItems: "center",
    paddingHorizontal: 30,
    paddingVertical: 48,
  },
  emptyIcon: {
    width: 58,
    height: 58,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f2e8f1",
    marginBottom: 14,
  },
  emptyTitle: {
    color: "#493b47",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  emptyText: {
    maxWidth: 280,
    color: "#827481",
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    marginTop: 6,
  },
});
