import { Minus, Plus, X } from 'lucide-react'
import { formatMoney } from '../../../shared/utils/formatMoney'
import { getImageUrl } from '../../../shared/utils/imageHelper'

const CartItemRow = ({ item, onUpdateQuantity, onRemove }) => {
  const price = item.salePrice || item.price
  const total = price * item.quantity

  return (
    <div className="flex items-center gap-4 bg-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
      {/* Image */}
      <div className="w-24 h-24 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
        <img
          src={getImageUrl(item.image)}
          alt={item.name}
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = '/placeholder.svg' }}
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 mb-1 truncate">
          {item.name}
        </h3>
        {item.selectedSize && (
          <p className="text-sm text-gray-600 mb-1">Size: {item.selectedSize}</p>
        )}
        <p className="text-lg font-bold text-primary-600">
          {formatMoney(price)}
        </p>
      </div>

      {/* Quantity */}
      <div className="flex items-center border-2 border-gray-300 rounded-lg">
        <button
          onClick={() => onUpdateQuantity(item.id, item.selectedSize, item.quantity - 1)}
          className="p-2 hover:bg-gray-100 transition-colors"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="px-4 py-2 font-semibold min-w-[3rem] text-center">
          {item.quantity}
        </span>
        <button
          onClick={() => onUpdateQuantity(item.id, item.selectedSize, item.quantity + 1)}
          className="p-2 hover:bg-gray-100 transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Total */}
      <div className="text-right min-w-[120px]">
        <p className="text-lg font-bold text-gray-900">
          {formatMoney(total)}
        </p>
      </div>

      {/* Remove */}
      <button
        onClick={() => onRemove(item.id, item.selectedSize)}
        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
      >
        <X className="w-5 h-5" />
      </button>
    </div>
  )
}

export default CartItemRow