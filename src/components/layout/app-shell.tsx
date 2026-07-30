"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Home, Clapperboard, Upload, Users, ListVideo } from "lucide-react";
import { Navbar } from "./navbar";
import { Sidebar } from "./sidebar";
import { useAuthStore } from "@/store/auth-store";
import { Toaster } from "@/components/ui/toaster";
import { cn } from "@/lib/utils";

const mobileLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/shorts", label: "Shorts", icon: Clapperboard },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/subscriptions", label: "Subs", icon: Users },
  { href: "/playlists", label: "Library", icon: ListVideo },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const fetchUser = useAuthStore((s) => s.fetchUser);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const isImmersive = pathname?.startsWith("/shorts");

  return (
    <div className="flex min-h-screen flex-col">
      {!isImmersive && <Navbar />}
      <div className="flex flex-1">
        {!isImmersive && <Sidebar />}
        <main className={cn("min-w-0 flex-1 pb-16 md:pb-0", isImmersive && "pb-0")}>{children}</main>
      </div>

      {!isImmersive && (
        <nav className="glass fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t px-2 py-2 md:hidden">
          {mobileLinks.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] font-medium",
                  active ? "text-violet-500" : "opacity-70"
                )}
              >
                <Icon className="h-5 w-5" />
                {link.label}
              </Link>
            );
          })}
        </nav>
      )}
      <Toaster />
    </div>
  );
}
