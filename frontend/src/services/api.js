import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api', // URL do nosso backend
});

// Interceptor para injetar o token em todas as requisições
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('@DesafioTecnico:token');
  
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config;
});

export default api;
