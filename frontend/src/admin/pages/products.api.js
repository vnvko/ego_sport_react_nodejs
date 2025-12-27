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
      // Không set Content-Type, để browser tự động set với boundary cho multipart/form-data
    },
  })
    .then(response => response.data)
    .catch(error => {
      // Đảm bảo lỗi được throw đúng cách
      if (error.response) {
        // Server trả về lỗi
        return Promise.reject(error)
      } else if (error.request) {
        // Request được gửi nhưng không có response
        return Promise.reject(new Error('Không thể kết nối đến server'))
      } else {
        // Lỗi khác
        return Promise.reject(error)
      }
    })
}

export const adminProductsApi = {
  getAll: (params) => axiosClient.get('/admin/products', { params }),
  getById: (id) => axiosClient.get(`/admin/products/${id}`),
  create: (data) => {
    // Nếu là FormData, dùng hàm riêng
    if (data instanceof FormData) {
      return createFormDataRequest('post', '/admin/products', data)
    }
    return axiosClient.post('/admin/products', data)
  },
  update: (id, data) => {
    // Nếu là FormData, dùng hàm riêng
    if (data instanceof FormData) {
      return createFormDataRequest('put', `/admin/products/${id}`, data)
    }
    return axiosClient.put(`/admin/products/${id}`, data)
  },
  delete: (id) => axiosClient.delete(`/admin/products/${id}`),
}