import { prisma } from '../prisma/client';
import { HttpError } from '../utils/httpError';

const assertVideoExists = async (videoId: string) => {
  const exists = await prisma.video.findUnique({
    where: { id: videoId },
    select: { id: true },
  });
  if (!exists) throw new HttpError(404, 'Video not found');
};

export const toggleLike = async (userId: string, videoId: string) => {
  await assertVideoExists(videoId);

  const existing = await prisma.like.findUnique({
    where: { userId_videoId: { userId, videoId } },
  });

  let liked: boolean;
  if (existing) {
    await prisma.like.delete({ where: { id: existing.id } });
    liked = false;
  } else {
    await prisma.like.create({ data: { userId, videoId } });
    liked = true;
  }

  const likeCount = await prisma.like.count({ where: { videoId } });
  return { liked, likeCount };
};

export const recordWatch = async (userId: string, videoId: string, watchTime: number) => {
  await assertVideoExists(videoId);
  const record = await prisma.watchHistory.create({
    data: { userId, videoId, watchTime },
  });
  return { id: record.id, watchTime: record.watchTime };
};

export const toggleSave = async (userId: string, videoId: string) => {
  await assertVideoExists(videoId);

  const existing = await prisma.saved.findUnique({
    where: { userId_videoId: { userId, videoId } },
  });

  if (existing) {
    await prisma.saved.delete({ where: { id: existing.id } });
    return { saved: false };
  }

  await prisma.saved.create({ data: { userId, videoId } });
  return { saved: true };
};
