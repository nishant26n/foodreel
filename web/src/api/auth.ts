import { request } from './client';
import type { AuthResponse, User } from '../lib/types';

export async function login(email: string, password: string) {
  return request<AuthResponse>('/auth/login', { body: { email, password } });
}

export async function register(email: string, password: string, name: string) {
  return request<AuthResponse>('/auth/register', { body: { email, password, name } });
}

export async function me() {
  return request<{ user: User }>('/auth/me');
}
