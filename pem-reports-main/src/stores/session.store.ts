import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ExpiratedSessionErrorState {
  isSessionExpired: boolean;
  setSessionExpired: (value: boolean) => void;
}

// use only to know if we get a 401 error which means the session has expired
export const useExpirationSessionErrorStore =
  create<ExpiratedSessionErrorState>((set) => ({
    isSessionExpired: false,
    setSessionExpired: (value) => set({ isSessionExpired: value }),
  }));

// Crear un estado para guardar la informacion del usuario
// this represents the user object in the local storage
type SessionUser = {
  id: number;
  name: string;
  lastname: string;
  email: string;
  role: string;
};
interface SessionUserState {
  session: SessionUser | null;
  setSession: (user: SessionUser) => void;
  clearSession: () => void;
}
// To store the user data in the local storage
export const useSessionStore = create<SessionUserState>()(
  persist(
    (set) => ({
      session: null,
      setSession: (session) => set({ session }),
      clearSession: () => set({ session: null }),
    }),
    {
      name: "session-store", // unique name
      partialize: (state) => ({
        session: state.session,
      }),
    }
  )
);
// export const useUserStore = create<SessionUserState>((set) => ({
//   user: null,
//   setUser: (user) => set({ user }),
//   clearUser: () => set({ user: null }),
// }));
