const API = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:4000/api' : '/api');

export function getToken() { return localStorage.getItem('lokallens_token'); }
export function setToken(token) { token ? localStorage.setItem('lokallens_token',token) : localStorage.removeItem('lokallens_token'); }

export async function api(path, options = {}) {
  const headers = { 'Content-Type':'application/json', ...options.headers };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${API}${path}`, { ...options, headers, body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body });
  if (!response.ok) {
    const payload = await response.json().catch(()=>({}));
    throw new Error(payload.error || `Request failed (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}
