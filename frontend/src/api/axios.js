import axios from "axios";

export const TOKEN_KEY = "axiora_token";

const api = axios.create({
    baseURL: (import.meta.env.VITE_API_URL ?? 'https://axiora.ethiodeploy.xyz') + '/api/v1',
    headers: {
        Accept: "application/json"
    },
    timeout: 60000
});

api.interceptors.request.use(config => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export default api;