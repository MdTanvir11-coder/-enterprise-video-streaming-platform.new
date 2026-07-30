import {
  pgTable,
  uuid,
  text,
  varchar,
  integer,
  boolean,
  timestamp,
  pgEnum,
  numeric,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";

// ---------- ENUMS ----------
export const roleEnum = pgEnum("role", ["user", "creator", "admin"]);
export const visibilityEnum = pgEnum("visibility", [
  "public",
  "private",
  "unlisted",
  "draft",
]);
export const videoStatusEnum = pgEnum("video_status", [
  "published",
  "processing",
  "scheduled",
]);
export const likeTypeEnum = pgEnum("like_type", ["like", "dislike"]);
export const notificationTypeEnum = pgEnum("notification_type", [
  "new_video",
  "comment",
  "reply",
  "subscriber",
  "live",
  "system",
]);
export const liveStatusEnum = pgEnum("live_status", [
  "scheduled",
  "live",
  "ended",
]);
export const reportStatusEnum = pgEnum("report_status", [
  "pending",
  "reviewed",
  "dismissed",
]);
export const reportTargetEnum = pgEnum("report_target", [
  "video",
  "comment",
  "channel",
]);
export const adStatusEnum = pgEnum("ad_status", ["active", "paused"]);

// ---------- USERS ----------
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  avatarUrl: text("avatar_url"),
  role: roleEnum("role").notNull().default("user"),
  emailVerified: boolean("email_verified").notNull().default(false),
  verifyToken: text("verify_token"),
  verifyTokenExpires: timestamp("verify_token_expires"),
  resetToken: text("reset_token"),
  resetTokenExpires: timestamp("reset_token_expires"),
  twoFactorEnabled: boolean("two_factor_enabled").notNull().default(false),
  twoFactorCode: text("two_factor_code"),
  twoFactorExpires: timestamp("two_factor_expires"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  emailIdx: uniqueIndex("users_email_idx").on(t.email),
}));

// ---------- CHANNELS ----------
export const channels = pgTable("channels", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  handle: varchar("handle", { length: 60 }).notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description").default(""),
  avatarUrl: text("avatar_url"),
  bannerUrl: text("banner_url"),
  subscriberCount: integer("subscriber_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  handleIdx: uniqueIndex("channels_handle_idx").on(t.handle),
  userIdx: uniqueIndex("channels_user_idx").on(t.userId),
}));

// ---------- CATEGORIES ----------
export const categories = pgTable("categories", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 80 }).notNull(),
  slug: varchar("slug", { length: 80 }).notNull(),
  icon: varchar("icon", { length: 40 }).default("Sparkles"),
}, (t) => ({
  slugIdx: uniqueIndex("categories_slug_idx").on(t.slug),
}));

// ---------- VIDEOS ----------
export const videos = pgTable("videos", {
  id: uuid("id").primaryKey().defaultRandom(),
  channelId: uuid("channel_id").notNull().references(() => channels.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").default(""),
  videoUrl: text("video_url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  duration: integer("duration").notNull().default(0),
  categoryId: uuid("category_id").references(() => categories.id),
  tags: text("tags").array().default([]),
  visibility: visibilityEnum("visibility").notNull().default("public"),
  status: videoStatusEnum("status").notNull().default("published"),
  scheduledAt: timestamp("scheduled_at"),
  isShort: boolean("is_short").notNull().default(false),
  isLive: boolean("is_live").notNull().default(false),
  views: integer("views").notNull().default(0),
  likes: integer("likes").notNull().default(0),
  dislikes: integer("dislikes").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (t) => ({
  channelIdx: index("videos_channel_idx").on(t.channelId),
  createdIdx: index("videos_created_idx").on(t.createdAt),
}));

export const videoLikes = pgTable("video_likes", {
  id: uuid("id").primaryKey().defaultRandom(),
  videoId: uuid("video_id").notNull().references(() => videos.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: likeTypeEnum("type").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  pairIdx: uniqueIndex("video_likes_pair_idx").on(t.videoId, t.userId),
}));

// ---------- COMMENTS ----------
export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().defaultRandom(),
  videoId: uuid("video_id").notNull().references(() => videos.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  parentId: uuid("parent_id"),
  content: text("content").notNull(),
  likes: integer("likes").notNull().default(0),
  pinned: boolean("pinned").notNull().default(false),
  hearted: boolean("hearted").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (t) => ({
  videoIdx: index("comments_video_idx").on(t.videoId),
}));

export const commentLikes = pgTable("comment_likes", {
  id: uuid("id").primaryKey().defaultRandom(),
  commentId: uuid("comment_id").notNull().references(() => comments.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  pairIdx: uniqueIndex("comment_likes_pair_idx").on(t.commentId, t.userId),
}));

// ---------- SUBSCRIPTIONS ----------
export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  subscriberId: uuid("subscriber_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  channelId: uuid("channel_id").notNull().references(() => channels.id, { onDelete: "cascade" }),
  notify: boolean("notify").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  pairIdx: uniqueIndex("subscriptions_pair_idx").on(t.subscriberId, t.channelId),
}));

// ---------- PLAYLISTS ----------
export const playlists = pgTable("playlists", {
  id: uuid("id").primaryKey().defaultRandom(),
  channelId: uuid("channel_id").notNull().references(() => channels.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 150 }).notNull(),
  description: text("description").default(""),
  visibility: visibilityEnum("visibility").notNull().default("public"),
  isCollaborative: boolean("is_collaborative").notNull().default(false),
  isSystem: boolean("is_system").notNull().default(false),
  thumbnailUrl: text("thumbnail_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const playlistItems = pgTable("playlist_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  playlistId: uuid("playlist_id").notNull().references(() => playlists.id, { onDelete: "cascade" }),
  videoId: uuid("video_id").notNull().references(() => videos.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(0),
  addedAt: timestamp("added_at").notNull().defaultNow(),
}, (t) => ({
  pairIdx: uniqueIndex("playlist_items_pair_idx").on(t.playlistId, t.videoId),
}));

// ---------- WATCH HISTORY / WATCH LATER ----------
export const watchHistory = pgTable("watch_history", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  videoId: uuid("video_id").notNull().references(() => videos.id, { onDelete: "cascade" }),
  progressSeconds: integer("progress_seconds").notNull().default(0),
  watchedAt: timestamp("watched_at").notNull().defaultNow(),
});

export const watchLater = pgTable("watch_later", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  videoId: uuid("video_id").notNull().references(() => videos.id, { onDelete: "cascade" }),
  addedAt: timestamp("added_at").notNull().defaultNow(),
}, (t) => ({
  pairIdx: uniqueIndex("watch_later_pair_idx").on(t.userId, t.videoId),
}));

// ---------- NOTIFICATIONS ----------
export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: notificationTypeEnum("type").notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  message: text("message").default(""),
  link: text("link"),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  userIdx: index("notifications_user_idx").on(t.userId),
}));

// ---------- LIVE STREAMS ----------
export const liveStreams = pgTable("live_streams", {
  id: uuid("id").primaryKey().defaultRandom(),
  channelId: uuid("channel_id").notNull().references(() => channels.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").default(""),
  thumbnailUrl: text("thumbnail_url"),
  streamKey: text("stream_key").notNull(),
  status: liveStatusEnum("status").notNull().default("scheduled"),
  scheduledAt: timestamp("scheduled_at"),
  startedAt: timestamp("started_at"),
  endedAt: timestamp("ended_at"),
  viewerCount: integer("viewer_count").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const liveChatMessages = pgTable("live_chat_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  streamId: uuid("stream_id").notNull().references(() => liveStreams.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (t) => ({
  streamIdx: index("live_chat_stream_idx").on(t.streamId),
}));

// ---------- REPORTS ----------
export const reports = pgTable("reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  reporterId: uuid("reporter_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  targetType: reportTargetEnum("target_type").notNull(),
  targetId: text("target_id").notNull(),
  reason: text("reason").notNull(),
  status: reportStatusEnum("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ---------- ADS ----------
export const adCampaigns = pgTable("ad_campaigns", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 150 }).notNull(),
  advertiser: varchar("advertiser", { length: 150 }).notNull(),
  imageUrl: text("image_url"),
  targetUrl: text("target_url"),
  status: adStatusEnum("status").notNull().default("active"),
  impressions: integer("impressions").notNull().default(0),
  clicks: integer("clicks").notNull().default(0),
  budget: numeric("budget", { precision: 10, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ---------- MEMBERSHIPS ----------
export const membershipTiers = pgTable("membership_tiers", {
  id: uuid("id").primaryKey().defaultRandom(),
  channelId: uuid("channel_id").notNull().references(() => channels.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull().default("0"),
  perks: text("perks").default(""),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const channelMembers = pgTable("channel_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  channelId: uuid("channel_id").notNull().references(() => channels.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  tierId: uuid("tier_id").notNull().references(() => membershipTiers.id, { onDelete: "cascade" }),
  startedAt: timestamp("started_at").notNull().defaultNow(),
});

// ---------- COMMUNITY POSTS ----------
export const communityPosts = pgTable("community_posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  channelId: uuid("channel_id").notNull().references(() => channels.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  likes: integer("likes").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
