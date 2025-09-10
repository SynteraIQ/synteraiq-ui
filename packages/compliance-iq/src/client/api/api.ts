export const mutateLogin = async ({ email, password }: { email: string; password: string }) => {
    const response = await fetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });

    // Quick login response received
    if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.detail || errorData?.message || 'Login failed');
    }

    const data = await response.json();
    return data;
}