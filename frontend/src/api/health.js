import axios from 'axios';

export async function getHealth() {
  const response = await axios.get('/api/health', { timeout: 10000 });
  return response.data;
}