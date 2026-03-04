"use client";

import { useState, useEffect, useCallback } from "react";
import {
  listVoices,
  createVoice,
  updateVoice,
  deleteVoice,
  type VoiceInfo,
} from "@/lib/api";

interface UseVoicesOptions {
  enabled?: boolean;
}

export function useVoices(options: UseVoicesOptions = {}) {
  const { enabled = true } = options;
  const [voices, setVoices] = useState<VoiceInfo[]>([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const data = await listVoices();
      setVoices(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    void refresh();
  }, [enabled, refresh]);

  const add = useCallback(
    async (params: Parameters<typeof createVoice>[0]) => {
      const voice = await createVoice(params);
      await refresh();
      return voice;
    },
    [refresh],
  );

  const update = useCallback(
    async (
      voiceId: string,
      params: { name?: string; description?: string; audio_text?: string },
    ) => {
      const voice = await updateVoice(voiceId, params);
      await refresh();
      return voice;
    },
    [refresh],
  );

  const remove = useCallback(
    async (voiceId: string) => {
      await deleteVoice(voiceId);
      await refresh();
    },
    [refresh],
  );

  const effectiveLoading = enabled ? loading : false;

  return {
    voices,
    loading: effectiveLoading,
    error,
    refresh,
    add,
    update,
    remove,
  };
}
