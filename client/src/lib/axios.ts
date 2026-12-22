import axios from 'axios';

const configuredBaseUrl =
    import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '');

export const hasConfiguredApi = Boolean(configuredBaseUrl);

const api = axios.create({
    baseURL: configuredBaseUrl,
    timeout: 2000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export default api;
