import { request } from './client';
import type { Comment, PageResponse, Video } from '../lib/types';

export async function listVideos(page = 1, limit = 50) {
  return request<PageResponse<Video>>(`/videos?page=${page}&limit=${limit}`);
}

export async function getFeed() {
  return request<{ data: Video[] }>('/feed');
}

export async function getVideo(id: string) {
  return request<Video>(`/videos/${id}`);
}

export async function toggleLike(id: string) {
  return request<{ liked: boolean; likeCount: number }>(`/videos/${id}/like`, {
    method: 'POST',
  });
}

export async function toggleSave(id: string) {
  return request<{ saved: boolean }>(`/videos/${id}/save`, { method: 'POST' });
}

export async function recordWatch(id: string, watchTime: number) {
  return request<{ ok: true }>(`/videos/${id}/watch`, {
    body: { watchTime },
  });
}

export interface UploadVideoForm {
  file: File;
  title: string;
  dishName: string;
  restaurantName: string;
  location: string;
}

export async function uploadVideo(form: UploadVideoForm) {
  const fd = new FormData();
  fd.append('file', form.file);
  fd.append('title', form.title);
  fd.append('dishName', form.dishName);
  fd.append('restaurantName', form.restaurantName);
  fd.append('location', form.location);
  return request<{ success: true; data: Video }>('/videos/upload', {
    method: 'POST',
    formData: fd,
  });
}

export async function deleteVideo(id: string) {
  return request<void>(`/videos/${id}`, { method: 'DELETE' });
}

export async function listComments(videoId: string) {
  return request<{ data: Comment[] }>(`/videos/${videoId}/comments`);
}

export async function createComment(videoId: string, text: string) {
  return request<Comment>(`/videos/${videoId}/comments`, { body: { text } });
}
