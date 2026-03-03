// Use direct backend URL to avoid proxy issues
const API_BASE_URL = 'http://localhost:5000/api';

// Helper to get token from localStorage
const getToken = () => {
    return localStorage.getItem('token');
};

// Helper to clear auth data
const clearAuth = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
};

// Helper to handle API errors
const handleApiError = (error) => {
    if (error.response) {
        const { status, data } = error.response;

        if (status === 401) {
            // Token missing, invalid, or expired
            clearAuth();
            throw new Error('Session expired. Please login again.');
        }

        throw new Error(data.message || 'An error occurred');
    }

    throw new Error('Network error. Please check your connection.');
};

// API methods
export const api = {
    // GET request
    async get(endpoint) {
        const token = getToken();

        if (!token) {
            clearAuth();
            throw new Error('No token found');
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            // Check if response is HTML (error page) instead of JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                console.error('Non-JSON response:', text.substring(0, 200));
                throw new Error('Invalid response from server');
            }

            if (!response.ok) {
                if (response.status === 401) {
                    clearAuth();
                    throw new Error('Session expired. Please login again.');
                }
                const data = await response.json();
                throw new Error(data.message || 'Request failed');
            }

            return await response.json();
        } catch (error) {
            // Re-throw if it's already our error
            if (error.message === 'Invalid response from server' || error.message.includes('Session expired')) {
                throw error;
            }
            handleApiError({ response: { status: 500, data: { message: error.message } } });
            throw error;
        }
    },

    // POST request
    async post(endpoint, data = {}) {
        const token = getToken();

        if (!token) {
            clearAuth();
            throw new Error('No token found');
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });

            // Check if response is HTML (error page) instead of JSON
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const text = await response.text();
                console.error('Non-JSON response:', text.substring(0, 200));
                throw new Error('Invalid response from server');
            }

            if (!response.ok) {
                if (response.status === 401) {
                    clearAuth();
                    throw new Error('Session expired. Please login again.');
                }
                const result = await response.json();
                throw new Error(result.message || 'Request failed');
            }

            return await response.json();
        } catch (error) {
            if (error.message === 'Invalid response from server' || error.message.includes('Session expired')) {
                throw error;
            }
            handleApiError({ response: { status: 500, data: { message: error.message } } });
            throw error;
        }
    },

    // DELETE request
    async delete(endpoint) {
        const token = getToken();

        if (!token) {
            clearAuth();
            throw new Error('No token found');
        }

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            });

            // Check if response is HTML (error page) instead of JSON
            const contentType = response.headers.get('content-type');
            if (contentType && !contentType.includes('application/json')) {
                const text = await response.text();
                console.error('Non-JSON response:', text.substring(0, 200));
                throw new Error('Invalid response from server');
            }

            if (!response.ok) {
                if (response.status === 401) {
                    clearAuth();
                    throw new Error('Session expired. Please login again.');
                }
                const data = await response.json();
                throw new Error(data.message || 'Request failed');
            }

            // Handle empty responses
            const text = await response.text();
            return text ? JSON.parse(text) : {};
        } catch (error) {
            if (error.message === 'Invalid response from server' || error.message.includes('Session expired')) {
                throw error;
            }
            handleApiError({ response: { status: 500, data: { message: error.message } } });
            throw error;
        }
    },

    // Check if user is authenticated
    isAuthenticated() {
        const token = getToken();
        if (!token) return false;

        try {
            // Decode token to check expiration
            const payload = JSON.parse(atob(token.split('.')[1]));
            const isExpired = Date.now() >= payload.exp * 1000;

            if (isExpired) {
                clearAuth();
                return false;
            }

            return true;
        } catch {
            clearAuth();
            return false;
        }
    },

    // Logout
    logout() {
        clearAuth();
    }
};

export default api;
