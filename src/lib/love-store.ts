import { create } from "zustand";
import { startMusic, stopMusic } from "./audio";

interface LoveState {
  musicOn: boolean;
  musicStart: () => void;
  musicToggle: () => void;
}

export const useLove = create<LoveState>((set, get) => ({
  musicOn: false,
  musicStart: () => {
    if (get().musicOn) return;
    startMusic();
    set({ musicOn: true });
  },
  musicToggle: () => {
    if (get().musicOn) {
      stopMusic();
      set({ musicOn: false });
    } else {
      startMusic();
      set({ musicOn: true });
    }
  },
}));
