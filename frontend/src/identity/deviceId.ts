import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';

const KEY = 'dishup.device_id';

let cached: string | null = null;

/**
 * Returns a stable device UUID, generating and persisting one on first launch.
 * Prefers SecureStore; falls back to AsyncStorage on platforms where SecureStore
 * is unavailable (e.g. web).
 */
export async function getDeviceId(): Promise<string> {
  if (cached) return cached;

  let stored = await safeGet();
  if (!stored) {
    stored = Crypto.randomUUID();
    await safeSet(stored);
  }
  cached = stored;
  return stored;
}

async function safeGet(): Promise<string | null> {
  try {
    const available = await SecureStore.isAvailableAsync();
    if (available) {
      const v = await SecureStore.getItemAsync(KEY);
      if (v) return v;
    }
  } catch {
    // fall through to AsyncStorage
  }
  try {
    return await AsyncStorage.getItem(KEY);
  } catch {
    return null;
  }
}

async function safeSet(value: string): Promise<void> {
  try {
    const available = await SecureStore.isAvailableAsync();
    if (available) {
      await SecureStore.setItemAsync(KEY, value);
      return;
    }
  } catch {
    // fall through
  }
  try {
    await AsyncStorage.setItem(KEY, value);
  } catch {
    // best effort; the in-memory cache still holds it for this session
  }
}
