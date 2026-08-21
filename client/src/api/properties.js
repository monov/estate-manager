import { api } from './client'

export const propertiesApi = {
  list: () => api.get('/properties'),
  get: (id) => api.get(`/properties/${id}`),
  create: (data) => api.post('/properties', data),
  update: (id, data) => api.patch(`/properties/${id}`, data),
  remove: (id) => api.del(`/properties/${id}`),
  listUnits: (propertyId) => api.get(`/properties/${propertyId}/units`),
  createUnit: (propertyId, data) => api.post(`/properties/${propertyId}/units`, data),
}
