import { useExpirationSessionErrorStore } from "@/stores/session.store";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
    // Authorization: `Bearer ${process.env.NEXT_PUBLIC_API_TOKEN}`, // Token de autenticación opcional
  },
});

// Manejar solicitudes y respuestas
axiosInstance.interceptors.request.use(
  (config) => {
    // Puedes agregar lógica aquí, como adjuntar cookies o tokens dinámicos
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error?.response?.status === 401) {
      console.log("🔒 Error 401 detectado", error.response.status);
      setTimeout(() => {
        useExpirationSessionErrorStore.getState().setSessionExpired(true);
      }, 0);
    }

    // Asegúrate de que el error se propague
    return Promise.reject(error);
  }
);

export { axiosInstance as default };
// export default axiosInstance;
