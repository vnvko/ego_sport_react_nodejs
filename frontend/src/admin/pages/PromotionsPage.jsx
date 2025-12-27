import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Edit, Trash2 } from 'lucide-react'
import { adminPromotionsApi } from './promotions.api'

const PromotionsPage = () => {
  const [promotions, setPromotions] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadPromotions()
  }, [searchTerm])

  const loadPromotions = async () => {
    try {
      setLoading(true)
      const params = {
        page: 1,
        limit: 50,
      }
      const response = await adminPromotionsApi.getAll(params)
      setPromotions(response.data || [])
    } catch (error) {
      console.error('Error loading promotions:', error)
      alert('Có lỗi xảy ra khi tải khuyến mãi')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa khuyến mãi này?')) {
      try {
        await adminPromotionsApi.delete(id)
        await loadPromotions()
        alert('Xóa khuyến mãi thành công!')
      } catch (error) {
        console.error('Error deleting promotion:', error)
        alert('Có lỗi xảy ra khi xóa khuyến mãi')
      }
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN')
  }

  const isExpired = (validUntil) => {
    if (!validUntil) return false
    return new Date(validUntil) < new Date()
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Khuyến mãi</h1>
          <p className="text-gray-600">Quản lý các chương trình khuyến mãi</p>
        </div>
        <Link
          to="/admin/promotions/create"
          className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Thêm khuyến mãi
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {loading ? (
          <div className="p-6">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">Tiêu đề</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">Mã khuyến mãi</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">Giảm giá</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">Hạn sử dụng</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">Trạng thái</th>
                  <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {promotions.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-gray-500">
                      Không có khuyến mãi nào
                    </td>
                  </tr>
                ) : (
                  promotions.map((promo) => (
                    <tr key={promo.id} className="hover:bg-gray-50 transition-colors">
                      <td className="py-4 px-6">
                        <p className="font-semibold text-gray-900">{promo.title}</p>
                        <p className="text-sm text-gray-500 line-clamp-1">{promo.description}</p>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-bold">
                          {promo.promo_code}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        {promo.discount_percent > 0 ? (
                          <span className="font-bold text-red-600">-{promo.discount_percent}%</span>
                        ) : promo.discount_amount > 0 ? (
                          <span className="font-bold text-red-600">-{promo.discount_amount.toLocaleString()}₫</span>
                        ) : (
                          <span className="text-gray-500">Miễn phí vận chuyển</span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-gray-600">
                        {formatDate(promo.valid_until)}
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          isExpired(promo.valid_until)
                            ? 'bg-gray-100 text-gray-700'
                            : promo.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {isExpired(promo.valid_until) ? 'Hết hạn' : promo.status === 'active' ? 'Đang áp dụng' : 'Tạm dừng'}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/admin/promotions/${promo.id}/edit`}
                            className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          >
                            <Edit className="w-5 h-5" />
                          </Link>
                          <button
                            onClick={() => handleDelete(promo.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default PromotionsPage
