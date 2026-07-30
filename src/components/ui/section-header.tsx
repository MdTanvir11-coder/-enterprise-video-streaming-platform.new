import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function SectionHeader({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-lg font-bold sm:text-xl">{title}</h2>
      {href && (
        <Link href={href} className="flex items-center gap-1 text-sm font-medium text-violet-500 hover:underline">
          See all <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
