import axiosClient from '../../shared/api/axiosClient'

export const productsApi = {
  // Get all products with filters and pagination
  getAll: (params) => {
    return axiosClient.get('/products', { params })
  },

  // Get single product by ID
  getById: (id) => {
    return axiosClient.get(`/products/${id}`)
  },

  // Get featured products
  getFeatured: () => {
    return axiosClient.get('/products/featured')
  },

  // Get new arrivals
  getNewArrivals: () => {
    return axiosClient.get('/products/new-arrivals')
  },

  // Get best sellers
  getBestSellers: () => {
    return axiosClient.get('/products/best-sellers')
  },

  // Get related products
  getRelated: (id) => {
    return axiosClient.get(`/products/${id}/related`)
  },

  // Search products
  search: (query) => {
    return axiosClient.get('/products/search', { params: { q: query } })
  },
}

export default productsApi