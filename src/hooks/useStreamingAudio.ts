"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { decodePCM16, encodeWAV } from "@/lib/audio-utils";
import { SAMPLE_RATE } from "@/lib/constants";

interface StreamingState {
  isStreaming: boolean;
  isPlaying: boolean;
  error: string | null;
  downloadURL: string | null;
}

export function useStreamingAudio() {
  const [state, setState] = useState<StreamingState>({
    isStreaming: false,
    isPlaying: false,
    error: null,
    downloadURL: null,
  });

  const abortRef = useRef<AbortController | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const downloadURLRef = useRef<string | null>(null);
  const nextTimeRef = useRef(0);
  const allSamplesRef = useRef<Float32Array[]>([]);

  const revokeDownloadURL = useCallback(() => {
    if (!downloadURLRef.current) return;
    URL.revokeObjectURL(downloadURLRef.current);
    downloadURLRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      abortRef.current = null;
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
      revokeDownloadURL();
    };
  }, [revokeDownloadURL]);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    setState((s) => ({ ...s, isStreaming: false, isPlaying: false }));
  }, []);

  const stream = useCallback(
    async (url: string, init: RequestInit) => {
      stop();
      revokeDownloadURL();

      setState({
        isStreaming: true,
        isPlaying: true,
        error: null,
        downloadURL: null,
      });

      const abort = new AbortController();
      abortRef.current = abort;
      allSamplesRef.current = [];
      let ctx: AudioContext | null = null;

      try {
        ctx = new AudioContext({ sampleRate: SAMPLE_RATE });
        audioCtxRef.current = ctx;
        nextTimeRef.current = ctx.currentTime + 0.1; // small buffer

        const res = await fetch(url, { ...init, signal: abort.signal });
        if (!res.ok) throw new Error(await res.text());
        if (!res.body) throw new Error("No response body");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const payload = line.slice(6).trim();
            if (payload === "[DONE]") continue;

            try {
              const data = JSON.parse(payload);
              if (!data.audio) continue;

              const samples = decodePCM16(data.audio);
              allSamplesRef.current.push(samples);

              // Schedule playback
              const audioBuffer = ctx.createBuffer(
                1,
                samples.length,
                SAMPLE_RATE,
              );
              audioBuffer.getChannelData(0).set(samples);
              const source = ctx.createBufferSource();
              source.buffer = audioBuffer;
              source.connect(ctx.destination);

              const startTime = Math.max(nextTimeRef.current, ctx.currentTime);
              source.start(startTime);
              nextTimeRef.current = startTime + audioBuffer.duration;
            } catch {
              // skip malformed chunks
            }
          }
        }

        // Build WAV for download
        const totalLen = allSamplesRef.current.reduce(
          (a, b) => a + b.length,
          0,
        );
        const merged = new Float32Array(totalLen);
        let offset = 0;
        for (const chunk of allSamplesRef.current) {
          merged.set(chunk, offset);
          offset += chunk.length;
        }
        const wav = encodeWAV(merged);
        const downloadURL = URL.createObjectURL(wav);
        downloadURLRef.current = downloadURL;

        // Wait for playback to finish
        const remaining =
          nextTimeRef.current - (audioCtxRef.current?.currentTime ?? 0);
        if (remaining > 0) {
          await new Promise((r) => setTimeout(r, remaining * 1000));
        }

        setState({
          isStreaming: false,
          isPlaying: false,
          error: null,
          downloadURL,
        });
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setState((s) => ({
            ...s,
            isStreaming: false,
            isPlaying: false,
            error: (err as Error).message,
          }));
        }
      } finally {
        if (ctx) {
          if (audioCtxRef.current === ctx) {
            audioCtxRef.current = null;
          }
          void ctx.close();
        } else if (audioCtxRef.current) {
          audioCtxRef.current = null;
        }
      }
    },
    [stop, revokeDownloadURL],
  );

  return { ...state, stream, stop };
}
