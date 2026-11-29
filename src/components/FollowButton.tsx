"use client";

import { UserCheck, UserPlus } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function FollowButton({
  handle,
  initialFollowing,
  initialFollowers,
}: {
  handle: string;
  initialFollowing: boolean;
  initialFollowers: number;
}) {
  const { data: session } = useSession();
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [followers, setFollowers] = useState(initialFollowers);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (!session?.user) {
      router.push("/auth/signin");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/users/${handle}/follow`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        setFollowing(data.following);
        setFollowers(data.followerCount);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={toggle}
      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition ${
        following
          ? "border border-[#00E5FF] bg-[#00E5FF]/15 text-[#4DF0FF]"
          : "bg-[#FF1E8E] text-white hover:bg-[#ff3ca0]"
      }`}
    >
      {following ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
      {following ? `Following (${followers})` : `Follow (${followers})`}
    </button>
  );
}
