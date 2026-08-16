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
        // Don't aggressively redirect if we are just checking auth status, or if we are on the landing/public pages
        const isAuthCheck = error.config?.url?.includes('/auth/me');
        const isPublicPage = ['/', '/register', '/contact', '/privacy', '/terms'].includes(window.location.pathname);
        
        if (!isAuthCheck && !isPublicPage) {
          window.localStorage.removeItem('anupam_session');
          window.location.href = '/login';
        }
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
