import { createContext, useEffect, useState } from 'react';
import { loginRequest, registerRequest } from '../services/authService';
export const AuthContext = createContext(null);
export function AuthProvider({ children }) {
 const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('sla_user')); } catch { return null; } });
 useEffect(() => { if (user) localStorage.setItem('sla_user', JSON.stringify(user)); else localStorage.removeItem('sla_user'); }, [user]);
 async function login(email, password) { const result = await loginRequest(email, password); const token = result.token || result.accessToken; if (token) localStorage.setItem('sla_token', token); setUser(result.user || result); return result; }
 async function register(payload) { const result = await registerRequest(payload); const token = result.token || result.accessToken; if (token) localStorage.setItem('sla_token', token); setUser(result.user || result); return result; }
 function logout() { localStorage.removeItem('sla_token'); localStorage.removeItem('sla_user'); setUser(null); }
 return <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: Boolean(user) }}>{children}</AuthContext.Provider>;
}
