import { api } from './client.js';

export const getStats = () => api.get('/admin/stats').then((r) => r.data);
export const listNgos = (status) => api.get('/admin/ngos', { params: { status } }).then((r) => r.data.ngos);
export const reviewNgo = (id, data) => api.patch(`/admin/ngos/${id}`, data);
export const getNgoProfile = () => api.get('/ngo/profile').then((r) => r.data.profile);
export const resubmitNgo = (data) => api.put('/ngo/profile', data).then((r) => r.data.profile);