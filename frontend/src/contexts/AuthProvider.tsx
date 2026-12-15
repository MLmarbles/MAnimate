import { useState, type ReactNode, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import type { UserResponse } from "../types/auth";
import * as authApi from "../api/auth";
import { setAccessToken, clearAccessToken } from "../api/tokenStore";
import type { UserLogin, UserCreate } from "../types/auth";
import { refreshAccessToken } from "../api/refresh";

interface AuthProviderProps {
    children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<UserResponse | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const isAuthenticated = user !== null;

    async function login(credentials: UserLogin): Promise<void> {
        const token = await authApi.login(credentials);
        setAccessToken(token.access_token);

        try {
            const currentUser = await authApi.getCurrentUser();
            setUser(currentUser);
        } catch (error) {
            clearAccessToken();
            setUser(null);
            throw error;
        }
    }

    async function signup(credentials: UserCreate): Promise<void> {
        await authApi.signup(credentials);

        await login({
            username: credentials.username,
            password: credentials.password
        });
    }

    async function logout(): Promise<void> {
        await authApi.logout();
        clearAccessToken();
        setUser(null);
    }

    useEffect(() => {
        async function restoreSession() {
            try {
                await refreshAccessToken();
                const currentUser = await authApi.getCurrentUser();
                setUser(currentUser);
            } catch {
                clearAccessToken();
                setUser(null);
            } finally {
                setIsLoading(false);
            }
        }

        void restoreSession();
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated,
                login,
                signup,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
