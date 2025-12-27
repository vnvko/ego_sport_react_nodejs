import { useState, useEffect } from 'react'
import { ChevronDown, X } from 'lucide-react'
import categoriesApi from '../../categories/api'

const FiltersBar = ({ filters, onFilterChange, onClearFilters }) => {
  const [categories, setCategories] = useState([])
  const [expandedSections, setExpandedSections] = useState({
    category: true,
    brand: true,
    price: true,
    size: true,
    color: true,
  })

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      const response = await categoriesApi.getAll()
      setCategories(response.data || [])
    } catch (error) {
      console.error('Error loading categories:', error)
    }
  }

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const brands = [
    { id: 'adidas', name: 'Adidas' },
    { id: 'bitis-hunter', name: "Biti's Hunter" },
    { id: 'nike', name: 'Nike' },
    { id: 'converse', name: 'Converse' },
  ]

  const sizes = [39, 40, 41, 42, 43, 44, 45]

  const colors = [
    { id: 'cam', name: 'Cam', hex: '#fb923c' },
    { id: 'den', name: 'Đen', hex: '#000000' },
    { id: 'reu', name: 'Rêu', hex: '#4ade80' },
    { id: 'trang', name: 'Trắng', hex: '#ffffff' },
    { id: 'xanh-nhot', name: 'Xanh Nhớt', hex: '#3b82f6' },
  ]

  const priceRanges = [
    { id: 'under-500k', label: 'Dưới 500.000đ', min: 0, max: 500000 },
    { id: '500k-1m', label: '500.000đ - 1.000.000đ', min: 500000, max: 1000000 },
    { id: '1m-2m', label: '1.000.000đ - 2.000.000đ', min: 1000000, max: 2000000 },
    { id: 'over-2m', label: 'Trên 2.000.000đ', min: 2000000, max: null },
  ]

  const FilterSection = ({ title, sectionKey, children }) => (
    <div className="border-b border-gray-200 py-4">
      <button
        onClick={() => toggleSection(sectionKey)}
        className="flex items-center justify-between w-full text-left font-semibold text-gray-900 mb-3"
      >
        <span>{title}</span>
        <ChevronDown
          className={`w-5 h-5 transition-transform ${
            expandedSections[sectionKey] ? 'rotate-180' : ''
          }`}
        />
      </button>
      {expandedSections[sectionKey] && (
        <div className="space-y-2">{children}</div>
      )}
    </div>
  )

  const hasActiveFilters = Object.values(filters).some(value => 
    Array.isArray(value) ? value.length > 0 : value !== null
  )

  return (
    <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xl font-bold text-gray-900">Bộ lọc</h3>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Price Filter */}
      <FilterSection title="Giá" sectionKey="price">
        {priceRanges.map((range) => (
          <label key={range.id} className="flex items-center gap-2 cursor-pointer hover:text-primary-600">
            <input
              type="radio"
              name="price"
              checked={filters.priceRange === range.id}
              onChange={() => onFilterChange('priceRange', range.id)}
              className="w-4 h-4 text-primary-600 focus:ring-primary-500"
            />
            <span className="text-sm">{range.label}</span>
          </label>
        ))}
      </FilterSection>

      {/* Size Filter */}
      <FilterSection title="Size" sectionKey="size">
        <div className="grid grid-cols-4 gap-2">
          {sizes.map((size) => (
            <button
              key={size}
              onClick={() => {
                const newSizes = filters.sizes?.includes(size)
                  ? filters.sizes.filter(s => s !== size)
                  : [...(filters.sizes || []), size]
                onFilterChange('sizes', newSizes)
              }}
              className={`
                px-3 py-2 border-2 rounded-lg text-sm font-medium transition-all
                ${filters.sizes?.includes(size)
                  ? 'border-primary-600 bg-primary-600 text-white'
                  : 'border-gray-200 hover:border-primary-600'
                }
              `}
            >
              {size}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Color Filter */}
      <FilterSection title="Màu sắc" sectionKey="color">
        <div className="flex flex-wrap gap-2">
          {colors.map((color) => (
            <button
              key={color.id}
              onClick={() => {
                const newColors = filters.colors?.includes(color.id)
                  ? filters.colors.filter(c => c !== color.id)
                  : [...(filters.colors || []), color.id]
                onFilterChange('colors', newColors)
              }}
              className={`
                px-3 py-2 rounded-lg text-sm font-medium transition-all border-2
                ${filters.colors?.includes(color.id)
                  ? 'border-primary-600 bg-primary-50 text-primary-700'
                  : 'border-gray-200 hover:border-primary-600'
                }
              `}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-4 h-4 rounded-full border border-gray-300"
                  style={{ backgroundColor: color.hex }}
                />
                {color.name}
              </div>
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Brand Filter */}
      <FilterSection title="Thương hiệu" sectionKey="brand">
        {brands.map((brand) => (
          <label key={brand.id} className="flex items-center gap-2 cursor-pointer hover:text-primary-600">
            <input
              type="checkbox"
              checked={filters.brands?.includes(brand.id)}
              onChange={() => {
                const newBrands = filters.brands?.includes(brand.id)
                  ? filters.brands.filter(b => b !== brand.id)
                  : [...(filters.brands || []), brand.id]
                onFilterChange('brands', newBrands)
              }}
              className="w-4 h-4 text-primary-600 focus:ring-primary-500 rounded"
            />
            <span className="text-sm">{brand.name}</span>
          </label>
        ))}
      </FilterSection>

      {/* Category Filter */}
      <FilterSection title="Danh mục" sectionKey="category">
        {categories.map((category) => (
          <label key={category.id} className="flex items-center justify-between cursor-pointer hover:text-primary-600 group">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.categories?.includes(category.id) || filters.categories?.includes(category.slug)}
                onChange={() => {
                  const categoryId = category.slug || category.id
                  const newCategories = filters.categories?.includes(categoryId)
                    ? filters.categories.filter(c => c !== categoryId)
                    : [...(filters.categories || []), categoryId]
                  onFilterChange('categories', newCategories)
                }}
                className="w-4 h-4 text-primary-600 focus:ring-primary-500 rounded"
              />
              <span className="text-sm">{category.name}</span>
            </div>
            <span className="text-xs text-gray-400 group-hover:text-primary-600">
              ({category.product_count || 0})
            </span>
          </label>
        ))}
      </FilterSection>
    </div>
  )
}

export default FiltersBar