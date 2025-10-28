import { create } from "zustand";
import { persist } from "zustand/middleware";

type Route = {
  name: string;
  seller: string;
  userId: number;
  company: string;
};

interface RouteState {
  route: Route | null;
  setRoute: (route: Route) => void;
  clearRoute: () => void;
}

// To store the user data who will be updated
export const useRouteStore = create<RouteState>()(
  persist(
    (set) => ({
      route: null,
      setRoute: (route) => set({ route }),
      clearRoute: () => set({ route: null }),
    }),
    {
      name: "route-store",
      partialize: (state) => ({
        route: state.route,
      }),
    }
  )
);
