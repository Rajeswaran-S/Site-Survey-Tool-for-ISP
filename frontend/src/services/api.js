import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8081/api/auth',
    headers: {
        'Content-Type': 'application/json',
    },
});

export const login = (username, password) => api.post('/login', { username, password });
export const register = (user) => api.post('/register', user);

export default api;
