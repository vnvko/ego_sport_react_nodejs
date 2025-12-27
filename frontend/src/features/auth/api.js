import axiosClient from '../../shared/api/axiosClient'

export const authApi = {
  // Login
  login: (credentials) => {
    return axiosClient.post('/auth/login', credentials)
  },

  // Register
  register: (userData) => {
    return axiosClient.post('/auth/register', userData)
  },

  // Logout
  logout: () => {
    return axiosClient.post('/auth/logout')
  },

  // Get current user
  getCurrentUser: () => {
    return axiosClient.get('/auth/me')
  },

  // Update profile
  updateProfile: (data) => {
    return axiosClient.put('/auth/profile', data)
  },

  // Change password
  changePassword: (data) => {
    return axiosClient.put('/auth/change-password', data)
  },

  // Forgot password
  forgotPassword: (email) => {
    return axiosClient.post('/auth/forgot-password', { email })
  },

  // Reset password
  resetPassword: (token, password) => {
    return axiosClient.post('/auth/reset-password', { token, password })
  },
}

export default authApi