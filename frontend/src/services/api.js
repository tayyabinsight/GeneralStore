import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  changePassword: (passwords) => api.put('/auth/change-password', passwords)
};

export const productsAPI = {
  getAll: (params) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
  getByBarcode: (barcode) => api.get(`/products/barcode/${barcode}`),
  getCategories: () => api.get('/products/categories/list')
};

export const inventoryAPI = {
  getAll: (params) => api.get('/inventory', { params }),
  getAlerts: () => api.get('/inventory/alerts'),
  stockIn: (data) => api.post('/inventory/stock-in', data),
  stockOut: (data) => api.post('/inventory/stock-out', data),
  adjust: (data) => api.post('/inventory/adjust', data),
  getHistory: (productId, params) => api.get(`/inventory/history/${productId}`, { params }),
  getValue: () => api.get('/inventory/value')
};

export const ordersAPI = {
  getAll: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, status),
  delete: (id) => api.delete(`/orders/${id}`),
  getTodayStats: () => api.get('/orders/stats/today')
};

export const employeesAPI = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
  getPerformance: (id, params) => api.get(`/employees/${id}/performance`, { params })
};

export const reportsAPI = {
  getSales: (params) => api.get('/reports/sales', { params }),
  getTopProducts: (params) => api.get('/reports/top-products', { params }),
  getDaily: (date) => api.get(`/reports/daily/${date}`),
  closeDay: (data) => api.post('/reports/daily/close', data),
  getLowStock: () => api.get('/reports/inventory/low-stock'),
  getEmployeePerformance: (params) => api.get('/reports/employee-performance', { params })
};

export const barcodesAPI = {
  scan: (data) => api.post('/barcodes/scan', data),
  addMapping: (data) => api.post('/barcodes/add-mapping', data),
  getMappings: (productId) => api.get(`/barcodes/mappings/${productId}`),
  deleteMapping: (id) => api.delete(`/barcodes/mappings/${id}`),
  getScanHistory: (params) => api.get('/barcodes/scan-history', { params })
};

export default api;
