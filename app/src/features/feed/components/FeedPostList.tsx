import type { ReactElement, RefObject } from 'react';
import { FlatList, StyleSheet } from 'react-native';

import type { FeedPost } from '../types/feed-post';
import { EmptyFeedState } from './EmptyFeedState';
import { FeedPostCard } from './FeedPostCard';

type FeedPostListProps = {
  posts: FeedPost[];
  header: ReactElement;
  isSearching: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onLike: (postId: string) => void;
  onHype: (postId: string) => void;
  onSave: (postId: string) => void;
  onMatch: (postId: string) => void;
  onDelete: (postId: string) => Promise<void>;
  listRef: RefObject<FlatList<FeedPost> | null>;
};

export function FeedPostList({
  posts,
  header,
  isSearching,
  refreshing,
  onRefresh,
  onLike,
  onHype,
  onSave,
  onMatch,
  onDelete,
  listRef,
}: FeedPostListProps) {
  return (
    <FlatList
      ref={listRef}
      refreshing={refreshing}
      onRefresh={onRefresh}
      data={posts}
      renderItem={({ item }) => (
        <FeedPostCard
          post={item}
          onLike={onLike}
          onHype={onHype}
          onSave={onSave}
          onMatch={onMatch}
          onDelete={onDelete}
        />
      )}
      keyExtractor={(post) => post.id}
      ListHeaderComponent={header}
      ListEmptyComponent={<EmptyFeedState isSearching={isSearching} />}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    />
  );
}

const styles = StyleSheet.create({ content: { flexGrow: 1, paddingBottom: 24 } });
