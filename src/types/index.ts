export interface VideoCardData {
  id: string;
  title: string;
  description?: string | null;
  thumbnailUrl: string | null;
  videoUrl?: string;
  duration: number;
  views: number;
  likes?: number;
  isShort: boolean;
  isLive?: boolean;
  createdAt: string;
  channelId?: string;
  channelHandle: string;
  channelName: string;
  channelAvatar?: string | null;
}

export interface CommentData {
  id: string;
  content: string;
  likes: number;
  pinned: boolean;
  hearted: boolean;
  parentId: string | null;
  createdAt: string;
  userId: string;
  userName: string;
  userAvatar: string | null;
}

export interface ChannelData {
  id: string;
  userId: string;
  handle: string;
  name: string;
  description: string | null;
  avatarUrl: string | null;
  bannerUrl: string | null;
  subscriberCount: number;
  videoCount?: number;
  createdAt: string;
}

export interface CategoryData {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  role: "user" | "creator" | "admin";
  emailVerified: boolean;
  twoFactorEnabled: boolean;
  channelId: string | null;
  channelHandle: string | null;
  channelName: string | null;
  channelAvatar: string | null;
}

export interface NotificationData {
  id: string;
  type: "new_video" | "comment" | "reply" | "subscriber" | "live" | "system";
  title: string;
  message: string | null;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface LiveStreamData {
  id: string;
  title: string;
  description?: string | null;
  thumbnailUrl: string | null;
  status: "scheduled" | "live" | "ended";
  scheduledAt?: string | null;
  startedAt?: string | null;
  viewerCount: number;
  channelHandle: string;
  channelName: string;
  channelAvatar?: string | null;
}

export interface PlaylistData {
  id: string;
  title: string;
  description: string | null;
  visibility: "public" | "private" | "unlisted";
  isCollaborative: boolean;
  thumbnailUrl: string | null;
  videoCount?: number;
  channelHandle?: string;
  channelName?: string;
  createdAt: string;
}
