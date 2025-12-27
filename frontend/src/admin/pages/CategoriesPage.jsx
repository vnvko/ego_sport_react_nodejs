import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, FolderTree } from 'lucide-react'
import Button from '../../shared/components/Button'
import Input from '../../shared/components/Input'
import { adminCategoriesApi } from './categories.api'

const CategoriesPage = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  const [showModal, setShowModal] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    icon: '',
  })

  useEffect(() => {
    loadCategories()
  }, [])

  const loadCategories = async () => {
    try {
      setLoading(true)
      const response = await adminCategoriesApi.getAll()
      setCategories(response.data || [])
    } catch (error) {
      console.error('Error loading categories:', error)
      alert('Có lỗi xảy ra khi tải danh mục')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (category) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      slug: category.slug,
      icon: category.icon || '',
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa danh mục này?')) {
      try {
        await adminCategoriesApi.delete(id)
        await loadCategories()
        alert('Xóa danh mục thành công!')
      } catch (error) {
        console.error('Error deleting category:', error)
        alert('Có lỗi xảy ra khi xóa danh mục')
      }
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      if (editingCategory) {
        await adminCategoriesApi.update(editingCategory.id, formData)
        alert('Cập nhật danh mục thành công!')
      } else {
        await adminCategoriesApi.create(formData)
        alert('Thêm danh mục thành công!')
      }
      
      setShowModal(false)
      setEditingCategory(null)
      setFormData({ name: '', slug: '', icon: '' })
      await loadCategories()
    } catch (error) {
      console.error('Error saving category:', error)
      alert('Có lỗi xảy ra, vui lòng thử lại')
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
      ...(name === 'name' && !editingCategory ? {
        slug: value.toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '')
      } : {})
    })
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Danh mục</h1>
          <p className="text-gray-600">Quản lý danh mục sản phẩm</p>
        </div>
        <Button
          onClick={() => {
            setEditingCategory(null)
            setFormData({ name: '', slug: '', icon: '' })
            setShowModal(true)
          }}
          leftIcon={<Plus className="w-5 h-5" />}
        >
          Thêm danh mục
        </Button>
      </div>

      {/* Categories Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl shadow-md p-6 animate-pulse">
              <div className="w-16 h-16 bg-gray-200 rounded-xl mb-4"></div>
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {categories.map((category) => (
          <div
            key={category.id}
            className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-all duration-300 group"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-100 to-primary-200 rounded-xl flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                {category.icon}
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleEdit(category)}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(category.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {category.name}
            </h3>
            <p className="text-sm text-gray-600 mb-3">
              Slug: {category.slug}
            </p>
            <div className="flex items-center gap-2 text-primary-600">
              <FolderTree className="w-4 h-4" />
              <span className="text-sm font-medium">
                {category.product_count || 0} sản phẩm
              </span>
            </div>
          </div>
        ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 animate-scale-in">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingCategory ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Tên danh mục"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                placeholder="VD: Giày thể thao"
              />

              <Input
                label="Slug"
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                required
                placeholder="giay-the-thao"
              />

              <Input
                label="Icon (Emoji)"
                name="icon"
                value={formData.icon}
                onChange={handleChange}
                required
                placeholder="👟"
              />

              <div className="flex gap-3 pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  fullWidth
                >
                  {editingCategory ? 'Cập nhật' : 'Thêm mới'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  fullWidth
                  onClick={() => {
                    setShowModal(false)
                    setEditingCategory(null)
                    setFormData({ name: '', slug: '', icon: '' })
                  }}
                >
                  Hủy
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default CategoriesPage