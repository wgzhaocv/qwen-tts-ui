"use client";

import { useRef, useEffect } from "react";

interface WaveformVisualizerProps {
  analyser: AnalyserNode | null;
  isRecording: boolean;
}

const WAVE_COLOR = "oklch(0.7 0.15 170)";
const IDLE_COLOR = "oklch(0.4 0.05 170)";

export function WaveformVisualizer({
  analyser,
  isRecording,
}: WaveformVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      // Reset transform before scaling to avoid cumulative DPR scaling on each resize.
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const dataArray = analyser ? new Uint8Array(analyser.fftSize) : null;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      // Clear with transparency so background shows through
      ctx.clearRect(0, 0, w, h);

      if (analyser && dataArray && isRecording) {
        analyser.getByteTimeDomainData(dataArray);

        ctx.lineWidth = 2;
        ctx.strokeStyle = WAVE_COLOR;
        ctx.beginPath();

        const sliceWidth = w / dataArray.length;
        let x = 0;

        for (let i = 0; i < dataArray.length; i++) {
          const v = dataArray[i] / 128.0;
          const y = (v * h) / 2;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
          x += sliceWidth;
        }

        ctx.lineTo(w, h / 2);
        ctx.stroke();
      } else {
        // Idle: draw flat line
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = IDLE_COLOR;
        ctx.beginPath();
        ctx.moveTo(0, h / 2);
        ctx.lineTo(w, h / 2);
        ctx.stroke();
      }

      animationRef.current = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationRef.current);
      observer.disconnect();
    };
  }, [analyser, isRecording]);

  return (
    <canvas ref={canvasRef} className="w-full h-24 rounded-md bg-muted/30" />
  );
}
