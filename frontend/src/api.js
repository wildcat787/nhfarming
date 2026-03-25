// API configuration for development and production
// REACT_APP_API_URL: full base including /api (e.g. http://localhost:3001/api)
// REACT_APP_API_ORIGIN: scheme+host only (e.g. https://nhfarming-api.onrender.com) — /api is appended (Render blueprint)
function resolveApiBase() {
  const explicit = process.env.REACT_APP_API_URL;
  if (explicit) {
    return explicit.replace(/\/$/, '');
  }
  const origin = process.env.REACT_APP_API_ORIGIN;
  if (origin) {
    return `${origin.replace(/\/$/, '')}/api`;
  }
  return 'http://localhost:3001/api';
}
const API_URL = resolveApiBase();

export function getToken() {
  return localStorage.getItem('token');
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };
  
  const url = `${API_URL}${path}`;
  
  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });
    
    if (!res.ok) {
      const errorData = await res.json().catch(() => ({ error: 'Network error' }));
      throw new Error(errorData.error || `HTTP ${res.status}: ${res.statusText}`);
    }
    
    const data = await res.json();
    return data;
  } catch (error) {
    console.error('API Request failed:', error);
    throw error;
  }
}