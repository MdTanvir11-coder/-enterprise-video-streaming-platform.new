"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Menu,
  Mic,
  Moon,
  Search,
  Sun,
  Upload,
  Video,
  LogOut,
  LayoutDashboard,
  Shield,
  User as UserIcon,
} from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { useUiStore } from "@/store/ui-store";
import { useTheme } from "@/components/providers/theme-provider";
import { cn } from "@/lib/utils";

export function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { toggleSidebar } = useUiStore();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<{ label: string; type: string; handle?: string }[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!query) {
      setSuggestions([]);
      return;
    }
    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setSuggestions(data.suggestions ?? []);
      } catch {
        setSuggestions([]);
      }
    }, 200);
    return () => clearTimeout(timeout);
  }, [query]);

  function submitSearch(term?: string) {
    const q = term ?? query;
    if (!q.trim()) return;
    setShowSuggestions(false);
    router.push(`/results?q=${encodeURIComponent(q)}`);
  }

  function startVoiceSearch() {
    const SpeechRecognitionCtor =
      (window as unknown as { webkitSpeechRecognition?: unknown; SpeechRecognition?: unknown })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      setListening(true);
      setTimeout(() => setListening(false), 1500);
      return;
    }
    try {
      // @ts-expect-error - vendor prefixed API
      const recognition = new SpeechRecognitionCtor();
      recognition.lang = "en-US";
      recognition.onresult = (event: { results: { transcript: string }[][] }) => {
        const transcript = event.results[0][0].transcript;
        setQuery(transcript);
        submitSearch(transcript);
      };
      recognition.onstart = () => setListening(true);
      recognition.onend = () => setListening(false);
      recognition.start();
    } catch {
      setListening(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 flex h-16 items-center justify-between gap-4 border-b border-[var(--sv-border)] bg-[var(--sv-bg)]/90 px-3 backdrop-blur-xl sm:px-4">
      <div className="flex items-center gap-2">
        <button
          onClick={toggleSidebar}
          className="rounded-full p-2 transition hover:bg-black/5 dark:hover:bg-white/10"
          aria-label="Toggle sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Link href="/" className="flex items-center gap-1.5 pl-1">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-cyan-400 shadow-lg shadow-fuchsia-500/20">
            <Video className="h-4.5 w-4.5 text-white" strokeWidth={2.5} />
          </div>
          <span className="hidden text-lg font-extrabold tracking-tight sm:block">
            Stream<span className="gradient-text">Verse</span>
          </span>
        </Link>
      </div>

      <div className="relative flex max-w-2xl flex-1 items-center justify-center">
        <div className="flex w-full max-w-xl items-center">
          <div className="relative flex-1">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              onKeyDown={(e) => e.key === "Enter" && submitSearch()}
              placeholder="Search videos, channels, live streams..."
              className="w-full rounded-l-full border border-[var(--sv-border)] bg-[var(--sv-bg-elevated)] px-4 py-2 text-sm outline-none focus:border-violet-400"
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="glass absolute left-0 right-0 top-11 z-50 overflow-hidden rounded-2xl shadow-xl">
                {suggestions.map((s, i) => (
                  <button
                    key={i}
                    onMouseDown={() =>
                      submitSearch(s.type === "channel" ? s.label : s.label)
                    }
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <Search className="h-3.5 w-3.5 opacity-50" />
                    <span className="line-clamp-1">{s.label}</span>
                    {s.type === "channel" && (
                      <span className="ml-auto text-xs opacity-50">Channel</span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            onClick={() => submitSearch()}
            className="rounded-r-full border border-l-0 border-[var(--sv-border)] bg-black/5 px-4 py-2 hover:bg-black/10 dark:bg-white/5 dark:hover:bg-white/15"
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
        <button
          onClick={startVoiceSearch}
          className={cn(
            "ml-2 rounded-full p-2.5 transition hover:bg-black/5 dark:hover:bg-white/10",
            listening && "animate-pulse bg-red-500/20 text-red-500"
          )}
          aria-label="Voice search"
          title="Voice search"
        >
          <Mic className="h-4.5 w-4.5" />
        </button>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          onClick={toggleTheme}
          className="rounded-full p-2 transition hover:bg-black/5 dark:hover:bg-white/10"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {user ? (
          <>
            <Link
              href="/upload"
              className="hidden items-center gap-1.5 rounded-full p-2 transition hover:bg-black/5 dark:hover:bg-white/10 sm:flex"
              title="Upload video"
            >
              <Upload className="h-5 w-5" />
            </Link>
            <Link
              href="/notifications"
              className="relative rounded-full p-2 transition hover:bg-black/5 dark:hover:bg-white/10"
              title="Notifications"
            >
              <Bell className="h-5 w-5" />
            </Link>
            <div className="relative" ref={menuRef}>
              <button onClick={() => setMenuOpen((v) => !v)} className="ml-1">
                <img
                  src={user.avatarUrl || user.channelAvatar || "https://api.dicebear.com/7.x/avataaars/svg?seed=user"}
                  alt={user.name}
                  className="h-8 w-8 rounded-full border border-[var(--sv-border)] object-cover"
                />
              </button>
              {menuOpen && (
                <div className="glass absolute right-0 top-11 z-50 w-56 overflow-hidden rounded-2xl py-2 shadow-2xl">
                  <div className="border-b border-[var(--sv-border)] px-4 py-2.5">
                    <p className="text-sm font-semibold">{user.name}</p>
                    <p className="text-xs opacity-60">{user.email}</p>
                  </div>
                  {user.channelHandle && (
                    <Link
                      href={`/channel/${user.channelHandle}`}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <UserIcon className="h-4 w-4" /> Your channel
                    </Link>
                  )}
                  <Link
                    href="/studio/dashboard"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    <LayoutDashboard className="h-4 w-4" /> Creator Studio
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      href="/admin/dashboard"
                      className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <Shield className="h-4 w-4" /> Admin Panel
                    </Link>
                  )}
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-black/5 dark:hover:bg-white/10"
                  >
                    Settings
                  </Link>
                  <button
                    onClick={async () => {
                      await logout();
                      router.push("/");
                      router.refresh();
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-500 hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <Link
            href="/login"
            className="flex items-center gap-2 rounded-full border border-violet-400/40 px-4 py-1.5 text-sm font-semibold text-violet-500 transition hover:bg-violet-500/10"
          >
            <UserIcon className="h-4 w-4" /> Sign in
          </Link>
        )}
      </div>
    </header>
  );
}
