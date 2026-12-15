import { getAccessToken } from "./tokenStore";
import { refreshAccessToken } from "./refresh.ts"

const API_URL = import.meta.env.VITE_API_URL;

type ResponseType = "json" | "blob" | "void";

interface ApiRequestOptions extends RequestInit {
    json?: unknown;
    auth?: boolean;
}

export async function apiRequest<T>(
    endpoint: string,
    options: ApiRequestOptions = {},
    responseType: ResponseType = "json"
): Promise<T> { 
    const { json, auth = true, ...requestOptions } = options;
    const headers = new Headers(requestOptions.headers);

    const token = getAccessToken();

    if (auth && token !== null) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    if (json !== undefined) {
        headers.set("Content-Type", "application/json");
        requestOptions.body = JSON.stringify(json);
    }

    let response = await fetch(`${API_URL}${endpoint}`, {
        ...requestOptions,
        headers
    });

    // avoid secondary request refreshing a new access token
    if (response.status === 401 && auth) {
        const currentToken = getAccessToken();

        let newToken: string;

        if (currentToken === null || currentToken === token) {
            newToken = await refreshAccessToken();
        } else {
            newToken = currentToken;
        }

        headers.set("Authorization", `Bearer ${newToken}`);

        response = await fetch(`${API_URL}${endpoint}`, {
            ...requestOptions,
            headers
        });
    }

    if (!response.ok) {
        throw new Error(`ERROR: ${response.status}`);
    }

    if (response.status === 204 || responseType === "void") {
        return undefined as T;
    }

    if (responseType === "blob") {
        return (await response.blob()) as T;
    }

    return response.json();
}
