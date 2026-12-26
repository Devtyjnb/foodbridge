import axios from 'axios';

export const api = axios.create({ baseURL: '/api', timeout: 70000 });

export const getErrorMessage = (error) =>
  error.response?.data?.message || 'Cannot reach the server. Try again.';