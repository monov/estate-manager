import { api } from './client'

export const portfolioApi = {
  get: () => api.get('/portfolio'),
}
