import { EditableUser } from "@/types/types";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UserState {
  user: EditableUser | null;
  setUser: (user: EditableUser) => void;
  clearUser: () => void;
}

// To store the user data who will be updated
export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
    }),
    {
      name: "user-store", // unique name
      partialize: (state) => ({
        user: state.user,
      }),
    }
  )
);
