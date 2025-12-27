import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Package, User, MapPin, CreditCard, Printer } from 'lucide-react'
import { formatMoney } from '../../shared/utils/formatMoney'
import Button from '../../shared/components/Button'

const OrderDetailPage = () => {
  const { id } = useParams()

  const [order] = useState({
    id: 1,
    orderNumber: 'ORD-2025-001',
    status: 'processing',
    date: '2025-01-15 14:30',
    customer: {
      name: 'Nguyễn Văn A',
      email: 'nguyenvana@email.com',
      phone: '0901234567',
    },
    shipping: {
      address: '123 Nguyễn Huệ',
      district: 'Quận 1',
      city: 'Hồ Chí Minh',
      note: 'Giao giờ hành chính',
    },
    payment: {
      method: 'cod',
      paid: false,
    },
    items: [
      {
        id: 1,
        name: "Giày Thể Thao Nam Biti's Hunter X Liteknit",
        size: '42',
        quantity: 1,
        price: 899000,
        image: '/products/product-1.jpg',
      },
      {
        id: 2,
        name: 'Adidas Valstripes 2 ADV',
        size: '43',
        quantity: 1,
        price: 890000,
        image: '/products/product-2.jpg',
      },
    ],
    subtotal: 1789000,
    shipping: 0,
    total: 1789000,
  })

  const statusConfig = {
    pending: { label: 'Chờ xử lý', color: 'bg-yellow-100 text-yellow-800' },
    processing: { label: 'Đang xử lý', color: 'bg-blue-100 text-blue-800' },
    completed: { label: 'Hoàn thành', color: 'bg-green-100 text-green-800' },
    cancelled: { label: 'Đã hủy', color: 'bg-red-100 text-red-800' },
  }

  const paymentMethods = {
    cod: 'Thanh toán khi nhận hàng',
    bank: 'Chuyển khoản ngân hàng',
    card: 'Thanh toán bằng thẻ',
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          Quay lại danh sách
        </Link>
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Đơn hàng {order.orderNumber}
            </h1>
            <p className="text-gray-600">Đặt lúc {order.date}</p>
          </div>
          
          <Button variant="secondary" leftIcon={<Printer className="w-5 h-5" />}>
            In đơn hàng
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Order Items */}
        <div className="lg:col-span-2 space-y-6">
          {/* Items */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                <Package className="w-5 h-5 text-primary-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Sản phẩm</h2>
            </div>

            <div className="space-y-4">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 pb-4 border-b border-gray-200 last:border-0">
                  <div className="w-20 h-20 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 mb-1">{item.name}</h3>
                    <p className="text-sm text-gray-600">Size: {item.size}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 mb-1">x{item.quantity}</p>
                    <p className="font-bold text-gray-900">
                      {formatMoney(item.price * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
              <div className="flex items-center justify-between text-gray-600">
                <span>Tạm tính</span>
                <span className="font-semibold">{formatMoney(order.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between text-gray-600">
                <span>Phí vận chuyển</span>
                <span className="font-semibold">
                  {order.shipping === 0 ? (
                    <span className="text-green-600">Miễn phí</span>
                  ) : (
                    formatMoney(order.shipping)
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between text-xl font-bold text-gray-900 pt-3 border-t border-gray-200">
                <span>Tổng cộng</span>
                <span className="text-primary-600">{formatMoney(order.total)}</span>
              </div>
            </div>
          </div>

          {/* Shipping Info */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <MapPin className="w-5 h-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Địa chỉ giao hàng</h2>
            </div>

            <div className="space-y-2 text-gray-700">
              <p className="font-semibold">{order.customer.name}</p>
              <p>{order.customer.phone}</p>
              <p>{order.shipping.address}</p>
              <p>{order.shipping.district}, {order.shipping.city}</p>
              {order.shipping.note && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <span className="font-semibold">Ghi chú:</span> {order.shipping.note}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          {/* Status */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Trạng thái đơn hàng</h3>
            
            <select
              value={order.status}
              className={`w-full px-4 py-3 rounded-lg font-semibold ${statusConfig[order.status].color} border-0 focus:ring-2 focus:ring-primary-500`}
            >
              {Object.entries(statusConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>

            <div className="mt-6 space-y-3">
              <Button variant="primary" fullWidth>
                Cập nhật trạng thái
              </Button>
              <Button variant="danger" fullWidth>
                Hủy đơn hàng
              </Button>
            </div>
          </div>

          {/* Customer Info */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-purple-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Khách hàng</h3>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600 mb-1">Họ tên</p>
                <p className="font-semibold text-gray-900">{order.customer.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Email</p>
                <p className="font-semibold text-gray-900">{order.customer.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Số điện thoại</p>
                <p className="font-semibold text-gray-900">{order.customer.phone}</p>
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-green-600" />
              </div>
              <h3 className="text-lg font-bold text-gray-900">Thanh toán</h3>
            </div>

            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-600 mb-1">Phương thức</p>
                <p className="font-semibold text-gray-900">
                  {paymentMethods[order.payment.method]}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600 mb-1">Trạng thái</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                  order.payment.paid
                    ? 'bg-green-100 text-green-700'
                    : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {order.payment.paid ? 'Đã thanh toán' : 'Chưa thanh toán'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetailPage