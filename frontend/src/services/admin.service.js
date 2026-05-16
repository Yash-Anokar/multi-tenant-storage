import api from './api';

export const getAdminUsers = async (page = 1, limit = 20) => {
  const response = await api.get('/admin/users', { params: { page, limit } });
  return response.data;
};

export const getStorageOverview = async () => {
  const response = await api.get('/admin/overview/storage');
  return response.data.data;
};

export const getRevenueOverview = async () => {
  const response = await api.get('/admin/overview/revenue');
  return response.data.data;
};

export const updateUserQuota = async (userId, storageLimitBytes) => {
  const response = await api.patch(`/admin/users/${userId}/quota`, { storageLimitBytes });
  return response.data.data;
};

export const getAuditLogs = async (page = 1, limit = 50) => {
  const response = await api.get('/admin/audit-logs', { params: { page, limit } });
  return response.data;
};

export const getStorageTiers = async () => {
  const response = await api.get('/storage-tiers');
  return response.data.data;
};
