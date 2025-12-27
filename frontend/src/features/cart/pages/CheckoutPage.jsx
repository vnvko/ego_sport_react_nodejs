import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CreditCard, Truck, MapPin } from 'lucide-react'
import { formatMoney } from '../../../shared/utils/formatMoney'
import { useCart } from '../useCart'
import { useAuth } from '../../auth/useAuth'
import Input from '../../../shared/components/Input'
import Button from '../../../shared/components/Button'

const CheckoutPage = () => {
  const navigate = useNavigate()
  const { cart, getCartTotal, clearCart } = useCart()
  const { user } = useAuth()

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    district: '',
    note: '',
    paymentMethod: 'cod',
  })

  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Call API to create order
      // await ordersApi.create({ ...formData, items: cart.items })
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      clearCart()
      alert('Đặt hàng thành công!')
      navigate('/')
    } catch (error) {
      console.error('Error creating order:', error)
      alert('Có lỗi xảy ra, vui lòng thử lại')
    } finally {
      setLoading(false)
    }
  }

  const subtotal = getCartTotal()
  const shipping = subtotal > 500000 ? 0 : 30000
  const total = subtotal + shipping

  if (!cart.items || cart.items.length === 0) {
    navigate('/cart')
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container-custom py-4">
          <h1 className="text-2xl font-bold text-gray-900">Thanh toán</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="container-custom py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Info */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <Truck className="w-5 h-5 text-primary-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Thông tin giao hàng</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Họ và tên"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  placeholder="Nguyễn Văn A"
                />
                <Input
                  label="Số điện thoại"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  placeholder="0901234567"
                />
                <Input
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="email@example.com"
                  className="md:col-span-2"
                />
                <Input
                  label="Địa chỉ"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="Số nhà, tên đường"
                  className="md:col-span-2"
                />
                <Input
                  label="Quận/Huyện"
                  name="district"
                  value={formData.district}
                  onChange={handleChange}
                  required
                  placeholder="Quận 1"
                />
                <Input
                  label="Tỉnh/Thành phố"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="Hồ Chí Minh"
                />
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ghi chú đơn hàng (không bắt buộc)
                  </label>
                  <textarea
                    name="note"
                    value={formData.note}
                    onChange={handleChange}
                    rows="3"
                    placeholder="Ghi chú về đơn hàng..."
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-primary-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Phương thức thanh toán</h2>
              </div>

              <div className="space-y-3">
                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-primary-500 transition-colors">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={formData.paymentMethod === 'cod'}
                    onChange={handleChange}
                    className="w-5 h-5 text-primary-600 focus:ring-primary-500"
                  />
                  <div className="ml-3">
                    <p className="font-semibold text-gray-900">Thanh toán khi nhận hàng (COD)</p>
                    <p className="text-sm text-gray-600">Thanh toán bằng tiền mặt khi nhận hàng</p>
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-primary-500 transition-colors">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bank"
                    checked={formData.paymentMethod === 'bank'}
                    onChange={handleChange}
                    className="w-5 h-5 text-primary-600 focus:ring-primary-500"
                  />
                  <div className="ml-3">
                    <p className="font-semibold text-gray-900">Chuyển khoản ngân hàng</p>
                    <p className="text-sm text-gray-600">Chuyển khoản qua ngân hàng</p>
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-primary-500 transition-colors opacity-50">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    disabled
                    className="w-5 h-5 text-primary-600 focus:ring-primary-500"
                  />
                  <div className="ml-3">
                    <p className="font-semibold text-gray-900">Thanh toán bằng thẻ</p>
                    <p className="text-sm text-gray-600">Visa, Mastercard (Sắp ra mắt)</p>
                  </div>
                </label>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Đơn hàng của bạn
              </h3>

              {/* Order Items */}
              <div className="space-y-3 mb-6 max-h-64 overflow-y-auto custom-scrollbar">
                {cart.items.map((item) => (
                  <div key={`${item.id}-${item.selectedSize}`} className="flex items-center gap-3">
                    <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-gray-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-gray-600">
                        {item.selectedSize && `Size: ${item.selectedSize} - `}
                        Số lượng: {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-sm text-gray-900">
                      {formatMoney((item.salePrice || item.price) * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Order Total */}
              <div className="space-y-3 py-4 border-t border-b border-gray-200 mb-6">
                <div className="flex items-center justify-between text-gray-600">
                  <span>Tạm tính</span>
                  <span className="font-semibold">{formatMoney(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between text-gray-600">
                  <span>Phí vận chuyển</span>
                  <span className="font-semibold">
                    {shipping === 0 ? (
                      <span className="text-green-600">Miễn phí</span>
                    ) : (
                      formatMoney(shipping)
                    )}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between mb-6">
                <span className="text-lg font-bold text-gray-900">Tổng cộng</span>
                <span className="text-2xl font-bold text-primary-600">
                  {formatMoney(total)}
                </span>
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={loading}
              >
                Đặt hàng
              </Button>

              <div className="mt-4 space-y-2 text-xs text-gray-600">
                <div className="flex items-start gap-2">
                  <span>✓</span>
                  <span>Đơn hàng sẽ được giao trong 2-3 ngày</span>
                </div>
                <div className="flex items-start gap-2">
                  <span>✓</span>
                  <span>Miễn phí đổi trả trong 7 ngày</span>
                </div>
                <div className="flex items-start gap-2">
                  <span>✓</span>
                  <span>Bảo mật thông tin 100%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}

export default CheckoutPage