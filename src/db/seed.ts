import "dotenv/config";
import { sql } from "drizzle-orm";
import { db, pool } from "@/db";
import {
  users,
  channels,
  categories,
  videos,
  comments,
  subscriptions,
  playlists,
  playlistItems,
  liveStreams,
  communityPosts,
  adCampaigns,
} from "@/db/schema";
import { hashPassword } from "@/lib/auth";

const SAMPLE_VIDEO_URLS = [
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4",
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4",
];

function thumb(seed: string) {
  return `https://picsum.photos/seed/${seed}/640/360`;
}

function avatar(seed: string) {
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;
}

const CATEGORY_LIST = [
  { name: "Music", slug: "music", icon: "Music2" },
  { name: "Gaming", slug: "gaming", icon: "Gamepad2" },
  { name: "News", slug: "news", icon: "Newspaper" },
  { name: "Technology", slug: "technology", icon: "Cpu" },
  { name: "Sports", slug: "sports", icon: "Trophy" },
  { name: "Education", slug: "education", icon: "GraduationCap" },
  { name: "Movies", slug: "movies", icon: "Clapperboard" },
  { name: "Live", slug: "live", icon: "Radio" },
  { name: "Comedy", slug: "comedy", icon: "Laugh" },
  { name: "Travel", slug: "travel", icon: "Plane" },
];

const CHANNEL_SEEDS = [
  { name: "Nova Synthwave", handle: "novasynth", desc: "Retro synthwave beats and cinematic music mixes." },
  { name: "PixelForge Gaming", handle: "pixelforge", desc: "Daily gaming highlights, walkthroughs and esports." },
  { name: "Orbit News Network", handle: "orbitnews", desc: "Breaking news and in-depth world coverage." },
  { name: "ByteCraft Labs", handle: "bytecraft", desc: "Technology deep dives, coding tutorials and reviews." },
  { name: "Apex Sports Daily", handle: "apexsports", desc: "Sports highlights, analysis and live commentary." },
  { name: "Mindspark Academy", handle: "mindspark", desc: "Learn something new every day with our courses." },
  { name: "Lumen Films", handle: "lumenfilms", desc: "Cinematic short films and behind the scenes." },
  { name: "StreamVerse Live", handle: "streamverselive", desc: "Official live streaming channel." },
  { name: "Giggle Studio", handle: "gigglestudio", desc: "Sketches, comedy and viral moments." },
  { name: "Wander Trails", handle: "wandertrails", desc: "Travel vlogs from around the globe." },
];

const TITLES = [
  "The Future of {topic} in 2026",
  "10 {topic} Tips You Need to Know",
  "I Tried {topic} for 30 Days",
  "Ultimate {topic} Guide for Beginners",
  "Why {topic} Changed Everything",
  "Behind the Scenes: {topic}",
  "{topic} Explained in 5 Minutes",
  "The Truth About {topic}",
  "Top 5 {topic} Moments of the Year",
  "Live Reaction: {topic} Highlights",
  "How to Master {topic} Fast",
  "{topic} vs Everything Else",
];

const TOPICS = [
  "Synthwave Music",
  "Competitive Gaming",
  "World Politics",
  "Artificial Intelligence",
  "Football Tactics",
  "Machine Learning",
  "Cinematic Filmmaking",
  "Live Streaming",
  "Stand-up Comedy",
  "Travel Photography",
  "Web Development",
  "Space Exploration",
];

function pick<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}

async function main() {
  console.log("Seeding database...");

  // Clear demo data (idempotent-ish reseed)
  await db.execute(
    sql`truncate table users, channels, categories, videos, comments, subscriptions, playlists, playlist_items, live_streams, community_posts, ad_campaigns, video_likes, comment_likes, watch_history, watch_later, notifications, live_chat_messages, reports, membership_tiers, channel_members restart identity cascade`
  );

  const passwordHash = await hashPassword("password123");
  const adminPasswordHash = await hashPassword("admin123");

  const insertedCategories = await db
    .insert(categories)
    .values(CATEGORY_LIST)
    .returning();

  const insertedUsers = await db
    .insert(users)
    .values([
      {
        name: "Admin User",
        email: "admin@streamverse.dev",
        passwordHash: adminPasswordHash,
        role: "admin",
        emailVerified: true,
        avatarUrl: avatar("admin-streamverse"),
      },
      {
        name: "Demo Creator",
        email: "demo@streamverse.dev",
        passwordHash,
        role: "creator",
        emailVerified: true,
        avatarUrl: avatar("demo-streamverse"),
      },
      ...CHANNEL_SEEDS.map((c) => ({
        name: c.name,
        email: `${c.handle}@streamverse.dev`,
        passwordHash,
        role: "creator" as const,
        emailVerified: true,
        avatarUrl: avatar(c.handle),
      })),
    ])
    .returning();

  const demoUser = insertedUsers[1];
  const creatorUsers = insertedUsers.slice(2);

  const insertedChannels = await db
    .insert(channels)
    .values([
      {
        userId: demoUser.id,
        handle: "demo",
        name: "Demo Creator",
        description: "The official demo creator account for StreamVerse.",
        avatarUrl: demoUser.avatarUrl,
        bannerUrl: thumb("demo-banner"),
        subscriberCount: 12500,
      },
      ...CHANNEL_SEEDS.map((c, i) => ({
        userId: creatorUsers[i].id,
        handle: c.handle,
        name: c.name,
        description: c.desc,
        avatarUrl: avatar(c.handle),
        bannerUrl: thumb(`${c.handle}-banner`),
        subscriberCount: Math.floor(Math.random() * 900000) + 1000,
      })),
    ])
    .returning();

  const allVideos: (typeof videos.$inferInsert)[] = [];
  for (const channel of insertedChannels) {
    const videoCount = 6 + Math.floor(Math.random() * 6);
    for (let i = 0; i < videoCount; i++) {
      const topic = pick(TOPICS);
      const title = pick(TITLES).replace("{topic}", topic);
      const isShort = Math.random() < 0.25;
      const category = pick(insertedCategories);
      const seed = `${channel.handle}-${i}-${Math.floor(Math.random() * 10000)}`;
      allVideos.push({
        channelId: channel.id,
        title,
        description: `${title}\n\nA StreamVerse original upload from ${channel.name}. Enjoy premium content covering ${topic.toLowerCase()}.`,
        videoUrl: pick(SAMPLE_VIDEO_URLS),
        thumbnailUrl: thumb(seed),
        duration: isShort ? 20 + Math.floor(Math.random() * 40) : 180 + Math.floor(Math.random() * 900),
        categoryId: category.id,
        tags: [topic.toLowerCase(), "streamverse", category.slug],
        visibility: "public",
        status: "published",
        isShort,
        isLive: false,
        views: Math.floor(Math.random() * 5_000_000),
        likes: Math.floor(Math.random() * 200000),
        dislikes: Math.floor(Math.random() * 2000),
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 1000 * 60 * 60 * 24 * 120)),
      });
    }
  }

  const insertedVideos = await db.insert(videos).values(allVideos).returning();

  // Comments
  const commentPool = [
    "This is amazing, thank you for sharing!",
    "I've been waiting for this video, so good.",
    "Great explanation, super clear and helpful.",
    "First! Love this channel so much.",
    "The production quality here is insane.",
    "Can you make a follow up video on this topic?",
    "This changed my perspective completely.",
    "Underrated channel, deserves more subscribers.",
    "Watched this three times already lol",
    "The editing on this is next level.",
  ];

  const commentRows: (typeof comments.$inferInsert)[] = [];
  for (const video of insertedVideos.slice(0, 60)) {
    const count = Math.floor(Math.random() * 5);
    for (let i = 0; i < count; i++) {
      commentRows.push({
        videoId: video.id,
        userId: pick(insertedUsers).id,
        content: pick(commentPool),
        likes: Math.floor(Math.random() * 500),
        pinned: false,
      });
    }
  }
  if (commentRows.length) await db.insert(comments).values(commentRows);

  // Subscriptions
  const subRows: (typeof subscriptions.$inferInsert)[] = [];
  for (const u of insertedUsers) {
    const subCount = 2 + Math.floor(Math.random() * 4);
    const shuffled = [...insertedChannels].sort(() => Math.random() - 0.5).slice(0, subCount);
    for (const c of shuffled) {
      if (c.userId === u.id) continue;
      subRows.push({ subscriberId: u.id, channelId: c.id });
    }
  }
  if (subRows.length) {
    await db.insert(subscriptions).values(subRows).onConflictDoNothing();
  }

  // Playlists
  for (const channel of insertedChannels.slice(0, 6)) {
    const vids = insertedVideos.filter((v) => v.channelId === channel.id);
    if (!vids.length) continue;
    const [playlist] = await db
      .insert(playlists)
      .values({
        channelId: channel.id,
        title: `Best of ${channel.name}`,
        description: `A curated collection of the best videos from ${channel.name}.`,
        visibility: "public",
        thumbnailUrl: vids[0].thumbnailUrl,
      })
      .returning();

    await db.insert(playlistItems).values(
      vids.slice(0, 5).map((v, idx) => ({
        playlistId: playlist.id,
        videoId: v.id,
        position: idx,
      }))
    );
  }

  // Live streams
  await db.insert(liveStreams).values([
    {
      channelId: insertedChannels[7]?.id ?? insertedChannels[0].id,
      title: "StreamVerse Live: Launch Celebration Stream",
      description: "Join us live as we celebrate the launch of StreamVerse!",
      thumbnailUrl: thumb("live-launch"),
      streamKey: "sk_live_demo_001",
      status: "live",
      startedAt: new Date(),
      viewerCount: 4521,
    },
    {
      channelId: insertedChannels[1].id,
      title: "Ranked Gameplay Marathon - Road to Diamond",
      description: "Grinding ranked all night, come hang out!",
      thumbnailUrl: thumb("live-gaming"),
      streamKey: "sk_live_demo_002",
      status: "live",
      startedAt: new Date(),
      viewerCount: 1893,
    },
    {
      channelId: insertedChannels[2].id,
      title: "Weekly News Roundup — Scheduled Premiere",
      description: "Tune in for our scheduled weekly recap.",
      thumbnailUrl: thumb("live-news"),
      streamKey: "sk_live_demo_003",
      status: "scheduled",
      scheduledAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
      viewerCount: 0,
    },
  ]);

  // Community posts
  const postRows: (typeof communityPosts.$inferInsert)[] = [];
  for (const channel of insertedChannels.slice(0, 5)) {
    postRows.push({
      channelId: channel.id,
      content: `Hey everyone! New video dropping soon from ${channel.name}. Stay tuned and let us know what you'd like to see next! 🎬`,
      imageUrl: Math.random() > 0.5 ? thumb(`${channel.handle}-post`) : null,
      likes: Math.floor(Math.random() * 5000),
    });
  }
  if (postRows.length) await db.insert(communityPosts).values(postRows);

  // Ads
  await db.insert(adCampaigns).values([
    {
      name: "Summer Gear Launch",
      advertiser: "Nimbus Outdoors",
      imageUrl: thumb("ad-summer"),
      targetUrl: "https://example.com",
      status: "active",
      impressions: 128000,
      clicks: 4210,
      budget: "5000.00",
    },
    {
      name: "Next-Gen Laptops",
      advertiser: "Vertex Computing",
      imageUrl: thumb("ad-laptop"),
      targetUrl: "https://example.com",
      status: "active",
      impressions: 98000,
      clicks: 3110,
      budget: "8000.00",
    },
    {
      name: "Mobile Game Release",
      advertiser: "Playhouse Studios",
      imageUrl: thumb("ad-game"),
      targetUrl: "https://example.com",
      status: "paused",
      impressions: 54000,
      clicks: 900,
      budget: "2000.00",
    },
  ]);

  console.log("Seed complete.");
  console.log("Demo login: demo@streamverse.dev / password123");
  console.log("Admin login: admin@streamverse.dev / admin123");
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
