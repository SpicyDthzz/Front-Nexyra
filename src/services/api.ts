import axios from 'axios';
import { useAuthStore } from '../lib/authStore';

// Agregada la ruta de Railway como fallback
const API_URL = import.meta.env.VITE_API_URL || 'https://back-spicytechzz-production.up.railway.app/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de Peticiones (Inyecta el token)
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor de Respuestas (Maneja errores globales)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      console.warn('Sesión expirada o no autorizada. Cerrando sesión...');
      useAuthStore.getState().logout();
      // Descomenta la siguiente línea si quieres forzar la redirección
      // window.location.href = '/login'; 
    }
    const errorMessage = error.response?.data?.message || error.response?.data?.error || error.message || 'Ocurrió un error inesperado';
    return Promise.reject(new Error(errorMessage));
  }
);

export default api;