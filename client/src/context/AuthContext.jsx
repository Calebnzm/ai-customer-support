import { createContext, useContext, useState, useEffect } from 'react';
import { getMe, login as apiLogin, signup as apiSignup } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check for existing token on mount
    const loadUser = async () => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const res = await getMe();
                setUser(res.data);
            } catch (err) {
                console.error('Failed to load user:', err?.response?.status, err?.response?.data);
                localStorage.removeItem('token');
                setUser(null);
            }
        }
        setLoading(false);
    };

    useEffect(() => {
        loadUser();
    }, []);

    useEffect(() => {
        const handleUnauthorized = () => {
            setUser(null);
            setLoading(false);
        };
        window.addEventListener('auth:unauthorized', handleUnauthorized);
        return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
    }, []);

    const login = async (email, password) => {
        const res = await apiLogin({ email, password });
        const token = res.data.access_token;
        localStorage.setItem('token', token);

        const me = await getMe();
        setUser(me.data);
        return me.data;
    };

    const signup = async (data) => {
        const res = await apiSignup(data);
        const token = res.data.access_token;
        localStorage.setItem('token', token);

        const me = await getMe();
        setUser(me.data);
        return me.data;
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    const refreshUser = async () => {
        const me = await getMe();
        setUser(me.data);
        return me.data;
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser, setUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
