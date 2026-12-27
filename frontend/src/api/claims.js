import { api } from './client.js';

export const listAvailable = (params) => api.get('/claims/available', { params }).then((r) => r.data.donations);
export const listClaims = () => api.get('/claims/mine').then((r) => r.data.claims);
export const claimDonation = (id) => api.post(`/claims/donations/${id}`);
export const updateClaim = (id, action, reason) => api.patch(`/claims/${id}/${action}`, { reason });