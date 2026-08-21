import { api } from './client'

export const unitsApi = {
  get: (id) => api.get(`/units/${id}`),
  update: (id, data) => api.patch(`/units/${id}`, data),
  remove: (id) => api.del(`/units/${id}`),
}
