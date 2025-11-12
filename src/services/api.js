import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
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

// Response interceptor to handle token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't tried to refresh token yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        const response = await axios.post(`${API_BASE_URL}/auth/refresh-token`, {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data.data.tokens;

        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('refreshToken', newRefreshToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => apiClient.post('/auth/login', { email, password }),
  register: (userData) => apiClient.post('/auth/register', userData),
  logout: () => apiClient.post('/auth/logout'),
  refreshToken: (refreshToken) => apiClient.post('/auth/refresh-token', { refreshToken }),
  getProfile: () => apiClient.get('/auth/profile'),
};

// Device API
export const deviceAPI = {
  getAll: (params) => apiClient.get('/devices', { params }),
  getById: (id) => apiClient.get(`/devices/${id}`),
  create: (deviceData) => apiClient.post('/devices', deviceData),
  update: (id, deviceData) => apiClient.put(`/devices/${id}`, deviceData),
  delete: (id) => apiClient.delete(`/devices/${id}`),
  getByImei: (imei) => apiClient.get(`/devices/imei/${imei}`),
};

// Location API
export const locationAPI = {
  getByDevice: (imei, params) => apiClient.get(`/locations/history/${imei}`, { params }),
  getLatest: (imei) => apiClient.get(`/locations/latest/${imei}`),
  getAllLatest: () => apiClient.get('/locations/latest/all'),
  getById: (id) => apiClient.get(`/locations/${id}`),
  create: (locationData) => apiClient.post('/locations', locationData),
  getInRadius: (params) => apiClient.get('/locations/radius', { params }),
};

// System API
export const systemAPI = {
  health: () => apiClient.get('/health'),
  status: () => apiClient.get('/status'),
};

export default apiClient;
