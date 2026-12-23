export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV ? 'http://localhost:5000' : '');

export const apiUrl = (path) => `${API_BASE_URL}${path}`;

export async function apiFetch(input, init) {
  try {
    const response = await fetch(input, init);
    if (response.status === 500) {
      window.dispatchEvent(new Event('app:http-500'));
    }
    return response;
  } catch (error) {
    if (error?.response?.status === 500) {
      window.dispatchEvent(new Event('app:http-500'));
    }
    throw error;
  }
}
