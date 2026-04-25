import { prisma } from '../prisma/client';
import { HttpError } from '../utils/httpError';

export interface CommentDto {
  id: string;
  text: string;
  createdAt: Date;
  user: {
    id: string;
    name: string | null;
    email: string;
  };
}

const toDto = (c: {
  id: string;
  text: string;
  createdAt: Date;
  user: { id: string; name: string | null; email: string };
}): CommentDto => ({
  id: c.id,
  text: c.text,
  createdAt: c.createdAt,
  user: c.user,
});

const assertVideoExists = async (videoId: string) => {
  const exists = await prisma.video.findUnique({
    where: { id: videoId },
    select: { id: true },
  });
  if (!exists) throw new HttpError(404, 'Video not found');
};

export const listComments = async (videoId: string) => {
  await assertVideoExists(videoId);
  const items = await prisma.comment.findMany({
    where: { videoId },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  return items.map(toDto);
};

export const createComment = async (
  userId: string,
  videoId: string,
  text: string,
) => {
  await assertVideoExists(videoId);
  const trimmed = text.trim();
  if (!trimmed) throw new HttpError(400, 'Comment cannot be empty');
  const created = await prisma.comment.create({
    data: { userId, videoId, text: trimmed },
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  return toDto(created);
};
