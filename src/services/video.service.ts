import { prisma } from '../prisma/client';
import { HttpError } from '../utils/httpError';
import { buildSearchQuery, buildOrderLinks, OrderLinks } from '../utils/search';
import { buildPageResponse } from '../utils/pagination';
import { deriveCloudinaryThumbnail } from '../utils/cloudinary';

export interface VideoInput {
  title: string;
  videoUrl: string;
  thumbnail?: string | null;
  dishName: string;
  restaurantName: string;
  location: string;
}

interface VideoRow {
  id: string;
  title: string;
  videoUrl: string;
  thumbnail: string | null;
  dishName: string;
  restaurantName: string;
  location: string;
  createdById: string;
  createdAt: Date;
  _count?: { likes: number };
}

export interface VideoDto {
  id: string;
  title: string;
  videoUrl: string;
  thumbnail: string | null;
  dishName: string;
  restaurantName: string;
  location: string;
  createdById: string;
  createdAt: Date;
  likeCount: number;
  searchQuery: string;
  orderLinks: OrderLinks;
  isLiked?: boolean;
  isSaved?: boolean;
}

export const toVideoDto = (
  v: VideoRow,
  ctx: { likedIds?: Set<string>; savedIds?: Set<string> } = {},
): VideoDto => {
  const searchQuery = buildSearchQuery(v.restaurantName, v.dishName, v.location);
  const dto: VideoDto = {
    id: v.id,
    title: v.title,
    videoUrl: v.videoUrl,
    thumbnail: v.thumbnail,
    dishName: v.dishName,
    restaurantName: v.restaurantName,
    location: v.location,
    createdById: v.createdById,
    createdAt: v.createdAt,
    likeCount: v._count?.likes ?? 0,
    searchQuery,
    orderLinks: buildOrderLinks(searchQuery),
  };
  if (ctx.likedIds) dto.isLiked = ctx.likedIds.has(v.id);
  if (ctx.savedIds) dto.isSaved = ctx.savedIds.has(v.id);
  return dto;
};

export const createVideo = async (userId: string, input: VideoInput) => {
  const thumbnail =
    input.thumbnail && input.thumbnail.length > 0
      ? input.thumbnail
      : deriveCloudinaryThumbnail(input.videoUrl);

  const video = await prisma.video.create({
    data: {
      title: input.title,
      videoUrl: input.videoUrl,
      thumbnail,
      dishName: input.dishName,
      restaurantName: input.restaurantName,
      location: input.location,
      createdById: userId,
    },
    include: { _count: { select: { likes: true } } },
  });
  return toVideoDto(video);
};

export const listVideos = async (
  opts: { skip: number; take: number; page: number; limit: number },
  viewerId?: string,
) => {
  const [videos, total] = await Promise.all([
    prisma.video.findMany({
      skip: opts.skip,
      take: opts.take,
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { likes: true } } },
    }),
    prisma.video.count(),
  ]);

  const ctx = await buildViewerContext(viewerId, videos.map((v) => v.id));
  const data = videos.map((v) => toVideoDto(v, ctx));
  return buildPageResponse(data, total, opts.page, opts.limit);
};

export const getVideoById = async (id: string, viewerId?: string) => {
  const video = await prisma.video.findUnique({
    where: { id },
    include: { _count: { select: { likes: true } } },
  });
  if (!video) throw new HttpError(404, 'Video not found');

  const ctx = await buildViewerContext(viewerId, [video.id]);
  return toVideoDto(video, ctx);
};

export const deleteVideo = async (id: string, userId: string) => {
  const video = await prisma.video.findUnique({ where: { id } });
  if (!video) throw new HttpError(404, 'Video not found');
  if (video.createdById !== userId) {
    throw new HttpError(403, 'You do not have permission to delete this video');
  }
  await prisma.video.delete({ where: { id } });
};

export const buildViewerContext = async (
  viewerId: string | undefined,
  videoIds: string[],
) => {
  if (!viewerId || videoIds.length === 0) return {};
  const [likes, saves] = await Promise.all([
    prisma.like.findMany({
      where: { userId: viewerId, videoId: { in: videoIds } },
      select: { videoId: true },
    }),
    prisma.saved.findMany({
      where: { userId: viewerId, videoId: { in: videoIds } },
      select: { videoId: true },
    }),
  ]);
  return {
    likedIds: new Set(likes.map((l) => l.videoId)),
    savedIds: new Set(saves.map((s) => s.videoId)),
  };
};
