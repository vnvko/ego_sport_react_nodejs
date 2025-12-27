import { Link } from 'react-router-dom'
import { ShoppingCart, Heart, Eye } from 'lucide-react'
import { formatMoney, calculateDiscount } from '../../../shared/utils/formatMoney'
import { getFirstImageUrl, getImageUrl } from '../../../shared/utils/imageHelper'
import { useCart } from '../../cart/useCart'

const ProductCard = ({ product }) => {
  const { addToCart } = useCart()
  const discount = calculateDiscount(product.originalPrice, product.price)
  const hasDiscount = discount > 0

  const handleAddToCart = (e) => {
    e.preventDefault()
    addToCart(product, 1)
  }

  return (
    <div className="group relative bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2">
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-2">
        {product.isNew && (
          <span className="badge badge-new">MỚI</span>
        )}
        {hasDiscount && (
          <span className="badge badge-sale">-{discount}%</span>
        )}
      </div>

      {/* Wishlist Button */}
      <button className="absolute top-3 right-3 z-10 p-2 bg-white rounded-full shadow-md hover:bg-red-50 hover:text-red-500 transition-all opacity-0 group-hover:opacity-100">
        <Heart className="w-5 h-5" />
      </button>

      {/* Image */}
      <Link to={`/product/${product.id}`} className="block relative overflow-hidden aspect-square">
        <img
          src={getFirstImageUrl(product.images)}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => {
            e.target.src = getImageUrl(null)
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
            onClick={handleAddToCart}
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
              {formatMoney(product.originalPrice)}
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
          onClick={handleAddToCart}
          className="w-full btn-primary flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Thêm vào giỏ</span>
        </button>
      </div>
    </div>
  )
}

export default ProductCard