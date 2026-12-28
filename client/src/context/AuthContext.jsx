
import React, {
    createContext,
    useState,
    useEffect
} from 'react';

import api from '../utils/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore login session after refreshing the page
    useEffect(() => {
        try {
            const userInfo = localStorage.getItem('userInfo');
            const token = localStorage.getItem('token');

            if (userInfo && token) {
                const parsedUser = JSON.parse(userInfo);

                if (parsedUser.token !== token) {
                    parsedUser.token = token;
                }

                setUser(parsedUser);
            } else {
                localStorage.removeItem('userInfo');
                localStorage.removeItem('token');
            }
        } catch (error) {
            console.error('Session restore error:', error);

            localStorage.removeItem('userInfo');
            localStorage.removeItem('token');
        } finally {
            setLoading(false);
        }
    }, []);

    // Save authenticated user and token
    const saveUserSession = (data) => {
        if (!data?.token) {
            throw new Error('Authentication token not received from server');
        }

        localStorage.setItem('token', data.token);
        localStorage.setItem('userInfo', JSON.stringify(data));

        setUser(data);

        return data;
    };

    // LOGIN
    const login = async (email, password) => {
        try {
            const { data } = await api.post('/auth/login', {
                email,
                password
            });

            return saveUserSession(data);

        } catch (error) {
            if (error.response?.data?.needsVerification) {
                throw error.response.data;
            }

            throw error.response?.data?.message ||
                error.message ||
                'Login failed';
        }
    };

    // REGISTER
    const register = async (name, email, password) => {
        try {
            const { data } = await api.post('/auth/register', {
                name,
                email,
                password
            });

            return data;

        } catch (error) {
            throw error.response?.data?.message ||
                error.message ||
                'Registration failed';
        }
    };

    // VERIFY OTP
    const verifyOTP = async (email, otp) => {
        try {
            const { data } = await api.post('/auth/verify-otp', {
                email,
                otp
            });

            return saveUserSession(data);

        } catch (error) {
            throw error.response?.data?.message ||
                error.message ||
                'OTP verification failed';
        }
    };

    // LOGOUT
    const logout = () => {
        setUser(null);

        localStorage.removeItem('userInfo');
        localStorage.removeItem('token');
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                register,
                verifyOTP,
                logout,
                loading
            }}
        >
            {!loading && children}
        </AuthContext.Provider>
    );
};
