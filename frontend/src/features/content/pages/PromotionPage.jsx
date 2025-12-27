import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Tag, Calendar, ArrowRight } from 'lucide-react'
import { formatMoney } from '../../../shared/utils/formatMoney'
import contentApi from '../api'
import { getImageUrl } from '../../../shared/utils/imageHelper'

const PromotionPage = () => {
  const [promotions, setPromotions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadPromotions()
  }, [])

  const loadPromotions = async () => {
    try {
      setLoading(true)
      const response = await contentApi.getAllPromotions()
      setPromotions(response.data || [])
    } catch (error) {
      console.error('Error loading promotions:', error)
      setPromotions([])
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="container-custom py-12">
          <div className="flex items-center gap-2 text-sm text-primary-100 mb-4">
            <Link to="/" className="hover:text-white">Trang chủ</Link>
            <span>/</span>
            <span>Khuyến mãi</span>
          </div>
          <h1 className="text-4xl font-bold mb-2">Khuyến mãi đặc biệt</h1>
          <p className="text-primary-100 text-lg">Những ưu đãi hấp dẫn đang chờ bạn</p>
        </div>
      </div>

      {/* Promotions Grid */}
      <div className="container-custom py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden shadow-lg animate-pulse">
                <div className="h-48 bg-gray-200"></div>
                <div className="p-6 space-y-3">
                  <div className="h-6 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {promotions.length === 0 ? (
              <div className="col-span-2 text-center py-12">
                <p className="text-gray-500">Chưa có khuyến mãi nào</p>
              </div>
            ) : (
              promotions.map((promo) => (
                <div
                  key={promo.id}
                  className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 group"
                >
                  <div className="relative h-48 bg-gradient-to-br from-primary-500 to-primary-700 overflow-hidden">
                    {promo.image ? (
                      <img
                        src={getImageUrl(promo.image)}
                        alt={promo.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.style.display = 'none'
                        }}
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-black/20"></div>
                    <div className="absolute top-4 right-4">
                      {promo.discount_percent > 0 ? (
                        <div className="bg-red-500 text-white px-4 py-2 rounded-full font-bold text-xl">
                          -{promo.discount_percent}%
                        </div>
                      ) : promo.discount_amount > 0 ? (
                        <div className="bg-red-500 text-white px-4 py-2 rounded-full font-bold text-sm">
                          -{formatMoney(promo.discount_amount)}
                        </div>
                      ) : (
                        <div className="bg-green-500 text-white px-4 py-2 rounded-full font-bold text-sm">
                          <Tag className="w-5 h-5 inline" />
                        </div>
                      )}
                    </div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4" />
                        <span>Đến hết: {formatDate(promo.valid_until)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                      {promo.title}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {promo.description}
                    </p>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Mã khuyến mãi</p>
                        <p className="font-bold text-primary-600 text-lg">{promo.promo_code}</p>
                      </div>
                      <Link
                        to="/shop"
                        className="btn-primary inline-flex items-center gap-2"
                      >
                        Áp dụng ngay
                        <ArrowRight className="w-5 h-5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Terms */}
        <div className="mt-12 bg-white rounded-xl shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Điều khoản và điều kiện</h2>
          <ul className="space-y-2 text-gray-600">
            <li>• Các khuyến mãi không được áp dụng đồng thời</li>
            <li>• Áp dụng cho sản phẩm có sẵn trong kho</li>
            <li>• Không áp dụng cho các sản phẩm đã giảm giá</li>
            <li>• EGO Sport có quyền thay đổi hoặc hủy bỏ khuyến mãi bất cứ lúc nào</li>
            <li>• Khuyến mãi có thể kết thúc sớm hơn dự kiến nếu hết số lượng</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default PromotionPage

