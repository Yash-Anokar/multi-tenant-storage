import api from './api';

export const listFiles = async (page = 1, limit = 50) => {
  const response = await api.get('/files', { params: { page, limit } });
  return response.data;
};

export const uploadFile = async (file, tier = 'hot') => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/files/upload', formData, {
    params: { tier },
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });

  return response.data.data;
};

export const deleteFile = async (fileId) => {
  const response = await api.delete(`/files/${fileId}`);
  return response.data.data;
};

export const restoreFile = async (fileId) => {
  const response = await api.post(`/files/${fileId}/restore`);
  return response.data.data;
};

export const changeTier = async (fileId, tier) => {
  const response = await api.patch(`/files/${fileId}/tier`, { tier });
  return response.data.data;
};

export const downloadFile = async (fileId, fileName) => {
  const response = await api.get(`/files/${fileId}/download`, {
    responseType: 'blob'
  });

  const blob = response.data instanceof Blob ? response.data : new Blob([response.data]);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  window.URL.revokeObjectURL(url);
};
