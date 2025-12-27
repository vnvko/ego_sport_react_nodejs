import axiosClient from '../../shared/api/axiosClient'
import axios from 'axios'

// Tạo instance riêng cho upload file (FormData)
const createFormDataRequest = (method, url, data) => {
  const token = localStorage.getItem('token')
  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
  
  return axios({
    method,
    url: `${apiUrl}${url}`,
    data,
    headers: {
      'Authorization': token ? `Bearer ${token}` : '',
    },
  })
    .then(response => response.data)
    .catch(error => {
      if (error.response) {
        return Promise.reject(error)
      } else if (error.request) {
        return Promise.reject(new Error('Không thể kết nối đến server'))
      } else {
        return Promise.reject(error)
      }
    })
}

export const adminPromotionsApi = {
  getAll: (params) => axiosClient.get('/admin/promotions', { params }),
  getById: (id) => axiosClient.get(`/admin/promotions/${id}`),
  create: (data) => {
    if (data instanceof FormData) {
      return createFormDataRequest('post', '/admin/promotions', data)
    }
    return axiosClient.post('/admin/promotions', data)
  },
  update: (id, data) => {
    if (data instanceof FormData) {
      return createFormDataRequest('put', `/admin/promotions/${id}`, data)
    }
    return axiosClient.put(`/admin/promotions/${id}`, data)
  },
  delete: (id) => axiosClient.delete(`/admin/promotions/${id}`),
}
