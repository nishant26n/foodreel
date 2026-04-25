import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import type { Comment, Video } from '../lib/types';
import * as videosApi from './videos';
import * as authApi from './auth';
import { useAuth } from '../store/auth';

export const qk = {
  feed: ['feed'] as const,
  comments: (videoId: string) => ['comments', videoId] as const,
};

async function fetchFeed(): Promise<Video[]> {
  // Use listVideos (recent-first) so newly uploaded reels appear immediately.
  // /feed is a recommendation endpoint that filters by like history and may
  // exclude the user's own uploads.
  const list = await videosApi.listVideos(1, 50);
  return list.data;
}

export function useFeed() {
  const token = useAuth((s) => s.token);
  return useQuery({
    queryKey: qk.feed,
    queryFn: fetchFeed,
    enabled: !!token,
    staleTime: 60_000,
    gcTime: Infinity,
  });
}

export function useComments(videoId: string | null) {
  return useQuery({
    queryKey: videoId ? qk.comments(videoId) : ['comments', 'none'],
    queryFn: async () => (videoId ? (await videosApi.listComments(videoId)).data : []),
    enabled: !!videoId,
    staleTime: 30_000,
  });
}

function patchFeedVideo(qc: QueryClient, next: Video) {
  qc.setQueryData<Video[]>(qk.feed, (prev) =>
    prev ? prev.map((v) => (v.id === next.id ? { ...v, ...next } : v)) : prev,
  );
}

export function useToggleLike() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (video: Video) => videosApi.toggleLike(video.id),
    onMutate: async (video) => {
      await qc.cancelQueries({ queryKey: qk.feed });
      const prev = qc.getQueryData<Video[]>(qk.feed);
      const wasLiked = !!video.isLiked;
      patchFeedVideo(qc, {
        ...video,
        isLiked: !wasLiked,
        likeCount: video.likeCount + (wasLiked ? -1 : 1),
      });
      return { prev };
    },
    onError: (_err, _video, ctx) => {
      if (ctx?.prev) qc.setQueryData(qk.feed, ctx.prev);
    },
    onSuccess: (res, video) => {
      patchFeedVideo(qc, { ...video, isLiked: res.liked, likeCount: res.likeCount });
    },
  });
}

export function useToggleSave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (video: Video) => videosApi.toggleSave(video.id),
    onMutate: async (video) => {
      await qc.cancelQueries({ queryKey: qk.feed });
      const prev = qc.getQueryData<Video[]>(qk.feed);
      patchFeedVideo(qc, { ...video, isSaved: !video.isSaved });
      return { prev };
    },
    onError: (_err, _video, ctx) => {
      if (ctx?.prev) qc.setQueryData(qk.feed, ctx.prev);
    },
    onSuccess: (res, video) => {
      patchFeedVideo(qc, { ...video, isSaved: res.saved });
    },
  });
}

export function useRecordWatch() {
  return useMutation({
    mutationFn: (videoId: string) => videosApi.recordWatch(videoId, 1),
  });
}

export function useUploadVideo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (form: videosApi.UploadVideoForm) => videosApi.uploadVideo(form),
    onSuccess: (res) => {
      qc.setQueryData<Video[]>(qk.feed, (prev) =>
        prev ? [res.data, ...prev] : [res.data],
      );
    },
  });
}

export function usePostComment(videoId: string | null) {
  const qc = useQueryClient();
  const user = useAuth((s) => s.user);
  return useMutation({
    mutationFn: async (text: string) => {
      if (!videoId) throw new Error('No video selected');
      return videosApi.createComment(videoId, text);
    },
    onMutate: async (text) => {
      if (!videoId) return { prev: undefined as Comment[] | undefined };
      await qc.cancelQueries({ queryKey: qk.comments(videoId) });
      const prev = qc.getQueryData<Comment[]>(qk.comments(videoId));
      const optimistic: Comment = {
        id: `tmp-${Date.now()}`,
        text,
        createdAt: new Date().toISOString(),
        user: {
          id: user?.id ?? 'me',
          name: user?.name ?? null,
          email: user?.email ?? '',
        },
      };
      qc.setQueryData<Comment[]>(qk.comments(videoId), (cur) =>
        cur ? [optimistic, ...cur] : [optimistic],
      );
      return { prev, optimisticId: optimistic.id };
    },
    onError: (_err, _text, ctx) => {
      if (videoId && ctx?.prev !== undefined) qc.setQueryData(qk.comments(videoId), ctx.prev);
    },
    onSuccess: (created, _text, ctx) => {
      if (!videoId) return;
      qc.setQueryData<Comment[]>(qk.comments(videoId), (cur) =>
        cur ? cur.map((c) => (c.id === ctx?.optimisticId ? created : c)) : [created],
      );
    },
  });
}

export function useLogin() {
  const setAuth = useAuth((s) => s.setAuth);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authApi.login(email, password),
    onSuccess: ({ user, token }) => {
      setAuth(user, token);
      qc.invalidateQueries({ queryKey: qk.feed });
    },
  });
}

export function useRegister() {
  const setAuth = useAuth((s) => s.setAuth);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ email, password, name }: { email: string; password: string; name: string }) =>
      authApi.register(email, password, name),
    onSuccess: ({ user, token }) => {
      setAuth(user, token);
      qc.invalidateQueries({ queryKey: qk.feed });
    },
  });
}
