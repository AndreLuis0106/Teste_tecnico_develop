import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext({});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Tenta recuperar o usuário logado ao carregar a página
    async function loadStoragedData() {
      const storagedToken = localStorage.getItem('@DesafioTecnico:token');
      
      if (storagedToken) {
        // Como já injetamos no interceptor, só precisamos buscar os dados se quisermos, 
        // ou podemos apenas decodificar o token / buscar de uma rota `/me`
        try {
          const response = await api.get('/auth/me');
          setUser(response.data.data);
        } catch (error) {
          // Token inválido ou expirado
          localStorage.removeItem('@DesafioTecnico:token');
        }
      }
      setLoading(false);
    }

    loadStoragedData();
  }, []);

  async function login(email, senha) {
    const response = await api.post('/auth/login', { email, senha });
    
    const { token, usuario } = response.data.data;

    localStorage.setItem('@DesafioTecnico:token', token);
    
    // Opcional: configurar o token no axios manualmente aqui se quiser usar antes do próximo refresh
    api.defaults.headers.Authorization = `Bearer ${token}`;

    setUser(usuario);
  }

  function logout() {
    localStorage.removeItem('@DesafioTecnico:token');
    api.defaults.headers.Authorization = undefined;
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ signed: !!user, user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
