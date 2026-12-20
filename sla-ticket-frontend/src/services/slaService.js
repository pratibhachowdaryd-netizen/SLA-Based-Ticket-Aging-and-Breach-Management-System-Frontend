import api from './api';
const demo = import.meta.env.VITE_USE_DEMO_DATA === 'true';
let rules = [{ priority: 'LOW', responseTimeHours: 24, resolutionTimeHours: 72 }, { priority: 'MEDIUM', responseTimeHours: 8, resolutionTimeHours: 24 }, { priority: 'HIGH', responseTimeHours: 2, resolutionTimeHours: 8 }];
export async function getSlaRules() { if (demo) return rules; const { data } = await api.get('/sla'); return data; }
export async function saveSlaRules(items) { if (demo) { rules = items; return rules; } const { data } = await api.put('/sla', items); return data; }
