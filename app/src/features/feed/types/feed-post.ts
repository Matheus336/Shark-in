import type { ImageSourcePropType } from 'react-native';
import type { MatchRequest } from './match-request';

export type FeedPost = {
  id: string;
  authorId?: string;
  isMine?: boolean;
  author: string;
  publishedAt: string;
  text: string;
  avatar: ImageSourcePropType;
  image?: ImageSourcePropType;
  imagePath?: string;
  imageAspectRatio?: number;
  category?: string;
  stage?: string;
  isLiked?: boolean;
  isHyped?: boolean;
  isSaved?: boolean;
  matchRequest?: MatchRequest;
};
