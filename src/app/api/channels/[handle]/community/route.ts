import { db } from "@/db";
import { channels, communityPosts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getAuthPayload, unauthorized, notFound, forbidden, badRequest } from "@/lib/api-auth";

export async function GET(_req: Request, { params }: { params: Promise<{ handle: string }> }) {
  const { handle } = await params;
  const rows = await db.select().from(channels).where(eq(channels.handle, handle)).limit(1);
  const channel = rows[0];
  if (!channel) return notFound();

  const posts = await db
    .select()
    .from(communityPosts)
    .where(eq(communityPosts.channelId, channel.id))
    .orderBy(desc(communityPosts.createdAt));

  return Response.json({ posts });
}

export async function POST(req: Request, { params }: { params: Promise<{ handle: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { handle } = await params;

  const rows = await db.select().from(channels).where(eq(channels.handle, handle)).limit(1);
  const channel = rows[0];
  if (!channel) return notFound();
  if (channel.userId !== payload.userId) return forbidden();

  const body = await req.json().catch(() => null);
  if (!body?.content) return badRequest("Content required");

  const [post] = await db
    .insert(communityPosts)
    .values({ channelId: channel.id, content: body.content, imageUrl: body.imageUrl || null })
    .returning();

  return Response.json({ post });
}
