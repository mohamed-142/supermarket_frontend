import client from './client';
import type { ApiResponse, AuthResponse } from '../types';

export const login = (username: string, password: string) =>
  client.post<ApiResponse<AuthResponse>>('/auth/login', { username, password });
