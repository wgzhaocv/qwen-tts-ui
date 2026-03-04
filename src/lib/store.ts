import { create } from "zustand";

interface SettingsState {
  language: string;
  modelSize: string;
  format: string;
  streaming: boolean;
}

interface SettingsActions {
  setLanguage: (language: string) => void;
  setModelSize: (modelSize: string) => void;
  setFormat: (format: string) => void;
  setStreaming: (streaming: boolean) => void;
}

export const useSettings = create<SettingsState & SettingsActions>((set) => ({
  language: "ja",
  modelSize: "1.7b",
  format: "wav",
  streaming: true,
  setLanguage: (language) => set({ language }),
  setModelSize: (modelSize) => set({ modelSize }),
  setFormat: (format) => set({ format }),
  setStreaming: (streaming) => set({ streaming }),
}));

// Stable action refs — never cause re-renders
export const settingsActions = {
  setLanguage: (v: string) => useSettings.setState({ language: v }),
  setModelSize: (v: string) => useSettings.setState({ modelSize: v }),
  setFormat: (v: string) => useSettings.setState({ format: v }),
  setStreaming: (v: boolean) => useSettings.setState({ streaming: v }),
  /** Read all settings at call-time (for form submission) */
  getSnapshot: () => {
    const { language, modelSize, format, streaming } = useSettings.getState();
    return { language, modelSize, format, streaming };
  },
};
