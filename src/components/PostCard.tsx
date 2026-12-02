import { MapPin, MessageSquare } from "lucide-react";
import Link from "next/link";
import { RolePill } from "@/components/SiteHeader";
import { StarRatingDisplay } from "@/components/StarRating";
import { StreetAvatar } from "@/components/StreetAvatar";
import { POST_TYPE_META, parseJsonArray, type PostType } from "@/lib/constants";

export interface PostCardData {
  id: string;
  title: string;
  description: string;
  postType: string;
  imageUrl: string;
  styleTagsJson: string;
  avgRating: number;
  ratingCount: number;
  commentCount: number;
  createdAt: string | Date;
  creditedArtistName?: string | null;
  creditedArtist?: {
    handle: string;
    displayName: string;
  } | null;
  author: {
    handle: string;
    displayName: string;
    avatarUrl: string;
    role: string;
  };
  city: {
    slug: string;
    name: string;
  };
  spot?: {
    id: string;
    title: string;
    neighborhood: string;
    wallType: string;
  } | null;
}

export function PostCard({ post }: { post: PostCardData }) {
  const typeMeta =
    POST_TYPE_META[(post.postType as PostType) || "ARTIST_PIECE"] ??
    POST_TYPE_META.ARTIST_PIECE;
  const tags = parseJsonArray(post.styleTagsJson).slice(0, 3);

  return (
    <article className="neon-card group flex flex-col overflow-hidden rounded-2xl transition duration-200 hover:-translate-y-0.5 hover:border-[#FF1E8E]/70">
      <Link href={`/post/${post.id}`} className="relative block aspect-[16/10] overflow-hidden bg-[#0C0C15]">
        <img
          src={post.imageUrl}
          alt={post.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide backdrop-blur-md ${typeMeta.badgeClass}`}
          >
            {typeMeta.label}
          </span>
          <span className="rounded-full border border-white/15 bg-[#08080F]/80 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-100 backdrop-blur-md">
            {post.city.name}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link
              href={`/post/${post.id}`}
              className="line-clamp-1 text-base font-bold text-white transition hover:text-[#FFD400]"
            >
              {post.title}
            </Link>
          </div>

          <p className="mt-1.5 line-clamp-2 text-xs text-zinc-300">{post.description}</p>

          {post.postType === "PHOTOGRAPH" && (post.creditedArtist || post.creditedArtistName) && (
            <p className="mt-2 text-xs text-zinc-400">
              Wall Artist:{" "}
              {post.creditedArtist ? (
                <Link
                  href={`/u/${post.creditedArtist.handle}`}
                  className="font-semibold text-[#FF6BB5] hover:underline"
                >
                  @{post.creditedArtist.handle}
                </Link>
              ) : (
                <span className="font-semibold text-zinc-200">{post.creditedArtistName}</span>
              )}
            </p>
          )}

          {tags.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md bg-[#232338] px-2 py-0.5 text-[11px] font-medium text-zinc-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 border-t border-[#26263A] pt-3">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/u/${post.author.handle}`}
              className="flex min-w-0 items-center gap-2 hover:opacity-90"
            >
              <StreetAvatar
                src={post.author.avatarUrl}
                alt={post.author.displayName}
                role={post.author.role}
                size="xs"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">
                  @{post.author.handle}
                </p>
              </div>
              <RolePill role={post.author.role} />
            </Link>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2">
            <StarRatingDisplay rating={post.avgRating} count={post.ratingCount} />

            <div className="flex items-center gap-3 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1">
                <MessageSquare className="h-3.5 w-3.5" />
                {post.commentCount}
              </span>
              {post.spot && (
                <Link
                  href={`/map?city=${post.city.slug}&spot=${post.spot.id}`}
                  className="inline-flex items-center gap-1 text-[#00E5FF] hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5" />
                  Pin
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
