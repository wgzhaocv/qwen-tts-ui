"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { encodeWAV } from "@/lib/audio-utils";

interface RecorderState {
  isRecording: boolean;
  duration: number;
  blob: Blob | null;
  error: string | null;
}

export interface AudioDevice {
  deviceId: string;
  label: string;
}

export function useAudioRecorder() {
  const [state, setState] = useState<RecorderState>({
    isRecording: false,
    duration: 0,
    blob: null,
    error: null,
  });
  const [devices, setDevices] = useState<AudioDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>("");
  const [analyserNode, setAnalyserNode] = useState<AnalyserNode | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef(0);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const clearDurationTimer = useCallback(() => {
    if (!timerRef.current) return;
    clearInterval(timerRef.current);
    timerRef.current = null;
  }, []);

  const cleanupStreamAndContext = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close();
      audioContextRef.current = null;
    }
    mediaRecorderRef.current = null;
  }, []);

  const refreshDevices = useCallback(async () => {
    try {
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = allDevices
        .filter((d) => d.kind === "audioinput")
        .map((d, i) => ({
          deviceId: d.deviceId,
          label: d.label || `マイク ${i + 1}`,
        }));
      setDevices(audioInputs);
    } catch {
      // ignore — permissions not yet granted
    }
  }, []);

  // Initial device enumeration + devicechange listener
  useEffect(() => {
    refreshDevices();
    navigator.mediaDevices.addEventListener("devicechange", refreshDevices);
    return () => {
      navigator.mediaDevices.removeEventListener(
        "devicechange",
        refreshDevices,
      );
      clearDurationTimer();
      cleanupStreamAndContext();
    };
  }, [refreshDevices, clearDurationTimer, cleanupStreamAndContext]);

  const start = useCallback(async () => {
    try {
      const constraints: MediaStreamConstraints = {
        audio: selectedDeviceId
          ? { deviceId: { exact: selectedDeviceId } }
          : true,
      };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      chunksRef.current = [];

      // Re-enumerate devices after permission grant (labels become available)
      refreshDevices();

      // Create AudioContext + AnalyserNode for waveform visualization
      const ctx = new AudioContext();
      audioContextRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      setAnalyserNode(analyser);

      const recorder = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const webmBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        clearDurationTimer();
        cleanupStreamAndContext();
        setAnalyserNode(null);

        // Convert WebM → WAV using Web Audio API
        let blob: Blob;
        let decodeCtx: AudioContext | null = null;
        try {
          const arrayBuffer = await webmBlob.arrayBuffer();
          decodeCtx = new AudioContext();
          const audioBuffer = await decodeCtx.decodeAudioData(arrayBuffer);
          const float32 = audioBuffer.getChannelData(0);
          blob = encodeWAV(float32, audioBuffer.sampleRate);
        } catch {
          // Fallback to WebM if conversion fails
          blob = webmBlob;
        } finally {
          if (decodeCtx) {
            void decodeCtx.close();
          }
        }

        setState((s) => ({ ...s, isRecording: false, blob }));
      };

      recorder.start(100);
      startTimeRef.current = Date.now();
      setState({ isRecording: true, duration: 0, blob: null, error: null });

      timerRef.current = setInterval(() => {
        setState((s) => ({
          ...s,
          duration: (Date.now() - startTimeRef.current) / 1000,
        }));
      }, 100);
    } catch (err) {
      clearDurationTimer();
      cleanupStreamAndContext();
      setAnalyserNode(null);
      setState((s) => ({
        ...s,
        isRecording: false,
        error: (err as Error).message,
      }));
    }
  }, [
    selectedDeviceId,
    refreshDevices,
    clearDurationTimer,
    cleanupStreamAndContext,
  ]);

  const stop = useCallback(() => {
    clearDurationTimer();
    mediaRecorderRef.current?.stop();
  }, [clearDurationTimer]);

  const reset = useCallback(() => {
    clearDurationTimer();
    cleanupStreamAndContext();
    setAnalyserNode(null);
    setState({ isRecording: false, duration: 0, blob: null, error: null });
  }, [clearDurationTimer, cleanupStreamAndContext]);

  const selectDevice = useCallback((deviceId: string) => {
    setSelectedDeviceId(deviceId);
  }, []);

  return {
    ...state,
    start,
    stop,
    reset,
    devices,
    selectedDeviceId,
    selectDevice,
    analyserNode,
  };
}
