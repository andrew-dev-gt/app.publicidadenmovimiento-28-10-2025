import { create } from "zustand";
import { persist } from "zustand/middleware";

interface MenuState {
  currentMenuName: string | null;
  setCurrentMenuName: (name: string) => void;
}

// export const useCurrentMenuStore = create<MenuState>((set) => ({
//   currentMenuName: null, // Default value
//   setCurrentMenuName: (name: string) => set({ currentMenuName: name }),
// }));

export const useCurrentMenuStore = create<MenuState>()(
  persist(
    (set) => ({
      currentMenuName: null, // Default value
      setCurrentMenuName: (name: string | null) =>
        set({ currentMenuName: name }),
    }),
    {
      name: "menu-storage", // nombre único para el almacenamiento
    }
  )
);
