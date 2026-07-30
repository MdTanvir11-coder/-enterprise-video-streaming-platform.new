"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Compass,
  Clapperboard,
  Radio,
  Music2,
  Gamepad2,
  Newspaper,
  History,
  Clock,
  ListVideo,
  ThumbsUp,
  Users,
  Settings,
  LayoutDashboard,
  Shield,
  Flame,
} from "lucide-react";
import { useUiStore } from "@/store/ui-store";
import { useAuthStore } from "@/store/auth-store";
import { cn } from "@/lib/utils";

const mainLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/shorts", label: "Shorts", icon: Clapperboard },
  { href: "/live", label: "Live", icon: Radio },
  { href: "/subscriptions", label: "Subscriptions", icon: Users },
];

const libraryLinks = [
  { href: "/history", label: "History", icon: History },
  { href: "/watch-later", label: "Watch Later", icon: Clock },
  { href: "/playlists", label: "Playlists", icon: ListVideo },
  { href: "/liked", label: "Liked Videos", icon: ThumbsUp },
];

const exploreCategories = [
  { href: "/explore?category=music", label: "Music", icon: Music2 },
  { href: "/explore?category=gaming", label: "Gaming", icon: Gamepad2 },
  { href: "/explore?category=news", label: "News", icon: Newspaper },
  { href: "/explore?category=trending", label: "Trending", icon: Flame },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen } = useUiStore();
  const { user } = useAuthStore();

  if (!sidebarOpen) {
    return (
      <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[72px] shrink-0 flex-col items-center gap-1 overflow-y-auto py-3 md:flex">
        {mainLinks.map((link) => {
          const Icon = link.icon;
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex w-16 flex-col items-center gap-1 rounded-xl py-3 text-[10px] font-medium transition hover:bg-black/5 dark:hover:bg-white/10",
                active && "bg-black/5 dark:bg-white/10"
              )}
            >
              <Icon className="h-5 w-5" />
              {link.label}
            </Link>
          );
        })}
      </aside>
    );
  }

  return (
    <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-60 shrink-0 flex-col gap-1 overflow-y-auto px-2 py-3 md:flex">
      <SidebarSection>
        {mainLinks.map((link) => (
          <SidebarLink key={link.href} {...link} active={pathname === link.href} />
        ))}
      </SidebarSection>

      {user && (
        <>
          <hr className="my-2 border-[var(--sv-border)]" />
          <SidebarSection title="You">
            {libraryLinks.map((link) => (
              <SidebarLink key={link.href} {...link} active={pathname === link.href} />
            ))}
          </SidebarSection>
        </>
      )}

      <hr className="my-2 border-[var(--sv-border)]" />
      <SidebarSection title="Explore">
        {exploreCategories.map((link) => (
          <SidebarLink key={link.href} {...link} active={pathname + "" === link.href} />
        ))}
      </SidebarSection>

      {user && (
        <>
          <hr className="my-2 border-[var(--sv-border)]" />
          <SidebarSection title="Creator">
            <SidebarLink
              href="/studio/dashboard"
              label="Creator Studio"
              icon={LayoutDashboard}
              active={pathname.startsWith("/studio")}
            />
            {user.role === "admin" && (
              <SidebarLink
                href="/admin/dashboard"
                label="Admin Panel"
                icon={Shield}
                active={pathname.startsWith("/admin")}
              />
            )}
            <SidebarLink href="/settings" label="Settings" icon={Settings} active={pathname === "/settings"} />
          </SidebarSection>
        </>
      )}

      <div className="mt-auto px-3 py-4 text-[11px] leading-relaxed opacity-50">
        © {new Date().getFullYear()} StreamVerse Inc.
        <br />
        Built with Next.js, Drizzle &amp; Three.js
      </div>
    </aside>
  );
}

function SidebarSection({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      {title && <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wide opacity-50">{title}</p>}
      {children}
    </div>
  );
}

function SidebarLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-4 rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-black/5 dark:hover:bg-white/10",
        active && "bg-violet-500/10 text-violet-500"
      )}
    >
      <Icon className="h-5 w-5" />
      {label}
    </Link>
  );
}
