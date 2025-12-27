import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, ArrowRight } from 'lucide-react'
import { formatMoney } from '../../../shared/utils/formatMoney'
import { useCart } from '../useCart'
import CartItemRow from '../components/CartItemRow'

const CartPage = () => {
  const navigate = useNavigate()
  const { cart, updateQuantity, removeFromCart, getCartTotal, clearCart } = useCart()

  const subtotal = getCartTotal()
  const shipping = subtotal > 500000 ? 0 : 30000
  const total = subtotal + shipping

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-24 h-24 mx-auto text-gray-300 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Giỏ hàng trống
          </h2>
          <p className="text-gray-600 mb-6">
            Chưa có sản phẩm nào trong giỏ hàng của bạn
          </p>
          <Link to="/shop" className="btn-primary inline-flex items-center gap-2">
            Tiếp tục mua sắm
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container-custom py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Link to="/" className="hover:text-primary-600">Trang chủ</Link>
              <span>/</span>
              <span className="text-gray-900 font-medium">Giỏ hàng</span>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Giỏ hàng ({cart.items.length} sản phẩm)
                </h2>
                <button
                  onClick={clearCart}
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  Xóa tất cả
                </button>
              </div>

              <div className="space-y-4">
                {cart.items.map((item) => (
                  <CartItemRow
                    key={`${item.id}-${item.selectedSize}`}
                    item={item}
                    onUpdateQuantity={updateQuantity}
                    onRemove={removeFromCart}
                  />
                ))}
              </div>

              {/* Continue Shopping */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <Link
                  to="/shop"
                  className="text-primary-600 font-medium hover:text-primary-700 inline-flex items-center gap-2"
                >
                  ← Tiếp tục mua sắm
                </Link>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-6">
                Tổng đơn hàng
              </h3>

              <div className="space-y-4 mb-6">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Tạm tính</span>
                  <span className="font-semibold">{formatMoney(subtotal)}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Phí vận chuyển</span>
                  <span className="font-semibold">
                    {shipping === 0 ? (
                      <span className="text-green-600">Miễn phí</span>
                    ) : (
                      formatMoney(shipping)
                    )}
                  </span>
                </div>

                {subtotal < 500000 && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm text-yellow-800">
                    Mua thêm {formatMoney(500000 - subtotal)} để được miễn phí vận chuyển
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-lg font-bold text-gray-900">Tổng cộng</span>
                    <span className="text-2xl font-bold text-primary-600">
                      {formatMoney(total)}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">(Đã bao gồm VAT nếu có)</p>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full btn-primary flex items-center justify-center gap-2 mb-3"
              >
                Thanh toán
                <ArrowRight className="w-5 h-5" />
              </button>

              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex items-start gap-2">
                  <span>✓</span>
                  <span>Miễn phí vận chuyển cho đơn hàng từ 500.000đ</span>
                </div>
                <div className="flex items-start gap-2">
                  <span>✓</span>
                  <span>Đổi trả trong vòng 7 ngày</span>
                </div>
                <div className="flex items-start gap-2">
                  <span>✓</span>
                  <span>Bảo hành chính hãng 12 tháng</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartPage