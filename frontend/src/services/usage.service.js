import api from './api';

export const getUsage = async () => {
  const response = await api.get('/usage/me');
  return response.data.data;
};

