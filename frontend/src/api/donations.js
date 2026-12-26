import { api } from './client.js';

export const listDonations = () => api.get('/donations/mine').then((r) => r.data.donations);
export const getDonation = (id) => api.get(`/donations/${id}`).then((r) => r.data.donation);
export const saveDonation = (data, id) =>
  (id ? api.put(`/donations/${id}`, data) : api.post('/donations', data)).then((r) => r.data.donation);
export const deleteDonation = (id) => api.delete(`/donations/${id}`);