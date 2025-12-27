import axiosClient from '../../shared/api/axiosClient'

export const categoriesApi = {
  // Get all categories
  getAll: () => {
    return axiosClient.get('/categories')
  },

  // Get single category by ID
  getById: (id) => {
    return axiosClient.get(`/categories/${id}`)
  },

  // Get popular categories
  getPopular: (limit = 5) => {
    return axiosClient.get('/categories/popular', { params: { limit } })
  },
}

export default categoriesApi

