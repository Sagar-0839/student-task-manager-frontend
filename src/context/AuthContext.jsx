import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [token, setToken] = useState(localStorage.getItem('token'));

    // Set axios default headers
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            delete axios.defaults.headers.common['Authorization'];
        }
    }, [token]);

    // Login function
    const login = async (email, password) => {
        try {
            console.log('🔍 Attempting login to:', `${import.meta.env.VITE_API_URL}/auth/login`);
            
            const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, {
                email,
                password
            });
            
            console.log('✅ Login successful:', response.data);
            
            const { token: newToken, user: userData } = response.data;
            
            setToken(newToken);
            setUser(userData);
            localStorage.setItem('token', newToken);
            
            return { success: true };
        } catch (error) {
            console.error('❌ Login error:', error);
            return { 
                success: false, 
                message: error.response?.data?.message || 'Login failed' 
            };
        }
    };

    // Signup function
    const signup = async (name, email, password) => {
        try {
            console.log('🔍 Attempting signup to:', `${import.meta.env.VITE_API_URL}/auth/signup`);
            console.log('📝 Signup data:', { name, email, password: '***' });
            
            const response = await axios.post(`${import.meta.env.VITE_API_URL}/auth/signup`, {
                name,
                email,
                password
            });
            
            console.log('✅ Signup successful:', response.data);
            
            const { token: newToken, user: userData } = response.data;
            
            setToken(newToken);
            setUser(userData);
            localStorage.setItem('token', newToken);
            
            return { success: true };
        } catch (error) {
            console.error('❌ Signup error:', error);
            console.error('📊 Error details:', {
                status: error.response?.status,
                data: error.response?.data,
                message: error.message
            });
            return { 
                success: false, 
                message: error.response?.data?.message || 'Signup failed' 
            };
        }
    };

    // Logout function
    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
    };

    // Check if user is logged in on app start
    useEffect(() => {
        const checkAuth = async () => {
            if (token) {
                try {
                    // You could verify token here, but for demo we'll assume it's valid
                    setLoading(false);
                } catch (error) {
                    logout();
                    setLoading(false);
                }
            } else {
                setLoading(false);
            }
        };
        
        checkAuth();
    }, [token]);

    const value = {
        user,
        token,
        login,
        signup,
        logout,
        loading
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
