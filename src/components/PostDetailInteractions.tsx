"use client";

import { Flag, Heart, MessageSquare, Send, ThumbsUp } from "lucide-react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BadgeStrip, type BadgeItem } from "@/components/BadgeStrip";
import { RolePill } from "@/components/SiteHeader";
import { StarRatingDisplay, StarRatingInput } from "@/components/StarRating";

interface ReviewItem {
  id: string;
  stars: number;
  body: string;
  likeCount: number;
  likedByMe: boolean;
  createdAt: string;
  reviewer: {
    id: string;
    handle: string;
    displayName: string;
    avatarUrl: string;
    role: string;
    badges?: BadgeItem[];
  };
}

interface CommentItem {
  id: string;
  body: string;
  createdAt: string;
  author: {
    id: string;
    handle: string;
    displayName: string;
    avatarUrl: string;
    role: string;
    badges?: BadgeItem[];
  };
  replies: Array<{
    id: string;
    body: string;
    createdAt: string;
    author: {
      id: string;
      handle: string;
      displayName: string;
      avatarUrl: string;
      role: string;
    };
  }>;
}

export function PostDetailInteractions({
  postId,
  authorId,
  initialAvgRating,
  initialRatingCount,
  initialReviews,
  initialComments,
}: {
  postId: string;
  authorId: string;
  initialAvgRating: number;
  initialRatingCount: number;
  initialReviews: ReviewItem[];
  initialComments: CommentItem[];
}) {
  const { data: session } = useSession();
  const router = useRouter();

  const [avgRating, setAvgRating] = useState(initialAvgRating);
  const [ratingCount, setRatingCount] = useState(initialRatingCount);
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [comments, setComments] = useState<CommentItem[]>(initialComments);

  const [stars, setStars] = useState(5);
  const [critique, setCritique] = useState("");
  const [reviewMsg, setReviewMsg] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const [commentBody, setCommentBody] = useState("");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [submittingComment, setSubmittingComment] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("");
  const [reportDone, setReportDone] = useState(false);

  const isOwnPost = session?.user?.id === authorId;

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user) {
      router.push("/auth/signin");
      return;
    }
    setSubmittingReview(true);
    setReviewMsg(null);
    try {
      const res = await fetch(`/api/posts/${postId}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stars, body: critique }),
      });
      const data = await res.json();
      if (!res.ok) {
        setReviewMsg(data.error || "Could not submit review");
        return;
      }
      setAvgRating(data.updatedPost.avgRating);
      setRatingCount(data.updatedPost.ratingCount);

      const newReview: ReviewItem = {
        id: data.review.id,
        stars: data.review.stars,
        body: data.review.body,
        likeCount: data.review.likeCount,
        likedByMe: false,
        createdAt: data.review.createdAt,
        reviewer: data.review.reviewer,
      };
      setReviews((prev) => {
        const filtered = prev.filter((r) => r.reviewer.id !== newReview.reviewer.id);
        return [newReview, ...filtered];
      });
      setCritique("");
      setReviewMsg("Rating & critique saved! Reviewers earn Wall Rank points + Helpful Like bonuses.");
    } finally {
      setSubmittingReview(false);
    }
  }

  async function toggleReviewLike(reviewId: string) {
    if (!session?.user) {
      router.push("/auth/signin");
      return;
    }
    const res = await fetch(`/api/reviews/${reviewId}/like`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Unable to like review");
      return;
    }
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId ? { ...r, likeCount: data.likeCount, likedByMe: data.liked } : r
      )
    );
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user) {
      router.push("/auth/signin");
      return;
    }
    if (!commentBody.trim()) return;
    setSubmittingComment(true);
    try {
      const res = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: commentBody, parentId: replyingTo }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to post comment");
        return;
      }
      const created = data.comment;
      if (replyingTo) {
        setComments((prev) =>
          prev.map((c) =>
            c.id === replyingTo
              ? { ...c, replies: [...c.replies, created] }
              : c
          )
        );
      } else {
        setComments((prev) => [...prev, { ...created, replies: [] }]);
      }
      setCommentBody("");
      setReplyingTo(null);
    } finally {
      setSubmittingComment(false);
    }
  }

  async function submitReport(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user) {
      router.push("/auth/signin");
      return;
    }
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: "POST",
        targetId: postId,
        reason: reportReason,
      }),
    });
    if (res.ok) {
      setReportDone(true);
      setReportReason("");
    }
  }

  return (
    <div className="space-y-8">
      {/* 1-5 Star Rating & Critique Composer */}
      <section className="neon-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-white">Rate &amp; Critique This Piece</h2>
            <p className="text-xs text-zinc-400">
              Rate 1–5 stars. Writing a critique (25+ chars) and earning Helpful Likes boosts your{" "}
              <Link href="/leaderboard?category=REVIEWER" className="text-[#A855F7] underline">
                Reviewer Wall Rank
              </Link>
              .
            </p>
          </div>
          <StarRatingDisplay rating={avgRating} count={ratingCount} size="md" />
        </div>

        {isOwnPost ? (
          <p className="mt-4 rounded-xl border border-[#2A2A3F] bg-[#131320] p-3 text-xs text-zinc-400">
            You cannot rate or review your own piece — share it so the community can score it!
          </p>
        ) : (
          <form onSubmit={submitReview} className="mt-4 space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Your Score:
              </span>
              <StarRatingInput value={stars} onChange={setStars} />
              <span className="text-sm font-bold text-[#FFD400]">{stars} / 5</span>
            </div>

            <textarea
              value={critique}
              onChange={(e) => setCritique(e.target.value)}
              rows={3}
              placeholder="Share your critique on letter flow, line control, color fades, framing, or wall placement..."
              className="w-full rounded-xl border border-[#2A2A3F] bg-[#0D0D17] p-3 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#FF1E8E]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="submit"
                disabled={submittingReview}
                className="rounded-xl bg-[#FF1E8E] px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-[#ff3ca0] disabled:opacity-50"
              >
                {submittingReview ? "Saving..." : session?.user ? "Submit 1-5★ Review" : "Sign In to Rate"}
              </button>
              {reviewMsg && <span className="text-xs font-medium text-[#00E5FF]">{reviewMsg}</span>}
            </div>
          </form>
        )}
      </section>

      {/* Reviews List with Helpful Likes (Bonus Points for Reviewer Leaderboard) */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-extrabold uppercase tracking-wide text-white">
            Community Critiques &amp; Ratings ({reviews.length})
          </h3>
          <span className="text-xs text-zinc-400">
            Like helpful reviews to award +4 bonus Wall Rank pts
          </span>
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-[#2A2A3F] bg-[#12121D] p-6 text-center text-sm text-zinc-400">
            No critiques yet. Drop the first 1–5★ review above!
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((rev) => {
              const isOwnReview = session?.user?.id === rev.reviewer.id;
              return (
                <div
                  key={rev.id}
                  className="neon-card rounded-2xl p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                      href={`/u/${rev.reviewer.handle}`}
                      className="flex items-center gap-2.5 hover:opacity-90"
                    >
                      <img
                        src={rev.reviewer.avatarUrl}
                        alt={rev.reviewer.displayName}
                        className="h-8 w-8 rounded-full object-cover"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-white">
                            {rev.reviewer.displayName}
                          </span>
                          <RolePill role={rev.reviewer.role} />
                          <BadgeStrip badges={rev.reviewer.badges ?? []} compact />
                        </div>
                        <p className="text-xs text-zinc-400">@{rev.reviewer.handle}</p>
                      </div>
                    </Link>

                    <div className="flex items-center gap-3">
                      <StarRatingDisplay rating={rev.stars} />
                      <button
                        type="button"
                        disabled={isOwnReview}
                        onClick={() => toggleReviewLike(rev.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition ${
                          rev.likedByMe
                            ? "border-[#A855F7] bg-[#A855F7]/25 text-[#E9D5FF]"
                            : "border-[#2A2A3F] bg-[#171726] text-zinc-300 hover:border-[#A855F7]"
                        } disabled:opacity-50`}
                        title={isOwnReview ? "Cannot like your own review" : "Like this review (+4 bonus pts)"}
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        <span>{rev.likeCount}</span>
                      </button>
                    </div>
                  </div>
                  {rev.body && (
                    <p className="mt-3 text-sm leading-relaxed text-zinc-200">{rev.body}</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Comments Thread */}
      <section className="neon-card rounded-2xl p-5">
        <h3 className="flex items-center gap-2 text-base font-extrabold uppercase tracking-wide text-white">
          <MessageSquare className="h-4 w-4 text-[#00E5FF]" />
          Street Chatter ({comments.reduce((acc, c) => acc + 1 + c.replies.length, 0)})
        </h3>

        <form onSubmit={submitComment} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={commentBody}
            onChange={(e) => setCommentBody(e.target.value)}
            placeholder={
              replyingTo
                ? "Write a reply to the comment..."
                : "Leave a comment on this piece or spot..."
            }
            className="flex-1 rounded-xl border border-[#2A2A3F] bg-[#0D0D17] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-[#00E5FF]"
          />
          <div className="flex gap-2">
            {replyingTo && (
              <button
                type="button"
                onClick={() => setReplyingTo(null)}
                className="rounded-xl border border-[#2A2A3F] px-3 py-2 text-xs text-zinc-300"
              >
                Cancel Reply
              </button>
            )}
            <button
              type="submit"
              disabled={submittingComment}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#00E5FF] px-4 py-2 text-xs font-extrabold uppercase text-[#08080F] hover:bg-[#5ceeff] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Comment
            </button>
          </div>
        </form>

        <div className="mt-5 space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="rounded-xl border border-[#26263A] bg-[#12121E] p-3.5">
              <div className="flex items-center justify-between">
                <Link
                  href={`/u/${comment.author.handle}`}
                  className="flex flex-wrap items-center gap-2 text-xs font-bold text-white hover:text-[#FFD400]"
                >
                  <img
                    src={comment.author.avatarUrl}
                    alt={comment.author.displayName}
                    className="h-6 w-6 rounded-full"
                  />
                  <span>@{comment.author.handle}</span>
                  <RolePill role={comment.author.role} />
                  <BadgeStrip badges={comment.author.badges ?? []} compact />
                </Link>
                <button
                  type="button"
                  onClick={() => setReplyingTo(comment.id)}
                  className="text-xs font-semibold text-[#00E5FF] hover:underline"
                >
                  Reply
                </button>
              </div>
              <p className="mt-2 text-sm text-zinc-200">{comment.body}</p>

              {comment.replies.length > 0 && (
                <div className="mt-3 space-y-2 border-l-2 border-[#FF1E8E]/40 pl-3">
                  {comment.replies.map((reply) => (
                    <div key={reply.id} className="rounded-lg bg-[#0D0D17] p-2.5">
                      <Link
                        href={`/u/${reply.author.handle}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-[#FFD400]"
                      >
                        <span>@{reply.author.handle}</span>
                        <RolePill role={reply.author.role} />
                      </Link>
                      <p className="mt-1 text-xs text-zinc-300">{reply.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Report Link */}
      <div className="flex justify-end">
        {!reportOpen ? (
          <button
            type="button"
            onClick={() => setReportOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-[#FF3131]"
          >
            <Flag className="h-3.5 w-3.5" />
            Report post or unsafe pin
          </button>
        ) : reportDone ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-[#22C55E]">
            <Heart className="h-3.5 w-3.5" /> Report submitted to Street Pulse moderators.
          </span>
        ) : (
          <form onSubmit={submitReport} className="flex w-full max-w-md gap-2">
            <input
              type="text"
              required
              minLength={5}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Reason (e.g. buffed wall, wrong location, spam)"
              className="flex-1 rounded-lg border border-[#2A2A3F] bg-[#12121D] px-3 py-1.5 text-xs text-white"
            />
            <button
              type="submit"
              className="rounded-lg bg-[#FF3131] px-3 py-1.5 text-xs font-bold text-white"
            >
              Send
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
