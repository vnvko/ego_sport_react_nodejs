import axiosClient from '../../shared/api/axiosClient'

export const adminOrdersApi = {
  getAll: (params) => axiosClient.get('/admin/orders', { params }),
  getById: (id) => axiosClient.get(`/admin/orders/${id}`),
  updateStatus: (id, status) => axiosClient.put(`/admin/orders/${id}/status`, { status }),
  delete: (id) => axiosClient.delete(`/admin/orders/${id}`),
}