import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Upload, X } from 'lucide-react'
import Input from '../../shared/components/Input'
import Button from '../../shared/components/Button'
import { adminPromotionsApi } from './promotions.api'
import { getImageUrl } from '../../shared/utils/imageHelper'

const PromotionFormPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    discount_percent: '',
    discount_amount: '',
    promo_code: '',
    valid_from: '',
    valid_until: '',
    min_order_amount: '',
    max_uses: '',
    status: 'active',
  })

  const [loading, setLoading] = useState(false)
  const [imagePreview, setImagePreview] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [existingImage, setExistingImage] = useState('')

  useEffect(() => {
    if (isEdit) {
      loadPromotion()
    }
  }, [id])

  const loadPromotion = async () => {
    try {
      setLoading(true)
      const response = await adminPromotionsApi.getById(id)
      const promo = response.data
      
      setFormData({
        title: promo.title || '',
        description: promo.description || '',
        discount_percent: promo.discount_percent || '',
        discount_amount: promo.discount_amount || '',
        promo_code: promo.promo_code || '',
        valid_from: promo.valid_from ? promo.valid_from.split('T')[0] : '',
        valid_until: promo.valid_until ? promo.valid_until.split('T')[0] : '',
        min_order_amount: promo.min_order_amount || '',
        max_uses: promo.max_uses || '',
        status: promo.status || 'active',
      })
      
      if (promo.image) {
        const imageUrl = getImageUrl(promo.image)
        setImagePreview(imageUrl)
        setExistingImage(promo.image)
      }
    } catch (error) {
      console.error('Error loading promotion:', error)
      alert('Có lỗi xảy ra khi tải khuyến mãi')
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
      formDataToSend.append('description', formData.description || '')
      formDataToSend.append('discount_percent', formData.discount_percent || '0')
      formDataToSend.append('discount_amount', formData.discount_amount || '0')
      formDataToSend.append('promo_code', formData.promo_code)
      formDataToSend.append('valid_from', formData.valid_from)
      formDataToSend.append('valid_until', formData.valid_until)
      formDataToSend.append('min_order_amount', formData.min_order_amount || '0')
      formDataToSend.append('max_uses', formData.max_uses || '')
      formDataToSend.append('status', formData.status)
      
      if (imageFile) {
        formDataToSend.append('image', imageFile)
      }

      if (isEdit) {
        await adminPromotionsApi.update(id, formDataToSend)
      } else {
        await adminPromotionsApi.create(formDataToSend)
      }
      
      alert(isEdit ? 'Cập nhật khuyến mãi thành công!' : 'Tạo khuyến mãi thành công!')
      navigate('/admin/promotions')
    } catch (error) {
      console.error('Error saving promotion:', error)
      const errorMessage = error.response?.data?.message || error.message || 'Có lỗi xảy ra, vui lòng thử lại'
      alert(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {isEdit ? 'Chỉnh sửa khuyến mãi' : 'Thêm khuyến mãi mới'}
        </h1>
        <p className="text-gray-600">
          {isEdit ? 'Cập nhật thông tin khuyến mãi' : 'Điền thông tin khuyến mãi mới'}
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
                  placeholder="VD: Giảm giá 50% cho tất cả giày thể thao"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Mô tả
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
                    placeholder="Mô tả về khuyến mãi..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Mã khuyến mãi"
                    name="promo_code"
                    value={formData.promo_code}
                    onChange={handleChange}
                    required
                    placeholder="SPORT50"
                  />

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Loại giảm giá
                    </label>
                    <select
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
                      onChange={(e) => {
                        if (e.target.value === 'percent') {
                          setFormData({ ...formData, discount_amount: '' })
                        } else {
                          setFormData({ ...formData, discount_percent: '' })
                        }
                      }}
                    >
                      <option value="percent">Giảm theo %</option>
                      <option value="amount">Giảm theo số tiền</option>
                      <option value="free">Miễn phí vận chuyển</option>
                    </select>
                  </div>
                </div>

                {formData.discount_percent !== '' && (
                  <Input
                    label="Phần trăm giảm giá (%)"
                    type="number"
                    name="discount_percent"
                    value={formData.discount_percent}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    placeholder="50"
                  />
                )}

                {formData.discount_amount !== '' && (
                  <Input
                    label="Số tiền giảm (₫)"
                    type="number"
                    name="discount_amount"
                    value={formData.discount_amount}
                    onChange={handleChange}
                    min="0"
                    placeholder="100000"
                  />
                )}

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Ngày bắt đầu"
                    type="date"
                    name="valid_from"
                    value={formData.valid_from}
                    onChange={handleChange}
                    required
                  />

                  <Input
                    label="Ngày kết thúc"
                    type="date"
                    name="valid_until"
                    value={formData.valid_until}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Đơn hàng tối thiểu (₫)"
                    type="number"
                    name="min_order_amount"
                    value={formData.min_order_amount}
                    onChange={handleChange}
                    min="0"
                    placeholder="500000"
                  />

                  <Input
                    label="Số lần sử dụng tối đa (để trống = không giới hạn)"
                    type="number"
                    name="max_uses"
                    value={formData.max_uses}
                    onChange={handleChange}
                    min="0"
                    placeholder="Không giới hạn"
                  />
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
                      className="w-full h-48 object-cover rounded-lg"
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
                <option value="active">Đang áp dụng</option>
                <option value="inactive">Tạm dừng</option>
                <option value="expired">Hết hạn</option>
              </select>
            </div>

            <div className="space-y-3">
              <Button type="submit" variant="primary" fullWidth loading={loading}>
                {isEdit ? 'Cập nhật khuyến mãi' : 'Tạo khuyến mãi'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                fullWidth
                onClick={() => navigate('/admin/promotions')}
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

export default PromotionFormPage
