import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const { data } = await api.get('/users');
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  useEffect(() => {
    const checkLoggedInUser = async () => {
      try {
        const userInfo = localStorage.getItem('userInfo');
        if (userInfo) {
          const parsedInfo = JSON.parse(userInfo);
          const { data } = await api.get('/auth/me');
          const fullUser = { ...data, token: parsedInfo.token };
          setUser(fullUser);
          // Fetch users after setting current user
          fetchUsers();
        }
      } catch (error) {
        console.error('Failed to verify token:', error);
        localStorage.removeItem('userInfo');
      } finally {
        setLoading(false);
      }
    };
    
    checkLoggedInUser();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('userInfo', JSON.stringify(data));
    setUser(data);
    fetchUsers();
    return data;
  };

  const register = async (name, email, password, profilePicture) => {
    const { data } = await api.post('/auth/register', { name, email, password, profilePicture });
    localStorage.setItem('userInfo', JSON.stringify(data));
    setUser(data);
    fetchUsers();
    return data;
  };

  const logout = () => {
    localStorage.removeItem('userInfo');
    setUser(null);
    setUsers([]);
  };

  const value = {
    user,
    users,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
