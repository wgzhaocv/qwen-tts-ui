const API_BASE = "/api/tts";

// ---- Basic TTS ----

export async function generateTTS(params: {
  text: string;
  voice: string;
  language: string;
  format?: string;
  model_size?: string;
}): Promise<Blob> {
  const res = await fetch(`${API_BASE}/tts/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.blob();
}

export function streamTTS(params: {
  text: string;
  voice: string;
  language: string;
  model_size?: string;
}): { url: string; init: RequestInit } {
  return {
    url: `${API_BASE}/tts/stream`,
    init: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    },
  };
}

// ---- Voice Clone ----

export async function generateClone(params: {
  text: string;
  language: string;
  format?: string;
  model_size?: string;
  voice_id?: string;
  audio?: File;
  audio_text?: string;
}): Promise<Blob> {
  const fd = new FormData();
  fd.append("text", params.text);
  fd.append("language", params.language);
  if (params.format) fd.append("format", params.format);
  if (params.model_size) fd.append("model_size", params.model_size);
  if (params.voice_id) fd.append("voice_id", params.voice_id);
  if (params.audio) fd.append("audio", params.audio);
  if (params.audio_text) fd.append("audio_text", params.audio_text);

  const res = await fetch(`${API_BASE}/clone/generate`, {
    method: "POST",
    body: fd,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.blob();
}

export function streamClone(params: {
  text: string;
  language: string;
  model_size?: string;
  voice_id?: string;
  audio?: File;
  audio_text?: string;
}): { url: string; init: RequestInit } {
  const fd = new FormData();
  fd.append("text", params.text);
  fd.append("language", params.language);
  if (params.model_size) fd.append("model_size", params.model_size);
  if (params.voice_id) fd.append("voice_id", params.voice_id);
  if (params.audio) fd.append("audio", params.audio);
  if (params.audio_text) fd.append("audio_text", params.audio_text);
  return {
    url: `${API_BASE}/clone/stream`,
    init: { method: "POST", body: fd },
  };
}

// ---- Transcribe ----

export async function transcribeAudio(params: {
  audio: File | Blob;
  language?: string;
}): Promise<{ text: string; language: string }> {
  const fd = new FormData();
  fd.append("audio", params.audio);
  if (params.language) fd.append("language", params.language);

  const res = await fetch(`${API_BASE}/transcribe`, {
    method: "POST",
    body: fd,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

// ---- VoiceDesign ----

export async function generateDesign(params: {
  text: string;
  voice_description: string;
  language: string;
  format?: string;
}): Promise<Blob> {
  const res = await fetch(`${API_BASE}/design/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.blob();
}

export function streamDesign(params: {
  text: string;
  voice_description: string;
  language: string;
}): { url: string; init: RequestInit } {
  return {
    url: `${API_BASE}/design/stream`,
    init: {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    },
  };
}

// ---- Voices CRUD ----

export interface VoiceInfo {
  voice_id: string;
  name: string;
  description: string;
  audio_text: string;
  created_at: string;
}

export async function listVoices(): Promise<VoiceInfo[]> {
  const res = await fetch(`${API_BASE}/voices`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function createVoice(params: {
  name: string;
  audio: File | Blob;
  audio_text?: string;
  description?: string;
}): Promise<VoiceInfo> {
  const fd = new FormData();
  fd.append("name", params.name);
  fd.append("audio", params.audio);
  if (params.audio_text) fd.append("audio_text", params.audio_text);
  if (params.description) fd.append("description", params.description);

  const res = await fetch(`${API_BASE}/voices`, {
    method: "POST",
    body: fd,
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function updateVoice(
  voiceId: string,
  params: { name?: string; description?: string; audio_text?: string },
): Promise<VoiceInfo> {
  const res = await fetch(`${API_BASE}/voices/${voiceId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export async function deleteVoice(voiceId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/voices/${voiceId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(await res.text());
}

// ---- Status ----

export async function getHealth(): Promise<{ status: string }> {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}

export interface ModelStatus {
  [key: string]: {
    model_id: string;
    loaded: boolean;
  };
}

export async function getModels(): Promise<ModelStatus> {
  const res = await fetch(`${API_BASE}/models`);
  if (!res.ok) throw new Error(await res.text());
  return res.json();
}
