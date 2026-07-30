"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Flame } from "lucide-react";
import * as Icons from "lucide-react";
import type { CategoryData } from "@/types";
import { cn } from "@/lib/utils";

export function CategoryChips({ categories }: { categories: CategoryData[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = searchParams.get("category");

  return (
    <div className="no-scrollbar flex gap-2.5 overflow-x-auto px-4 py-3 sm:px-6">
      <Chip
        label="All"
        active={!active}
        icon={<Flame className="h-3.5 w-3.5" />}
        onClick={() => router.push("/")}
      />
      {categories.map((cat) => {
        const IconComp = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[
          cat.icon || "Sparkles"
        ];
        return (
          <Chip
            key={cat.id}
            label={cat.name}
            active={active === cat.slug}
            icon={IconComp ? <IconComp className="h-3.5 w-3.5" /> : null}
            onClick={() => router.push(`/explore?category=${cat.slug}`)}
          />
        );
      })}
    </div>
  );
}

function Chip({
  label,
  active,
  icon,
  onClick,
}: {
  label: string;
  active?: boolean;
  icon?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition",
        active
          ? "border-transparent bg-[var(--sv-text)] text-[var(--sv-bg)]"
          : "border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] hover:bg-black/5 dark:hover:bg-white/10"
      )}
    >
      {icon}
      {label}
    </button>
  );
}
