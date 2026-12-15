import { createContext } from "react";
import type { UserResponse, UserLogin, UserCreate } from "../types/auth"

export interface AuthContextValue {
    user: UserResponse | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (credentials: UserLogin) => Promise<void>;
    signup: (credentials: UserCreate) => Promise<void>;
    logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);