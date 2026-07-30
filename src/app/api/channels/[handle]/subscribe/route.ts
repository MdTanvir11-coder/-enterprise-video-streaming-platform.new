import { db } from "@/db";
import { channels, subscriptions, notifications } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";
import { getAuthPayload, unauthorized, notFound } from "@/lib/api-auth";

export async function POST(_req: Request, { params }: { params: Promise<{ handle: string }> }) {
  const payload = await getAuthPayload();
  if (!payload) return unauthorized();
  const { handle } = await params;

  const rows = await db.select().from(channels).where(eq(channels.handle, handle)).limit(1);
  const channel = rows[0];
  if (!channel) return notFound();

  const existing = await db
    .select()
    .from(subscriptions)
    .where(and(eq(subscriptions.subscriberId, payload.userId), eq(subscriptions.channelId, channel.id)))
    .limit(1);

  let subscribed: boolean;
  if (existing[0]) {
    await db.delete(subscriptions).where(eq(subscriptions.id, existing[0].id));
    await db
      .update(channels)
      .set({ subscriberCount: sql`greatest(${channels.subscriberCount} - 1, 0)` })
      .where(eq(channels.id, channel.id));
    subscribed = false;
  } else {
    await db.insert(subscriptions).values({ subscriberId: payload.userId, channelId: channel.id });
    await db
      .update(channels)
      .set({ subscriberCount: sql`${channels.subscriberCount} + 1` })
      .where(eq(channels.id, channel.id));
    subscribed = true;

    if (channel.userId !== payload.userId) {
      await db.insert(notifications).values({
        userId: channel.userId,
        type: "subscriber",
        title: "You have a new subscriber!",
        message: "Someone just subscribed to your channel.",
        link: `/channel/${handle}`,
      });
    }
  }

  const updated = await db.select().from(channels).where(eq(channels.id, channel.id)).limit(1);
  return Response.json({ subscribed, subscriberCount: updated[0].subscriberCount });
}

export async function GET(_req: Request, { params }: { params: Promise<{ handle: string }> }) {
  const payload = await getAuthPayload();
  const { handle } = await params;
  if (!payload) return Response.json({ subscribed: false });

  const rows = await db.select().from(channels).where(eq(channels.handle, handle)).limit(1);
  const channel = rows[0];
  if (!channel) return Response.json({ subscribed: false });

  const existing = await db
    .select()
    .from(subscriptions)
    .where(and(eq(subscriptions.subscriberId, payload.userId), eq(subscriptions.channelId, channel.id)))
    .limit(1);

  return Response.json({ subscribed: Boolean(existing[0]) });
}
