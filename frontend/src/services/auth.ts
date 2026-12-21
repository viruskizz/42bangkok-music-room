import { API_BASE_URL, API_ENDPOINTS } from "@/constants/app";
import { apiRequest } from "./api";

export async function login(
    email: string,
    password: string
) {
    if (!API_BASE_URL || !API_ENDPOINTS.LOGIN) {
        throw new Error('EXPO_PUBLIC_API_BASE_URL is not configured');
    }


    try {
        const data = await apiRequest(`${API_ENDPOINTS.LOGIN}`, {
            method: 'POST',
            tokenType: 'none',
            body: { email, password }
        })
        console.log("RETURNED DATA", data)
        return data

        // await saveTokens(data.accessToken, data.refreshToken)
        // useAuthStore.getState().setStatus('authenticated');

        // return data

    }
    catch (error) {
        console.error(error)
        throw error
    }



}