import api from './api';

export const getCurrentBill = async () => {
  const response = await api.get('/billing/current');
  return response.data.data;
};

export const getBillingHistory = async () => {
  const response = await api.get('/billing/history');
  return response.data.data;
};
