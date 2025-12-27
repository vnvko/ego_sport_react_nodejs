import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Upload, X } from 'lucide-react'
import Input from '../../shared/components/Input'
import Button from '../../shared/components/Button'
import { adminProductsApi } from './products.api'
import { adminCategoriesApi } from './categories.api'
import { getImagesUrl } from '../../shared/utils/imageHelper'

const ProductFormPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category_id: '',
    brand: '',
    price: '',
    original_price: '',
    stock: '',
    sizes: [],
    colors: [],
    images: [],
    status: 'active',
  })

  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState([])
  const [imageFiles, setImageFiles] = useState([]) // Lưu các file ảnh đã chọn
  const [existingImages, setExistingImages] = useState([]) // Lưu ảnh cũ từ server
  const [categories, setCategories] = useState([])

  useEffect(() => {
    loadCategories()
    if (isEdit) {
      loadProduct()
    }
  }, [id])

  const loadCategories = async () => {
    try {
      const response = await adminCategoriesApi.getAll()
      setCategories(response.data || [])
    } catch (error) {
      console.error('Error loading categories:', error)
    }
  }

  const loadProduct = async () => {
    try {
      setLoading(true)
      const response = await adminProductsApi.getById(id)
      const product = response.data
      
      // Convert image paths to full URLs for preview
      const imageUrls = product.images && product.images.length > 0 
        ? getImagesUrl(product.images) 
        : []
      
      setFormData({
        name: product.name || '',
        description: product.description || '',
        category_id: product.category_id || '',
        brand: product.brand || '',
        price: product.price || '',
        original_price: product.original_price || '',
        stock: product.stock || '',
        sizes: product.sizes || [],
        colors: product.colors || [],
        images: product.images || [],
        status: product.status || 'active',
      })
      setImagePreview(imageUrls)
      setExistingImages(product.images || []) // Lưu ảnh cũ
      setImageFiles([]) // Reset file mới
    } catch (error) {
      console.error('Error loading product:', error)
      alert('Có lỗi xảy ra khi tải sản phẩm')
    } finally {
      setLoading(false)
    }
  }

  const brands = [
    { value: 'adidas', label: 'Adidas' },
    { value: 'nike', label: 'Nike' },
    { value: 'bitis', label: "Biti's Hunter" },
    { value: 'converse', label: 'Converse' },
  ]

  const availableSizes = [39, 40, 41, 42, 43, 44, 45]

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSizeToggle = (size) => {
    setFormData({
      ...formData,
      sizes: formData.sizes.includes(size)
        ? formData.sizes.filter(s => s !== size)
        : [...formData.sizes, size],
    })
  }

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files)
    if (files.length === 0) return

    // Lưu file vào state
    setImageFiles(prev => [...prev, ...files])

    // Hiển thị preview
    files.forEach(file => {
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(prev => [...prev, reader.result])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeImage = (index) => {
    const existingCount = existingImages.length
    
    if (index < existingCount) {
      // Xóa ảnh cũ
      setExistingImages(prev => prev.filter((_, i) => i !== index))
      setImagePreview(prev => prev.filter((_, i) => i !== index))
    } else {
      // Xóa file mới
      const fileIndex = index - existingCount
      setImageFiles(prev => prev.filter((_, i) => i !== fileIndex))
      setImagePreview(prev => prev.filter((_, i) => i !== index))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Tạo FormData để gửi file
      const formDataToSend = new FormData()
      
      // Thêm các field text
      formDataToSend.append('name', formData.name)
      formDataToSend.append('description', formData.description || '')
      formDataToSend.append('category_id', formData.category_id)
      formDataToSend.append('brand', formData.brand)
      formDataToSend.append('price', parseFloat(formData.price))
      if (formData.original_price) {
        formDataToSend.append('original_price', parseFloat(formData.original_price))
      }
      formDataToSend.append('stock', parseInt(formData.stock))
      formDataToSend.append('status', formData.status)
      
      // Thêm sizes và colors dưới dạng JSON string
      formDataToSend.append('sizes', JSON.stringify(formData.sizes))
      formDataToSend.append('colors', JSON.stringify(formData.colors))
      
      // Nếu có ảnh cũ còn lại, gửi lại để giữ lại
      if (isEdit && existingImages.length > 0) {
        formDataToSend.append('existing_images', JSON.stringify(existingImages))
      }
      
      // Thêm các file ảnh mới
      imageFiles.forEach((file, index) => {
        formDataToSend.append('images', file)
      })

      if (isEdit) {
        await adminProductsApi.update(id, formDataToSend)
      } else {
        await adminProductsApi.create(formDataToSend)
        // Reset form sau khi tạo mới thành công
        setFormData({
          name: '',
          description: '',
          category_id: '',
          brand: '',
          price: '',
          original_price: '',
          stock: '',
          sizes: [],
          colors: [],
          images: [],
          status: 'active',
        })
        setImagePreview([])
        setImageFiles([])
        setExistingImages([])
      }
      
      alert(isEdit ? 'Cập nhật sản phẩm thành công!' : 'Thêm sản phẩm thành công!')
      navigate('/admin/products')
    } catch (error) {
      console.error('Error saving product:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Có lỗi xảy ra, vui lòng thử lại'
      console.error('Error details:', {
        message: errorMessage,
        status: error.response?.status,
        data: error.response?.data
      })
      alert(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {isEdit ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
        </h1>
        <p className="text-gray-600">
          {isEdit ? 'Cập nhật thông tin sản phẩm' : 'Điền thông tin sản phẩm mới'}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Thông tin cơ bản</h2>
              
              <div className="space-y-4">
                <Input
                  label="Tên sản phẩm"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="VD: Giày thể thao Nike Air Max"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mô tả
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="5"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
                    placeholder="Mô tả chi tiết về sản phẩm..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Danh mục
                    </label>
                    <select
                      name="category_id"
                      value={formData.category_id}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
                    >
                      <option value="">Chọn danh mục</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Thương hiệu
                    </label>
                    <select
                      name="brand"
                      value={formData.brand}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
                    >
                      <option value="">Chọn thương hiệu</option>
                      {brands.map(brand => (
                        <option key={brand.value} value={brand.value}>
                          {brand.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Hình ảnh</h2>
              
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition-colors">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <Upload className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 mb-2">
                      Kéo thả hoặc click để tải ảnh lên
                    </p>
                    <p className="text-sm text-gray-500">
                      Hỗ trợ: JPG, PNG (tối đa 5MB)
                    </p>
                  </label>
                </div>

                {imagePreview.length > 0 && (
                  <div className="grid grid-cols-4 gap-4">
                    {imagePreview.map((img, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={img}
                          alt={`Preview ${index}`}
                          className="w-full aspect-square object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                
                {imagePreview.length === 0 && (
                  <p className="text-sm text-gray-500 text-center py-4">
                    Chưa có ảnh nào được chọn
                  </p>
                )}
              </div>
            </div>

            {/* Sizes */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Size</h2>
              
              <div className="grid grid-cols-7 gap-3">
                {availableSizes.map(size => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => handleSizeToggle(size)}
                    className={`
                      px-4 py-3 border-2 rounded-lg font-semibold transition-all
                      ${formData.sizes.includes(size)
                        ? 'border-primary-600 bg-primary-600 text-white'
                        : 'border-gray-300 hover:border-primary-600'
                      }
                    `}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* Pricing */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Giá & Tồn kho</h2>
              
              <div className="space-y-4">
                <Input
                  label="Giá bán"
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  placeholder="899000"
                />

                <Input
                  label="Giá gốc (không bắt buộc)"
                  type="number"
                  name="original_price"
                  value={formData.original_price}
                  onChange={handleChange}
                  placeholder="1200000"
                />

                <Input
                  label="Số lượng tồn kho"
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  required
                  placeholder="100"
                />
              </div>
            </div>

            {/* Status */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Trạng thái</h2>
              
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
              >
                <option value="active">Đang bán</option>
                <option value="inactive">Ngừng bán</option>
              </select>
            </div>

            {/* Actions */}
            <div className="space-y-3">
              <Button type="submit" variant="primary" fullWidth loading={loading}>
                {isEdit ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                fullWidth
                onClick={() => navigate('/admin/products')}
              >
                Hủy
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

export default ProductFormPage