import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SidemenuState {
  isShowMenu: boolean;
  setIsShowMenu: (value: boolean) => void;
}

// To store the user data who will be updated
export const useSidemenuStore = create<SidemenuState>()(
  persist(
    (set) => ({
      isShowMenu: false,
      setIsShowMenu: (value) => set({ isShowMenu: value }),
    }),
    {
      name: "sidemenu-store", // unique name
      partialize: (state) => ({
        isShowMenu: state.isShowMenu,
      }),
    }
  )
);
