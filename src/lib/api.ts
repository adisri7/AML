import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    // Get token from cookie
    const token = document.cookie.split('; ').find(row => row.startsWith('token='))?.split('=')[1];
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Clear any existing auth state
      document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  checkAuth: () => api.get('/auth/check'),
};

// KYC API
export const kycAPI = {
  submitKYC: (data: FormData) => api.post('/kyc/submit', data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  getKYCStatus: () => api.get('/kyc/status'),
  getPendingVerifications: () => api.get('/kyc/pending-verifications'),
  verifyKYC: (id: string, data: any) => api.post(`/kyc/verify/${id}`, data),
};

// Transactions API
export const transactionsAPI = {
  getTransactions: (params: any) => api.get('/transactions/transactions', { params }),
  getTransaction: (id: string) => api.get(`/transactions/transactions/${id}`),
  createTransaction: (data: any) => api.post('/transactions/transactions', data),
  updateTransaction: (id: string, data: any) => api.put(`/transactions/transactions/${id}`, data),
  getTransactionStats: () => api.get('/transactions/stats'),
};

// Alerts API
export const alertsAPI = {
  getAlerts: (params: any) => api.get('/alerts', { params }),
  getAlert: (id: string) => api.get(`/alerts/${id}`),
  updateAlert: (id: string, data: any) => api.put(`/alerts/${id}`, data),
};

export default api;