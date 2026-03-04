import { SAMPLE_RATE } from "./constants";

export function decodePCM16(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

export function encodeWAV(
  samples: Float32Array,
  sampleRate = SAMPLE_RATE,
): Blob {
  const int16 = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }

  const buffer = new ArrayBuffer(44 + int16.length * 2);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, "RIFF");
  view.setUint32(4, 36 + int16.length * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, int16.length * 2, true);

  const output = new Uint8Array(buffer);
  output.set(new Uint8Array(int16.buffer), 44);

  return new Blob([buffer], { type: "audio/wav" });
}

export function createAudioURL(blob: Blob): string {
  return URL.createObjectURL(blob);
}

export function revokeAudioURL(url: string) {
  URL.revokeObjectURL(url);
}

export function blobToWavFile(blob: Blob, filename = "recording.wav"): File {
  return new File([blob], filename, { type: "audio/wav" });
}
