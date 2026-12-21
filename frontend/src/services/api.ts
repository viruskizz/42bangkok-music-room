import { API_BASE_URL } from "@/constants/app";
import { getAccessToken, getRefreshToken } from "./tokenStorage.native";


export type TokenType = 'access' | 'refresh' | 'none'
export type ApiOptions = {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    tokenType?: TokenType;
};

export async function apiRequest<T>(
    endpoint: string,
    options: ApiOptions = {}
): Promise<T> {

    const {
        method = 'GET',
        body,
        tokenType = 'access',
    } = options;

    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
    };


    if (tokenType === 'access') {
        const token = await getAccessToken();
        if (token) headers.Authorization = `Bearer ${token}`;
    }

    if (tokenType === 'refresh') {
        const token = await getRefreshToken();
        if (token) headers.Authorization = `Bearer ${token}`;
    }


    let response: Response;

    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
            method,
            headers,
            body: body !== undefined
                ? JSON.stringify(body)
                : undefined,
        });
    } catch (error) {
        throw new Error('Network error. Please check your connection.');
    }

    let data: any;

    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok) {
        throw new Error(
            data?.message || `HTTP Error: ${response.status}`
        );
    }

    return data as T;
}
