import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Trash2, Eye } from 'lucide-react'
import { useWishlist } from '../useWishlist'
import { useCart } from '../../cart/useCart'
import { formatMoney, calculateDiscount } from '../../../shared/utils/formatMoney'
import { getFirstImageUrl } from '../../../shared/utils/imageHelper'
import productsApi from '../../products/api'

const WishlistPage = () => {
  const { wishlist, removeFromWishlist, clearWishlist, count } = useWishlist()
  const { addToCart } = useCart()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProducts()
  }, [wishlist])

  const loadProducts = async () => {
    if (wishlist.length === 0) {
      setProducts([])
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      // Load full product details for wishlist items
      const productPromises = wishlist.map(item => 
        productsApi.getById(item.id).catch(() => null)
      )
      const results = await Promise.all(productPromises)
      const validProducts = results
        .filter(result => result && result.data)
        .map(result => result.data)
      
      setProducts(validProducts)
    } catch (error) {
      console.error('Error loading wishlist products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = (product) => {
    addToCart(product, 1)
    alert('Đã thêm vào giỏ hàng!')
  }

  const handleRemove = (productId) => {
    removeFromWishlist(productId)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Sản phẩm yêu thích</h1>
          <p className="text-gray-600">
            {count > 0 ? `Bạn có ${count} sản phẩm yêu thích` : 'Chưa có sản phẩm yêu thích nào'}
          </p>
        </div>

        {count === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <Heart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Danh sách yêu thích trống
            </h3>
            <p className="text-gray-600 mb-6">
              Hãy thêm sản phẩm vào danh sách yêu thích để xem lại sau
            </p>
            <Link to="/shop" className="btn-primary inline-block">
              Mua sắm ngay
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <p className="text-gray-600">
                Hiển thị {products.length} sản phẩm
              </p>
              {count > 0 && (
                <button
                  onClick={clearWishlist}
                  className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  Xóa tất cả
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => {
                const discount = calculateDiscount(
                  product.original_price || product.originalPrice,
                  product.price
                )
                const hasDiscount = discount > 0

                return (
                  <div
                    key={product.id}
                    className="group relative bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
                  >
                    {/* Badges */}
                    <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
                      {product.is_new && (
                        <span className="badge badge-new">MỚI</span>
                      )}
                      {hasDiscount && (
                        <span className="badge badge-sale">-{discount}%</span>
                      )}
                    </div>

                    {/* Remove from Wishlist Button */}
                    <button
                      onClick={() => handleRemove(product.id)}
                      className="absolute top-3 right-3 z-10 p-2 bg-white rounded-full shadow-md hover:bg-red-50 text-red-500 transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>

                    {/* Image */}
                    <Link
                      to={`/product/${product.id}`}
                      className="block relative overflow-hidden aspect-square"
                    >
                      <img
                        src={getFirstImageUrl(product.images)}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        onError={(e) => {
                          e.target.src = '/placeholder.svg'
                        }}
                      />

                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
                        <Link
                          to={`/product/${product.id}`}
                          className="p-3 bg-white rounded-full hover:bg-primary-600 hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0"
                        >
                          <Eye className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            handleAddToCart(product)
                          }}
                          className="p-3 bg-white rounded-full hover:bg-primary-600 hover:text-white transition-all transform translate-y-4 group-hover:translate-y-0 delay-75"
                        >
                          <ShoppingCart className="w-5 h-5" />
                        </button>
                      </div>
                    </Link>

                    {/* Product Info */}
                    <div className="p-4">
                      {/* Brand */}
                      {product.brand && (
                        <p className="text-xs text-gray-500 mb-1">{product.brand}</p>
                      )}

                      {/* Name */}
                      <Link
                        to={`/product/${product.id}`}
                        className="block font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-primary-600 transition-colors"
                      >
                        {product.name}
                      </Link>

                      {/* Price */}
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg font-bold text-primary-600">
                          {formatMoney(product.price)}
                        </span>
                        {hasDiscount && (
                          <span className="text-sm text-gray-400 line-through">
                            {formatMoney(product.original_price || product.originalPrice)}
                          </span>
                        )}
                      </div>

                      {/* Sizes */}
                      {product.sizes && product.sizes.length > 0 && (
                        <div className="flex flex-wrap gap-1 mb-3">
                          {product.sizes.slice(0, 5).map((size) => (
                            <span
                              key={size}
                              className="px-2 py-1 text-xs border border-gray-200 rounded hover:border-primary-600 transition-colors"
                            >
                              {size}
                            </span>
                          ))}
                          {product.sizes.length > 5 && (
                            <span className="px-2 py-1 text-xs text-gray-500">
                              +{product.sizes.length - 5}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Add to Cart Button */}
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="w-full btn-primary flex items-center justify-center gap-2"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        <span>Thêm vào giỏ</span>
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default WishlistPage

