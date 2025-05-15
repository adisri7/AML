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
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response) {
      // Handle specific error cases
      switch (error.response.status) {
        case 401:
          // Unauthorized - clear token and redirect to login
          document.cookie = 'token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
          window.location.href = '/auth/login';
          break;
        case 403:
          // Forbidden - user doesn't have permission
          console.error('Access forbidden:', error.response.data);
          break;
        case 404:
          // Not found - endpoint doesn't exist
          console.error('Endpoint not found:', error.config.url);
          break;
        default:
          console.error('API Error:', error.response.data);
      }
    } else if (error.request) {
      // Request was made but no response received
      console.error('No response received:', error.request);
    } else {
      // Error setting up the request
      console.error('Request setup error:', error.message);
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data: any) => api.post('/auth/register', data),
  login: (data: any) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  checkAuth: () => api.get('/auth/current'),
};

// KYC API
export const kycAPI = {
  submitKYC: (data: FormData) => api.post('/kyc/submit', data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
  getKYCStatus: (userId: string) => api.get(`/kyc/status/${userId}`),
  getPendingVerifications: () => api.get('/kyc/pending-verifications'),
  getAllVerifications: () => api.get('/kyc/all-verifications'),
  verifyKYC: (id: string, data: any) => api.post(`/kyc/verify/${id}`, data),
  getDocument: (url: string) => api.get(url, { responseType: 'blob' }),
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