import { useEffect, useRef, useState } from "react";
import {
  Animated,
  FlatList,
  Easing,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { FeedPostList } from "./components/FeedPostList";
import { MatchRequestFlow } from "./components/MatchRequestFlow";
import { PostComposer } from "./components/PostComposer";
import { useFeed } from "./feed-context";
import { registerFeedScrollToTop } from "./feed-scroll";
import type { FeedPost } from "./types/feed-post";

export default function FeedScreen() {
  const listRef = useRef<FlatList<FeedPost>>(null);
  const refreshTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [spin] = useState(() => new Animated.Value(0));
  const [isRefreshing, setIsRefreshing] = useState(false);
  useEffect(
    () => registerFeedScrollToTop(() => listRef.current?.scrollToOffset({ offset: 0, animated: true })),
    [],
  );
  useEffect(
    () => () => {
      if (refreshTimeoutRef.current) clearTimeout(refreshTimeoutRef.current);
    },
    [],
  );
  async function refreshFeed() {
    if (isRefreshing || refreshTimeoutRef.current) return;

    setIsRefreshing(true);
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
    try {
      await reload();
    } catch (error) {
      console.warn("Falha ao atualizar o feed:", error);
    } finally {
      refreshTimeoutRef.current = setTimeout(() => {
        refreshTimeoutRef.current = null;
        setIsRefreshing(false);
      }, 250);
    }
  }

  useEffect(() => {
    if (!isRefreshing) {
      spin.stopAnimation();
      spin.setValue(0);
      return;
    }

    const animation = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 700,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [isRefreshing, spin]);
  const {
    reload,
    draft,
    category,
    stage,
    imageUri,
    searchQuery,
    setDraft,
    setCategory,
    setStage,
    visiblePosts,
    pickImage,
    publishPost,
    toggleLike,
    toggleHype,
    toggleSave,
    deletePost,
    matchPost,
    matchReason,
    setMatchReason,
    matchMessage,
    setMatchMessage,
    matchStep,
    startMatchRequest,
    continueMatchRequest,
    backMatchRequest,
    sendMatchRequest,
    closeMatchRequest,
  } = useFeed();

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={["right", "left", "bottom"]}>
      <View style={styles.content}>
        <View style={styles.listContainer}>
          <FeedPostList
            posts={visiblePosts}
            listRef={listRef}
            refreshing={Platform.OS !== "web" && isRefreshing}
            onRefresh={refreshFeed}
            isSearching={searchQuery.trim().length > 0}
            onLike={toggleLike}
            onHype={toggleHype}
            onSave={toggleSave}
            onMatch={startMatchRequest}
            onDelete={deletePost}
            header={
              <PostComposer
                draft={draft}
                category={category}
                stage={stage}
                imageUri={imageUri}
                onDraftChange={setDraft}
                onCategoryChange={setCategory}
                onStageChange={setStage}
                onPickImage={pickImage}
                onPublish={publishPost}
              />
            }
          />
          {Platform.OS === "web" && isRefreshing && (
            <View
              pointerEvents="none"
              style={styles.refreshOverlay}
              accessibilityRole="progressbar"
              accessibilityLabel="Atualizando">
              <View style={styles.spinnerBadge}>
                <Animated.View
                  style={[
                    styles.spinner,
                    {
                      transform: [
                        {
                          rotate: spin.interpolate({
                            inputRange: [0, 1],
                            outputRange: ["0deg", "360deg"],
                          }),
                        },
                      ],
                    },
                  ]}
                />
              </View>
            </View>
          )}
        </View>
      </View>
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
  content: {
    flex: 1,
    width: "100%",
    maxWidth: 860,
    alignSelf: "center",
    backgroundColor: "#fff",
  },
  listContainer: { flex: 1 },
  refreshOverlay: {
    position: "absolute",
    top: 16,
    left: 0,
    right: 0,
    zIndex: 10,
    alignItems: "center",
    backgroundColor: "transparent",
  },
  spinner: {
    width: 22,
    height: 22,
    borderWidth: 3,
    borderColor: "#580848",
    borderTopColor: "transparent",
    borderRadius: 11,
  },
  spinnerBadge: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    backgroundColor: "#fff",
  },
});
