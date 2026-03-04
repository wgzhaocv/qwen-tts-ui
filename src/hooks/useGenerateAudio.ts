"use client";

import { useState, useCallback, useEffect, useRef } from "react";

interface GenerateState {
  isGenerating: boolean;
  audioURL: string | null;
  error: string | null;
}

export function useGenerateAudio() {
  const [state, setState] = useState<GenerateState>({
    isGenerating: false,
    audioURL: null,
    error: null,
  });
  const prevURL = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (prevURL.current) {
        URL.revokeObjectURL(prevURL.current);
        prevURL.current = null;
      }
    };
  }, []);

  const generate = useCallback(async (fetcher: () => Promise<Blob>) => {
    // Revoke old URL
    if (prevURL.current) {
      URL.revokeObjectURL(prevURL.current);
      prevURL.current = null;
    }
    setState({ isGenerating: true, audioURL: null, error: null });

    try {
      const blob = await fetcher();
      const url = URL.createObjectURL(blob);
      prevURL.current = url;
      setState({ isGenerating: false, audioURL: url, error: null });
      return url;
    } catch (err) {
      setState({
        isGenerating: false,
        audioURL: null,
        error: (err as Error).message,
      });
      return null;
    }
  }, []);

  return { ...state, generate };
}
