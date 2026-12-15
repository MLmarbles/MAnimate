import { setAccessToken, clearAccessToken } from "./tokenStore";
import type { TokenResponse } from "../types/auth";

const API_URL = import.meta.env.VITE_API_URL;

let refreshPromise: Promise<string> | null = null;

async function requestRefresh(): Promise<string> {
    const response = await fetch(`${API_URL}/users/refresh`, {
        method: "POST",
        credentials: "include"
    });

    if (!response.ok) {
        if (response.status === 401) {
            clearAccessToken();
        }

        throw new Error(`Token refresh failed: ${response.status}`);
    }

    const data: TokenResponse = await response.json();

    setAccessToken(data.access_token);

    return data.access_token;
}

export function refreshAccessToken(): Promise<string> {
    if (refreshPromise === null) {
        refreshPromise = requestRefresh().finally(() => {
            refreshPromise = null;
        });
    }

    return refreshPromise;
}

