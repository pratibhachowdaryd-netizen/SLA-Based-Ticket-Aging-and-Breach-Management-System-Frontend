import api from './api';
const demo = import.meta.env.VITE_USE_DEMO_DATA === 'true';
export async function loginRequest(email, password) {
  if (demo) { const role = email.toLowerCase().includes('admin') ? 'ADMIN' : email.toLowerCase().includes('agent') ? 'AGENT' : 'REQUESTER'; return { token: 'demo-jwt-token', user: { id: 1, name: email.split('@')[0], email, role } }; }
  const { data } = await api.post('/auth/login', { email, password }); return data;
}
export async function registerRequest(payload) { if (demo) return { token: 'demo-jwt-token', user: { id: Date.now(), name: payload.name, email: payload.email, role: payload.role || 'REQUESTER' } }; const { data } = await api.post('/auth/register', payload); return data; }
