import axios from 'axios';

export const api = axios.create({ baseURL: '/api', timeout: 70000 });

api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && !error.config.url.startsWith('/auth/')) {
    window.dispatchEvent(new Event('session-ended'));
  }
  return Promise.reject(error);
});

export const getErrorMessage = (error) =>
  error.response?.data?.message || 'Cannot reach the server. Try again.';