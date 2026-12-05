import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important for session cookies
});

// Handle 401 errors by redirecting to login
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Session expired or not authenticated
      localStorage.removeItem('user');
      localStorage.removeItem('customer');

      // Redirect to appropriate login page
      const isAdmin = window.location.pathname.startsWith('/admin');
      window.location.href = isAdmin ? '/admin/login' : '/login';
    }

    return Promise.reject(error);
  }
);

export const authService = {
  async login(email: string, password: string, type: 'customer' | 'admin') {
    const endpoint = type === 'customer' ? '/auth/login/customer' : '/auth/login/admin';
    const response = await api.post(endpoint, { email, password });
    return response.data;
  },

  async register(data: {
    organizationName: string;
    contactPerson: string;
    email: string;
    phone: string;
    password: string;
    gstin: string;
    billingAddress: {
      line1: string;
      line2?: string;
      city: string;
      state: string;
      pincode: string;
    };
  }) {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  async logout() {
    try {
      await api.post('/auth/logout/admin');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('customer');
    }
  },
};

export default api;
