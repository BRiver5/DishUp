import Constants from 'expo-constants';
import axios from 'axios';

import { getDeviceId } from '../identity/deviceId';

/**
 * Base URL of the FastAPI backend.
 *
 * Override per-environment via app.json -> expo.extra.apiBaseUrl.
 * IMPORTANT: on a physical device / Expo Go, `localhost` points at the phone,
 * not your dev machine — set this to your machine's LAN IP, e.g.
 *   "apiBaseUrl": "http://192.168.1.50:8000"
 */
const extra = (Constants.expoConfig?.extra ?? {}) as { apiBaseUrl?: string };
export const API_BASE_URL = extra.apiBaseUrl ?? 'http://localhost:8000';

export const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  timeout: 15000,
});

// Attach the device identity header to every request.
api.interceptors.request.use(async (config) => {
  const deviceId = await getDeviceId();
  config.headers.set('X-Device-Id', deviceId);
  return config;
});

/**
 * Resolve a recipe photo URL returned by the backend into an absolute URL the
 * device can actually load. The backend stores a relative `/media/...` path;
 * we prepend the current API host. Also rewrites any legacy absolute URLs
 * (e.g. saved against `localhost`) onto the current API base.
 */
export function resolveMediaUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  const idx = url.indexOf('/media/');
  if (idx >= 0) return `${API_BASE_URL}${url.slice(idx)}`;
  return url;
}

/** Normalize an axios error into a human-readable message. */
export function errorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const detail = err.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
    if (err.code === 'ECONNABORTED') return 'Request timed out. Check your connection.';
    if (!err.response) return 'Cannot reach the server. Is the backend running?';
    return `Request failed (${err.response.status}).`;
  }
  return 'Something went wrong. Please try again.';
}
