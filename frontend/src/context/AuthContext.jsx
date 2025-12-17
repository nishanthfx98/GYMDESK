import { createContext, useState, useContext, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check if user is logged in
        const token = localStorage.getItem('token');
        const savedUser = localStorage.getItem('user');

        if (token && savedUser) {
            setUser(JSON.parse(savedUser));
            fetchUserProfile();
        }
        setLoading(false);
    }, []);

    const fetchUserProfile = async () => {
        try {
            const response = await api.get('/auth/me');
            if (response.data.success) {
                const userData = {
                    ...response.data.data.user,
                    profile: response.data.data.profile
                };
                setUser(userData);
                localStorage.setItem('user', JSON.stringify(userData));
            }
        } catch (error) {
            console.error('Error fetching user profile:', error);
            // Don't logout on profile fetch error, user might still be valid
        }
    };

    const login = async (email, password) => {
        try {
            const response = await api.post('/auth/login', { email, password });

            console.log('Login response:', response.data);

            if (response.data.success) {
                const { token, user: userData } = response.data.data;
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(userData));
                setUser(userData);

                // Fetch full profile
                await fetchUserProfile();

                return { success: true };
            }

            return {
                success: false,
                message: response.data.message || 'Login failed'
            };
        } catch (error) {
            console.error('Login error:', error);

            // Handle validation errors (array format)
            if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
                const errorMessages = error.response.data.errors
                    .map(err => err.message)
                    .join(', ');
                return {
                    success: false,
                    message: errorMessages
                };
            }

            // Handle simple error message
            return {
                success: false,
                message: error.response?.data?.message || error.message || 'Login failed. Please check your credentials and try again.'
            };
        }
    };

    const register = async (userData) => {
        try {
            console.log('Registering user:', userData);

            const response = await api.post('/auth/register', userData);

            console.log('Registration response:', response.data);

            if (response.data.success) {
                const { token, user: newUser } = response.data.data;
                localStorage.setItem('token', token);
                localStorage.setItem('user', JSON.stringify(newUser));
                setUser(newUser);

                console.log('Registration successful, user set:', newUser);

                return { success: true };
            }

            return {
                success: false,
                message: response.data.message || 'Registration failed'
            };
        } catch (error) {
            console.error('Registration error:', error);
            console.error('Error response:', error.response?.data);

            // Handle validation errors (array format)
            if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
                const errorMessages = error.response.data.errors
                    .map(err => typeof err === 'string' ? err : err.message)
                    .join('; ');
                return {
                    success: false,
                    message: errorMessages
                };
            }

            // Handle field-specific validation errors
            if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
                const errorMessages = error.response.data.errors
                    .map(err => `${err.field}: ${err.message}`)
                    .join('; ');
                return {
                    success: false,
                    message: errorMessages
                };
            }

            // Handle simple error message
            return {
                success: false,
                message: error.response?.data?.message || error.response?.data?.error || error.message || 'Registration failed. Please check your information and try again.'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    const value = {
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isTrainer: user?.role === 'trainer',
        isMember: user?.role === 'member'
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
