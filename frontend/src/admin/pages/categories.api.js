import axiosClient from '../../shared/api/axiosClient'

export const adminCategoriesApi = {
  getAll: () => axiosClient.get('/admin/categories'),
  create: (data) => axiosClient.post('/admin/categories', data),
  update: (id, data) => axiosClient.put(`/admin/categories/${id}`, data),
  delete: (id) => axiosClient.delete(`/admin/categories/${id}`),
}
