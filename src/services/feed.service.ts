import { prisma } from '../prisma/client';
import { buildPageResponse } from '../utils/pagination';
import { toVideoDto, buildViewerContext } from './video.service';

const RECENT_LIKE_LOOKBACK = 50;

interface FeedOpts {
  skip: number;
  take: number;
  page: number;
  limit: number;
}

export const getFeed = async (userId: string, opts: FeedOpts) => {
  const recentLikes = await prisma.like.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: RECENT_LIKE_LOOKBACK,
    include: { video: { select: { dishName: true, id: true } } },
  });

  const preferredDishes = Array.from(
    new Set(recentLikes.map((l) => l.video.dishName)),
  );
  const likedVideoIds = new Set(recentLikes.map((l) => l.video.id));

  // Fallback: no like history → return trending (most-liked) videos
  if (preferredDishes.length === 0) {
    return trendingFeed(userId, opts);
  }

  // Candidate pool: videos in preferred dishes that the user hasn't already liked
  const candidates = await prisma.video.findMany({
    where: {
      dishName: { in: preferredDishes },
      id: { notIn: Array.from(likedVideoIds) },
    },
    include: { _count: { select: { likes: true } } },
  });

  const scored = candidates
    .map((v) => ({
      video: v,
      score: (preferredDishes.includes(v.dishName) ? 1000 : 0) + (v._count?.likes ?? 0),
    }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return b.video.createdAt.getTime() - a.video.createdAt.getTime();
    });

  const paged = scored.slice(opts.skip, opts.skip + opts.take).map((s) => s.video);

  // Top up with trending if not enough preference matches for this page
  let results = paged;
  if (results.length < opts.take) {
    const excludeIds = new Set([
      ...results.map((v) => v.id),
      ...likedVideoIds,
    ]);
    const trending = await prisma.video.findMany({
      where: { id: { notIn: Array.from(excludeIds) } },
      orderBy: [{ likes: { _count: 'desc' } }, { createdAt: 'desc' }],
      take: opts.take - results.length,
      include: { _count: { select: { likes: true } } },
    });
    results = [...results, ...trending];
  }

  const ctx = await buildViewerContext(userId, results.map((v) => v.id));
  const data = results.map((v) => toVideoDto(v, ctx));
  // For page-based pagination on a preference feed, total is an approximation:
  // use candidate count + trending availability. Report candidate count.
  const total = scored.length;
  return buildPageResponse(data, total, opts.page, opts.limit);
};

const trendingFeed = async (userId: string, opts: FeedOpts) => {
  const [videos, total] = await Promise.all([
    prisma.video.findMany({
      skip: opts.skip,
      take: opts.take,
      orderBy: [{ likes: { _count: 'desc' } }, { createdAt: 'desc' }],
      include: { _count: { select: { likes: true } } },
    }),
    prisma.video.count(),
  ]);

  const ctx = await buildViewerContext(userId, videos.map((v) => v.id));
  const data = videos.map((v) => toVideoDto(v, ctx));
  return buildPageResponse(data, total, opts.page, opts.limit);
};
