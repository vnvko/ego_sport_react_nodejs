import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Grid, List, SlidersHorizontal } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import FiltersBar from '../components/FiltersBar'
import Pagination from '../../../shared/components/Pagination'
import productsApi from '../api'

const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewMode, setViewMode] = useState('grid')
  const [showFilters, setShowFilters] = useState(false)
  
  const [filters, setFilters] = useState({
    categories: [],
    brands: [],
    sizes: [],
    colors: [],
    priceRange: null,
  })
  
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  })

  const [sortBy, setSortBy] = useState('newest')

  useEffect(() => {
    // Check URL params for category
    const categoryParam = searchParams.get('category')
    if (categoryParam && !filters.categories?.includes(categoryParam)) {
      setFilters(prev => ({
        ...prev,
        categories: [categoryParam],
      }))
    }
  }, [searchParams])

  useEffect(() => {
    loadProducts()
  }, [filters, sortBy, pagination.currentPage])

  const loadProducts = async () => {
    setLoading(true)
    try {
      // Get category ID from slug if needed
      let categoryId = filters.categories?.[0] || searchParams.get('category') || undefined
      
      // If category is a slug, we need to get the ID - for now, pass as is
      // Backend should handle both slug and ID
      
      const params = {
        page: pagination.currentPage,
        sort: sortBy,
        category: categoryId,
        brand: filters.brands?.length > 0 ? filters.brands.join(',') : undefined,
        search: searchParams.get('search') || undefined,
      }
      
      // Add price range if selected
      if (filters.priceRange) {
        const priceRanges = {
          'under-500k': { min: 0, max: 500000 },
          '500k-1m': { min: 500000, max: 1000000 },
          '1m-2m': { min: 1000000, max: 2000000 },
          'over-2m': { min: 2000000, max: null },
        }
        const range = priceRanges[filters.priceRange]
        if (range) {
          if (range.min !== undefined) params.min_price = range.min
          if (range.max !== undefined) params.max_price = range.max
        }
      }
      
      const response = await productsApi.getAll(params)
      setProducts(response.data || [])
      setPagination({
        currentPage: response.pagination?.page || response.page || 1,
        totalPages: response.pagination?.totalPages || response.totalPages || 1,
        totalItems: response.pagination?.total || response.total || 0,
      })
    } catch (error) {
      console.error('Error loading products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }))
    setPagination(prev => ({ ...prev, currentPage: 1 }))
  }

  const handleClearFilters = () => {
    setFilters({
      categories: [],
      brands: [],
      sizes: [],
      colors: [],
      priceRange: null,
    })
    setSearchParams({})
  }

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, currentPage: page }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const sortOptions = [
    { value: 'newest', label: 'Mới nhất' },
    { value: 'price-asc', label: 'Giá: Thấp đến cao' },
    { value: 'price-desc', label: 'Giá: Cao đến thấp' },
    { value: 'name-asc', label: 'Tên: A-Z' },
    { value: 'name-desc', label: 'Tên: Z-A' },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="container-custom py-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <a href="/" className="hover:text-primary-600">Trang chủ</a>
            <span>/</span>
            <span className="text-gray-900 font-medium">Sản phẩm</span>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="flex gap-6">
          {/* Filters Sidebar - Desktop */}
          <aside className="hidden lg:block w-64 flex-shrink-0">
            <FiltersBar
              filters={filters}
              onFilterChange={handleFilterChange}
              onClearFilters={handleClearFilters}
            />
          </aside>

          {/* Mobile Filters */}
          {showFilters && (
            <div className="fixed inset-0 bg-black/50 z-50 lg:hidden" onClick={() => setShowFilters(false)}>
              <div 
                className="absolute left-0 top-0 bottom-0 w-80 bg-white overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-4">
                  <button
                    onClick={() => setShowFilters(false)}
                    className="mb-4 text-gray-600 hover:text-gray-900"
                  >
                    ← Đóng
                  </button>
                  <FiltersBar
                    filters={filters}
                    onFilterChange={handleFilterChange}
                    onClearFilters={handleClearFilters}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="bg-white rounded-xl shadow-md p-4 mb-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  {/* Mobile Filter Button */}
                  <button
                    onClick={() => setShowFilters(true)}
                    className="lg:hidden flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    <SlidersHorizontal className="w-5 h-5" />
                    <span>Bộ lọc</span>
                  </button>

                  <p className="text-gray-600">
                    Showing all <span className="font-semibold text-gray-900">{pagination.totalItems}</span> results
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  {/* Sort */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-primary-500"
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>

                  {/* View Mode */}
                  <div className="hidden md:flex items-center gap-2 border border-gray-300 rounded-lg p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded transition-colors ${
                        viewMode === 'grid' 
                          ? 'bg-primary-600 text-white' 
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <Grid className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded transition-colors ${
                        viewMode === 'list' 
                          ? 'bg-primary-600 text-white' 
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <List className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
                    <div className="aspect-square bg-gray-200 rounded-lg mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">😕</div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  Không tìm thấy sản phẩm
                </h3>
                <p className="text-gray-600 mb-6">
                  Thử thay đổi bộ lọc hoặc tìm kiếm với từ khóa khác
                </p>
                <button
                  onClick={handleClearFilters}
                  className="btn-primary"
                >
                  Xóa bộ lọc
                </button>
              </div>
            ) : (
              <>
                <div className={`
                  ${viewMode === 'grid' 
                    ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
                    : 'flex flex-col gap-4'
                  }
                `}>
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <Pagination
                    currentPage={pagination.currentPage}
                    totalPages={pagination.totalPages}
                    onPageChange={handlePageChange}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ShopPage