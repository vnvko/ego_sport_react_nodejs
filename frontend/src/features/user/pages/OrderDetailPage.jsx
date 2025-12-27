import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Package } from 'lucide-react'
import { formatMoney } from '../../../shared/utils/formatMoney'
import { getFirstImageUrl } from '../../../shared/utils/imageHelper'
import axiosClient from '../../../shared/api/axiosClient'

const OrderDetailPage = () => {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrder()
  }, [id])

  const loadOrder = async () => {
    setLoading(true)
    try {
      const response = await axiosClient.get(`/orders/${id}`)
      setOrder(response.data)
    } catch (error) {
      console.error('Error loading order:', error)
    } finally {
      setLoading(false)
    }
  }

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  }

  const statusLabels = {
    pending: 'Chờ xử lý',
    processing: 'Đang xử lý',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-4">Không tìm thấy đơn hàng</h2>
          <Link to="/orders" className="btn-primary">
            Quay lại danh sách đơn hàng
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        <Link
          to="/orders"
          className="inline-flex items-center gap-2 text-gray-600 hover:text-primary-600 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Quay lại
        </Link>

        <div className="bg-white rounded-xl shadow-md overflow-hidden mb-6">
          {/* Order Header */}
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-primary-50 to-primary-100">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  Đơn hàng #{order.order_number || order.id}
                </h1>
                <p className="text-sm text-gray-600">
                  Đặt ngày: {formatDate(order.created_at)}
                </p>
              </div>
              <div className="text-right">
                <span className={`px-4 py-2 rounded-full text-sm font-medium ${statusColors[order.status] || statusColors.pending}`}>
                  {statusLabels[order.status] || 'Chờ xử lý'}
                </span>
                <p className="text-2xl font-bold text-primary-600 mt-2">
                  {formatMoney(order.total)}
                </p>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Sản phẩm</h2>
            <div className="space-y-4">
              {(order.items || []).map((item, index) => (
                <div key={index} className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
                  <img
                    src={getFirstImageUrl(item.product_image ? [item.product_image] : [])}
                    alt={item.product_name}
                    className="w-24 h-24 object-cover rounded-lg"
                    onError={(e) => { e.target.src = '/placeholder.svg' }}
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{item.product_name}</h3>
                    <p className="text-sm text-gray-600">
                      Size: {item.size || 'N/A'} • Số lượng: {item.quantity}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      Đơn giá: {formatMoney(item.price)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">
                      {formatMoney(item.total)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Summary */}
          <div className="p-6 bg-gray-50 border-t border-gray-200">
            <div className="max-w-md ml-auto space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Tạm tính:</span>
                <span>{formatMoney(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Phí vận chuyển:</span>
                <span>{formatMoney(order.shipping_fee || 0)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-2 border-t border-gray-300">
                <span>Tổng cộng:</span>
                <span className="text-primary-600">{formatMoney(order.total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Shipping Information */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Thông tin giao hàng</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600 mb-1">Người nhận:</p>
              <p className="font-medium">{order.customer_name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Số điện thoại:</p>
              <p className="font-medium">{order.customer_phone}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Email:</p>
              <p className="font-medium">{order.customer_email}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 mb-1">Phương thức thanh toán:</p>
              <p className="font-medium">
                {order.payment_method === 'cod' ? 'Thanh toán khi nhận hàng' : 
                 order.payment_method === 'bank' ? 'Chuyển khoản' : 
                 order.payment_method || 'Chưa xác định'}
              </p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-gray-600 mb-1">Địa chỉ giao hàng:</p>
              <p className="font-medium">
                {order.shipping_address}
                {order.shipping_district && `, ${order.shipping_district}`}
                {order.shipping_city && `, ${order.shipping_city}`}
              </p>
            </div>
            {order.note && (
              <div className="md:col-span-2">
                <p className="text-sm text-gray-600 mb-1">Ghi chú:</p>
                <p className="font-medium">{order.note}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailPage

