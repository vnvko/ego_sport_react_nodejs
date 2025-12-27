import axiosClient from '../../shared/api/axiosClient'

export const adminSettingsApi = {
  getAll: () => axiosClient.get('/admin/settings'),
  update: (data) => axiosClient.put('/admin/settings', data),
}
