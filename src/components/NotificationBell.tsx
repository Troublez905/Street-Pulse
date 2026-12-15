"use client";

import { Bell, CheckCheck, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  body: string;
  href: string;
  isRead: boolean;
  createdAt: string;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);

  async function refresh() {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        notifications?: NotificationItem[];
        unreadCount?: number;
      };
      setItems(data.notifications ?? []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch {
      // Ignore transient network errors in header poll
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    if (!open) return;
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  async function markAllRead() {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ markAll: true }),
    });
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }

  async function markOneRead(id: string) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notificationId: id }),
    });
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) void refresh();
        }}
        className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-[#2B2B38] bg-[#14141A] text-zinc-300 hover:border-[#FF008C] hover:text-white"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF008C] px-1 text-[9px] font-extrabold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="neon-card fixed inset-x-3 top-14 z-[1100] max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-[#FF008C]/40 shadow-[0_14px_38px_rgba(0,0,0,0.8)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-10 sm:w-80">
          <div className="flex items-center justify-between gap-2 border-b border-[#2B2B38] bg-[#101018] px-3.5 py-2.5">
            <span className="font-street text-xs font-bold uppercase tracking-wider text-[#FFE600]">
              Notifications
            </span>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#00E5FF] hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-zinc-400 hover:bg-[#1E1E2B] hover:text-white"
                aria-label="Close notifications"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="max-h-80 divide-y divide-[#222230] overflow-y-auto">
            {items.length === 0 ? (
              <p className="p-4 text-center text-xs text-zinc-400">
                No notifications yet. Ratings, review likes, and badges appear here.
              </p>
            ) : (
              items.map((n) => (
                <Link
                  key={n.id}
                  href={n.href || "/"}
                  onClick={() => void markOneRead(n.id)}
                  className={`block px-3.5 py-2.5 transition hover:bg-[#191926] ${
                    n.isRead ? "opacity-75" : "bg-[#FF008C]/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-white">{n.title}</p>
                    {!n.isRead && (
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[#FF008C]" />
                    )}
                  </div>
                  <p className="mt-0.5 line-clamp-2 text-[11px] text-zinc-400">{n.body}</p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
