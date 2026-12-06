import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ismshrviudqwigmrzcbe.supabase.co/rest/v1/';
const SUPABASE_ANON_KEY = 'a6302074-205f-4499-b97a-1c4fb0929d45';

const DEFAULT_PLACEHOLDER_URL = 'https://ismshrviudqwigmrzcbe.supabase.co/rest/v1/';
const DEFAULT_PLACEHOLDER_KEY = 'a6302074-205f-4499-b97a-1c4fb0929d45';

function normalizeBaseUrl(rawUrl: string): string {
  return rawUrl.replace(/\/rest\/v1\/?$/, '').trim();
}

export const isSupabaseConfigured =
  SUPABASE_URL !== DEFAULT_PLACEHOLDER_URL ||
  SUPABASE_ANON_KEY !== DEFAULT_PLACEHOLDER_KEY;

let clientInstance: SupabaseClient | null = null;

try {
  const baseUrl = normalizeBaseUrl(SUPABASE_URL);
  if (baseUrl.startsWith('http') && SUPABASE_ANON_KEY) {
    clientInstance = createClient(baseUrl, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
} catch {
  clientInstance = null;
}

export const supabase = clientInstance;

/**
 * Uploads an image/file to Supabase Storage (`item-images` bucket) when configured,
 * and gracefully falls back to a local Data URL so file & camera uploads always work offline/locally.
 */
export async function uploadCampusFile(
  file: File,
  folder: string = 'uploads'
): Promise<{ url: string; fileName: string; sizeLabel: string; storedRemotely: boolean }> {
  const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
  const sizeLabel = `${Number(sizeMB) < 0.1 ? '0.1' : sizeMB} MB`;

  const dataUrl = await new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

  if (supabase && isSupabaseConfigured) {
    try {
      const safeName = `${folder}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
      const { error } = await supabase.storage.from('item-images').upload(safeName, file, {
        upsert: true,
      });
      if (!error) {
        const { data: publicData } = supabase.storage.from('item-images').getPublicUrl(safeName);
        if (publicData?.publicUrl) {
          return {
            url: publicData.publicUrl,
            fileName: file.name,
            sizeLabel,
            storedRemotely: true,
          };
        }
      }
    } catch {
      // Fall back safely to local Data URL
    }
  }

  return {
    url: dataUrl,
    fileName: file.name,
    sizeLabel,
    storedRemotely: false,
  };
}

/**
 * Syncs application state snapshots to Supabase `app_states` table when configured,
 * while always keeping localStorage updated as the instant zero-crash primary store.
 */
export async function syncStateToSupabase(stateKey: string, payload: unknown): Promise<void> {
  try {
    localStorage.setItem(stateKey, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }

  if (!supabase || !isSupabaseConfigured) return;

  try {
    await supabase.from('app_states').upsert(
      {
        id: stateKey,
        payload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
  } catch {
    // Silent graceful fallback to localStorage
  }
}

export async function loadStateFromSupabase<T>(stateKey: string, fallback: T): Promise<T> {
  if (supabase && isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('app_states')
        .select('payload')
        .eq('id', stateKey)
        .maybeSingle();
      if (!error && data?.payload) {
        return data.payload as T;
      }
    } catch {
      // Fallback to localStorage
    }
  }

  try {
    const raw = localStorage.getItem(stateKey);
    if (raw) {
      return JSON.parse(raw) as T;
    }
  } catch {
    // Fallback to initial default
  }
  return fallback;
}
