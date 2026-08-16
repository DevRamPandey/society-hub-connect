import axios from 'axios';
import { toast } from 'sonner';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401 && !window.location.pathname.includes('/login')) {
        // Handle unauthorized (auto-logout)
        window.localStorage.removeItem('anupam_session');
        window.location.href = '/login';
      }
      const message = error.response.data?.message || 'Something went wrong';
      if (error.response.status !== 401 || window.location.pathname.includes('/login')) {
         toast.error(message);
      }
    } else {
      toast.error('Network Error: Unable to reach the server.');
    }
    return Promise.reject(error);
  }
);
