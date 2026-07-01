import { createContext, useContext, useState, useEffect, useCallback } from "react";
import authService from "../services/authService";
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [initializing, setInitializing] = useState(true);
    useEffect(() => {
        const storedUser = localStorage.getItem("ums-user");
        if (storedUser) {
            try {
                setUser(JSON.parse(storedUser));
            } catch {
                localStorage.removeItem("ums-user");
            }
        }
        setInitializing(false);
    }, []);
    const login = useCallback(async (credentials) => {
        const data = await authService.login(credentials);
        // Backend wuxuu soo celinayaa user-ka
        localStorage.setItem("ums-user", JSON.stringify(data));
        setUser(data);
        return data;
    }, []);
    const logout = useCallback(() => {
        localStorage.removeItem("ums-user");
        setUser(null);
    }, []);
    const value = {
        user,
        isAuthenticated: !!user,
        initializing,
        login,
        logout
    };
    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );

};