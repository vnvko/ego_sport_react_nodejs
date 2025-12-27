import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Upload, X } from 'lucide-react'
import Input from '../../shared/components/Input'
import Button from '../../shared/components/Button'
import { adminNewsApi } from './news.api'
import { getImageUrl } from '../../shared/utils/imageHelper'

const NewsFormPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: '',
    author: 'Admin',
    status: 'active',
  })

  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [existingImage, setExistingImage] = useState('')

  useEffect(() => {
    if (isEdit) {
      loadNews()
    }
  }, [id])

  const loadNews = async () => {
    try {
      setLoading(true)
      const response = await adminNewsApi.getById(id)
      const news = response.data
      
      setFormData({
        title: news.title || '',
        excerpt: news.excerpt || '',
        content: news.content || '',
        category: news.category || '',
        author: news.author || 'Admin',
        status: news.status || 'active',
      })
      
      if (news.image) {
        const imageUrl = getImageUrl(news.image)
        setImagePreview(imageUrl)
        setExistingImage(news.image)
      }
    } catch (error) {
      console.error('Error loading news:', error)
      alert('Có lỗi xảy ra khi tải tin tức')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview('')
    setExistingImage('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const formDataToSend = new FormData()
      
      formDataToSend.append('title', formData.title)
      formDataToSend.append('excerpt', formData.excerpt || '')
      formDataToSend.append('content', formData.content || '')
      formDataToSend.append('category', formData.category || '')
      formDataToSend.append('author', formData.author || 'Admin')
      formDataToSend.append('status', formData.status)
      
      if (imageFile) {
        formDataToSend.append('image', imageFile)
      }

      if (isEdit) {
        await adminNewsApi.update(id, formDataToSend)
      } else {
        await adminNewsApi.create(formDataToSend)
      }
      
      alert(isEdit ? 'Cập nhật tin tức thành công!' : 'Tạo tin tức thành công!')
      navigate('/admin/news')
    } catch (error) {
      console.error('Error saving news:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Có lỗi xảy ra, vui lòng thử lại'
      alert(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const categories = ['Thời trang', 'Mẹo vặt', 'Sản phẩm', 'Tin tức', 'Khác']

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {isEdit ? 'Chỉnh sửa tin tức' : 'Thêm tin tức mới'}
        </h1>
        <p className="text-gray-600">
          {isEdit ? 'Cập nhật thông tin tin tức' : 'Điền thông tin tin tức mới'}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Thông tin cơ bản</h2>
              
              <div className="space-y-4">
                <Input
                  label="Tiêu đề"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  placeholder="VD: Giới trẻ Việt rộ một đi dép cá rổ phi"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tóm tắt
                  </label>
                  <textarea
                    name="excerpt"
                    value={formData.excerpt}
                    onChange={handleChange}
                    rows="3"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
                    placeholder="Tóm tắt ngắn gọn về bài viết..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nội dung
                  </label>
                  <textarea
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    rows="10"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
                    placeholder="Nội dung chi tiết của bài viết..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Danh mục
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
                    >
                      <option value="">Chọn danh mục</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Tác giả
                    </label>
                    <Input
                      name="author"
                      value={formData.author}
                      onChange={handleChange}
                      placeholder="Admin"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Hình ảnh</h2>
              
              <div className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary-500 transition-colors">
                  <input
                    type="file"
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

                {imagePreview && (
                  <div className="relative group">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 p-2 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Trạng thái</h2>
              
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
              >
                <option value="active">Hiển thị</option>
                <option value="inactive">Ẩn</option>
              </select>
            </div>

            <div className="space-y-3">
              <Button type="submit" variant="primary" fullWidth loading={loading}>
                {isEdit ? 'Cập nhật tin tức' : 'Tạo tin tức'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                fullWidth
                onClick={() => navigate('/admin/news')}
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

export default NewsFormPage
