

const API_URL = import.meta.env.VITE_API_URL;

type ResponseType = "json" | "blob" | "void";

interface ApiRequestOptions extends RequestInit {
    json?: unknown;
}

export async function apiRequest<T>(
    endpoint: string,
    options: ApiRequestOptions = {},
    responseType: ResponseType = "json"
): Promise<T> { 
    const { json, ...requestOptions } = options;
    const headers = new Headers(requestOptions.headers);

    if (json !== undefined) {
        headers.set("Content-Type", "application/json");
        requestOptions.body = JSON.stringify(json);
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...requestOptions,
        headers
    });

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