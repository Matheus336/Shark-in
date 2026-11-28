import { useCallback, useEffect, useMemo, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';

import { getSupabaseClient } from '@/lib/supabase';
import { useAuth } from '@/features/auth/auth-context';
import type { FeedPost } from '../types/feed-post';
import type { MatchReason } from '../types/match-request';

const fallbackAvatar = require('../../../../assets/shark-in/logo.png');

export function useFeedState() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [draft, setDraft] = useState('');
  const [category, setCategory] = useState('');
  const [stage, setStage] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [imageAspectRatio, setImageAspectRatio] = useState<number | null>(null);
  const [matchPostId, setMatchPostId] = useState<string | null>(null);
  const [matchReason, setMatchReason] = useState<MatchReason | null>(null);
  const [matchMessage, setMatchMessage] = useState('');
  const [matchStep, setMatchStep] = useState<'reason' | 'message' | 'sent'>('reason');

  const reload = useCallback(async () => {
    if (!user) return;
    const client = getSupabaseClient();
    const [{ data, error }, { data: saved, error: savedError }] = await Promise.all([
      client.from('posts').select('*, profiles!posts_author_id_fkey(display_name, avatar_path), post_reactions(user_id, reaction), match_requests(id, requester_id, reason, message, status, created_at)').order('created_at', { ascending: false }),
      client.from('saved_posts').select('post_id').eq('user_id', user.id),
    ]);
    if (error) throw error;
    if (savedError) throw savedError;
    const savedIds = new Set((saved ?? []).map((item: any) => item.post_id));
    setPosts((data ?? []).map((row: any) => {
      const reactions = row.post_reactions ?? [];
      const ownRequest = (row.match_requests ?? []).find((request: any) => request.requester_id === user.id);
      const photo = row.image_path ? client.storage.from('post-images').getPublicUrl(row.image_path).data.publicUrl : undefined;
      return {
        id: row.id,
        authorId: row.author_id,
        isMine: row.author_id === user.id,
        author: row.profiles?.display_name ?? 'Usuário',
        publishedAt: new Date(row.created_at).toLocaleString('pt-BR'),
        text: row.content,
        avatar: row.profiles?.avatar_path ? { uri: row.profiles.avatar_path } : fallbackAvatar,
        image: photo ? { uri: photo } : undefined,
        imagePath: row.image_path ?? undefined,
        imageAspectRatio: row.image_aspect_ratio ? Number(row.image_aspect_ratio) : undefined,
        category: row.category ?? undefined,
        stage: row.stage ?? undefined,
        isLiked: reactions.some((reaction: any) => reaction.user_id === user.id && reaction.reaction === 'like'),
        isHyped: reactions.some((reaction: any) => reaction.user_id === user.id && reaction.reaction === 'hype'),
        isSaved: savedIds.has(row.id),
        matchRequest: ownRequest ? { id: ownRequest.id, requesterId: user.id, requesterName: user.user_metadata?.display_name ?? 'Você', reason: ownRequest.reason as MatchReason, message: ownRequest.message ?? undefined, status: ownRequest.status, createdAt: ownRequest.created_at } : undefined,
      };
    }));
  }, [user]);

  useEffect(() => { void Promise.resolve().then(reload).catch((error) => console.warn('Falha ao carregar feed:', error)); }, [reload]);

  const visiblePosts = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) return posts;
    return posts.filter(({ author, text, category, stage }) => `${author} ${text} ${category ?? ''} ${stage ?? ''}`.toLocaleLowerCase().includes(query));
  }, [posts, searchQuery]);

  async function pickImage() {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.85 });
    if (!result.canceled) { const image = result.assets[0]; setImageUri(image.uri); setImageAspectRatio(image.width / image.height); }
  }

  async function publishPost() {
    const text = draft.trim();
    if (!text || !user) return;
    const client = getSupabaseClient();
    let imagePath: string | null = null;
    if (imageUri) {
      const extension = imageUri.split('.').pop()?.split('?')[0] || 'jpg';
      imagePath = `${user.id}/${Date.now()}.${extension}`;
      const image = await fetch(imageUri);
      const { error } = await client.storage.from('post-images').upload(imagePath, await image.arrayBuffer(), { contentType: `image/${extension === 'jpg' ? 'jpeg' : extension}`, upsert: false });
      if (error) throw error;
    }
    const { error } = await client.from('posts').insert({ author_id: user.id, content: text, category: category || null, stage: stage || null, image_path: imagePath, image_aspect_ratio: imagePath ? imageAspectRatio : null });
    if (error) throw error;
    setDraft(''); setCategory(''); setStage(''); setImageUri(null); setImageAspectRatio(null);
    await reload();
  }

  async function toggleReaction(postId: string, reaction: 'like' | 'hype') {
    if (!user) return;
    const client = getSupabaseClient();
    const exists = posts.find((post) => post.id === postId)?.[reaction === 'like' ? 'isLiked' : 'isHyped'];
    const change = exists
      ? client.from('post_reactions').delete().eq('post_id', postId).eq('user_id', user.id).eq('reaction', reaction)
      : client.from('post_reactions').insert({ post_id: postId, user_id: user.id, reaction });
    const { error } = await change;
    if (error) throw error;
    await reload();
  }

  async function toggleSave(postId: string) {
    if (!user) return;
    const client = getSupabaseClient();
    const saved = posts.find((post) => post.id === postId)?.isSaved;
    const change = saved
      ? client.from('saved_posts').delete().eq('post_id', postId).eq('user_id', user.id)
      : client.from('saved_posts').insert({ post_id: postId, user_id: user.id });
    const { error } = await change;
    if (error) throw error;
    await reload();
  }

  async function deletePost(postId: string) {
    if (!user) return;
    const post = posts.find((item) => item.id === postId);
    if (!post?.isMine) return;

    const client = getSupabaseClient();
    const { error } = await client
      .from('posts')
      .delete()
      .eq('id', postId)
      .eq('author_id', user.id);
    if (error) throw error;

    setPosts((current) => current.filter((item) => item.id !== postId));
    if (post.imagePath) {
      const { error: imageError } = await client.storage
        .from('post-images')
        .remove([post.imagePath]);
      if (imageError) console.warn('Falha ao remover imagem da publicação:', imageError);
    }
  }

  const matchPost = posts.find((post) => post.id === matchPostId) ?? null;
  function startMatchRequest(postId: string) { setMatchPostId(postId); setMatchReason(null); setMatchMessage(''); setMatchStep('reason'); }
  function continueMatchRequest() { if (matchReason) setMatchStep('message'); }
  function backMatchRequest() { setMatchStep('reason'); }
  async function sendMatchRequest() {
    if (!matchPostId || !matchReason || !user) return;
    const { error } = await getSupabaseClient().from('match_requests').insert({ post_id: matchPostId, requester_id: user.id, reason: matchReason, message: matchMessage.trim() || null });
    if (error) throw error;
    await reload();
    setMatchStep('sent');
  }
  function closeMatchRequest() { setMatchPostId(null); setMatchReason(null); setMatchMessage(''); setMatchStep('reason'); }

  return {
    draft, category, stage, imageUri, searchQuery, setDraft, setCategory, setStage, setSearchQuery,
    posts, visiblePosts, pickImage, publishPost, deletePost, reload,
    toggleLike: (postId: string) => toggleReaction(postId, 'like'),
    toggleHype: (postId: string) => toggleReaction(postId, 'hype'), toggleSave,
    matchPost, matchReason, setMatchReason, matchMessage, setMatchMessage, matchStep,
    startMatchRequest, continueMatchRequest, backMatchRequest, sendMatchRequest, closeMatchRequest,
  };
}
