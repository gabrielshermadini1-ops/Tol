import api from './axios';

function withAuthHeader(token) {
  return token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
}

export const getProducts = (config) => api.get('/api/products', config);
export const createProduct = (data, token) =>
  api.post('/api/products', data, withAuthHeader(token));
export const updateProduct = (id, data, token) =>
  api.put(`/api/products/${id}`, data, withAuthHeader(token));
export const deleteProduct = (id, token) =>
  api.delete(`/api/products/${id}`, withAuthHeader(token));
