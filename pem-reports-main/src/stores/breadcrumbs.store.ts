// This state manages the breadcrumbs in the application (all pages from customer to reports)
import { create } from "zustand";
import { persist } from "zustand/middleware";

type UrlList = {
  path: string;
  text: string;
};

interface BreadcrumbState {
  urlList: UrlList[];
  addUrl: (url: UrlList) => void;
  removeUrl: (item: number) => void;
  clearUrls: () => void;
}

// this store is managed by the breadcrumbs.component
export const useBreadcrumbStore = create<BreadcrumbState>()(
  persist(
    (set) => ({
      urlList: [],
      // Modificación: Agrega la URL solo si no existe en el array
      addUrl: (url) =>
        set((state) => {
          // Verifica si la URL ya existe en el array
          const urlExists = state.urlList.some(
            (item) => item.path === url.path
          );
          if (!urlExists) {
            // Si no existe, agrega la URL
            return { urlList: [...state.urlList, url] };
          }
          // Si ya existe, no hagas cambios
          return state;
        }),
      removeUrl: (item) =>
        set((state) => {
          return {
            urlList: state.urlList.slice(0, item), // deja los elementos antes del item
          };
        }),
      clearUrls: () =>
        set({
          urlList: [],
        }),
    }),
    {
      name: "breadcrumb-store", // Nombre único para el almacenamiento persistente
      partialize: (state) => ({
        urlList: state.urlList, // Solo persiste `urlList`
      }),
    }
  )
);
