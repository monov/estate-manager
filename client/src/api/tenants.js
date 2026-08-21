import { api } from './client'

export const tenantsApi = {
  list: () => api.get('/tenants'),
  get: (id) => api.get(`/tenants/${id}`),
  create: (data) => api.post('/tenants', data),
  update: (id, data) => api.patch(`/tenants/${id}`, data),
  remove: (id) => api.del(`/tenants/${id}`),
}
