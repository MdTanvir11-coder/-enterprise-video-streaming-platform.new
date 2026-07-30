import { getShorts } from "@/server/queries";
import { ShortsFeed } from "@/components/shorts/shorts-feed";

export const dynamic = "force-dynamic";

export default async function ShortsPage() {
  const shorts = await getShorts(20);
  return <ShortsFeed initialShorts={shorts} />;
}
