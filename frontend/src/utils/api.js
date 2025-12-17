import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor to add auth token and start timer
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        config.metadata = { startTime: new Date() };
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle errors and measure latency
api.interceptors.response.use(
    (response) => {
        const endTime = new Date();
        const startTime = response.config.metadata.startTime;
        const duration = endTime - startTime;

        // Dispatch custom event for monitoring
        window.dispatchEvent(new CustomEvent('api-latency', { detail: duration }));

        return response;
    },
    (error) => {
        if (error.config && error.config.metadata) {
            const endTime = new Date();
            const startTime = error.config.metadata.startTime;
            const duration = endTime - startTime;
            window.dispatchEvent(new CustomEvent('api-latency', { detail: duration }));
        }

        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default api;
