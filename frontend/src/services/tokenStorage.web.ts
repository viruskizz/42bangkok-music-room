export async function saveTokens(
    accessToken: string,
    refreshToken: string
) {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
}

export async function getAccessToken() {
    return localStorage.getItem('accessToken');
}

export async function getRefreshToken() {
    return localStorage.getItem('refreshToken');
}

export async function clearTokens() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
}