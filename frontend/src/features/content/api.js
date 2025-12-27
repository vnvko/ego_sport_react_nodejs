import axiosClient from '../../shared/api/axiosClient'

export const contentApi = {
  // News
  getAllNews: () => axiosClient.get('/news'),
  getNewsById: (id) => axiosClient.get(`/news/${id}`),
  // Subscribe
  subscribe: (email) => axiosClient.post('/subscribe', { email }),
  
  // Promotions
  getAllPromotions: () => axiosClient.get('/promotions'),
  
  // Settings
  getSettings: () => axiosClient.get('/settings'),
}

export default contentApi
