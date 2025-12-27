import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ShoppingCart, Heart, Share2, Truck, Shield, RefreshCw, Star } from 'lucide-react'
import { formatMoney } from '../../../shared/utils/formatMoney'
import { getImagesUrl, getFirstImageUrl } from '../../../shared/utils/imageHelper'
import { useCart } from '../../cart/useCart'
import ProductCard from '../components/ProductCard'
import productsApi from '../api'

const ProductDetailPage = () => {
  const { id } = useParams()
  const { addToCart } = useCart()
  
  const [product, setProduct] = useState(null)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('description')

  useEffect(() => {
    loadProduct()
    window.scrollTo(0, 0)
  }, [id])

  const loadProduct = async () => {
    setLoading(true)
    try {
      const [productData, related] = await Promise.all([
        productsApi.getById(id),
        productsApi.getRelated(id)
      ])
      
      setProduct(productData.data)
      setRelatedProducts(related.data || [])
      
      if (productData.data?.sizes?.length > 0) {
        setSelectedSize(productData.data.sizes[0])
      }
    } catch (error) {
      console.error('Error loading product:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    if (!selectedSize && product.sizes?.length > 0) {
      alert('Vui lòng chọn size')
      return
    }
    addToCart(product, quantity, selectedSize)
    alert('Đã thêm vào giỏ hàng!')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Không tìm thấy sản phẩm</h2>
          <Link to="/shop" className="btn-primary">Quay lại cửa hàng</Link>
        </div>
      </div>
    )
  }

  const images = getImagesUrl(product.images)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="container-custom py-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Link to="/" className="hover:text-primary-600">Trang chủ</Link>
            <span>/</span>
            <Link to="/shop" className="hover:text-primary-600">Sản phẩm</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">{product.category}</span>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Image Gallery */}
          <div>
            {/* Badge */}
            {product.isNew && (
              <div className="absolute top-4 left-4 z-10">
                <span className="badge badge-new">ĐỘC QUYỀN</span>
              </div>
            )}

            {/* Main Image */}
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg mb-4 aspect-square">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = '/placeholder.svg' }}
              />
            </div>

            {/* Thumbnails */}
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`
                    aspect-square rounded-lg overflow-hidden border-2 transition-all
                    ${selectedImage === index 
                      ? 'border-primary-600 shadow-lg' 
                      : 'border-gray-200 hover:border-gray-300'
                    }
                  `}
                >
                  <img src={img} alt={`${product.name} ${index + 1}`} className="w-full h-full object-cover" onError={(e) => { e.target.src = '/placeholder.svg' }} />
                </button>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div>
            <div className="bg-white rounded-2xl shadow-lg p-8">
              {/* Brand */}
              {product.brand && (
                <p className="text-primary-600 font-semibold mb-2">{product.brand}</p>
              )}

              {/* Title */}
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${
                        i < 4 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-gray-600">(142 đánh giá)</span>
              </div>

              {/* Price */}
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-200">
                <span className="text-4xl font-bold text-primary-600">
                  {formatMoney(product.price)}
                </span>
                {product.originalPrice && (
                  <>
                    <span className="text-xl text-gray-400 line-through">
                      {formatMoney(product.originalPrice)}
                    </span>
                    <span className="badge badge-sale">
                      Giảm {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}%
                    </span>
                  </>
                )}
              </div>

              {/* SKU & Category */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <span className="text-gray-600">Mã sản phẩm:</span>
                  <p className="font-semibold">{product.sku || product.id}</p>
                </div>
                <div>
                  <span className="text-gray-600">Danh mục:</span>
                  <p className="font-semibold">{product.category}</p>
                </div>
              </div>

              {/* Size Selection */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-semibold text-gray-900 mb-3">
                    Chọn size: {selectedSize && <span className="text-primary-600">{selectedSize}</span>}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`
                          px-6 py-3 border-2 rounded-lg font-semibold transition-all
                          ${selectedSize === size
                            ? 'border-primary-600 bg-primary-600 text-white shadow-lg'
                            : 'border-gray-300 hover:border-primary-600'
                          }
                        `}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-900 mb-3">
                  Số lượng:
                </label>
                <div className="flex items-center gap-4">
                  <div className="flex items-center border-2 border-gray-300 rounded-lg">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-4 py-2 hover:bg-gray-100 transition-colors"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-16 text-center border-x-2 border-gray-300 py-2 focus:outline-none"
                    />
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-4 py-2 hover:bg-gray-100 transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-gray-600">
                    {product.stock} sản phẩm có sẵn
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 mb-6">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Thêm vào giỏ
                </button>
                <button className="p-4 border-2 border-gray-300 rounded-lg hover:border-red-500 hover:text-red-500 transition-all">
                  <Heart className="w-6 h-6" />
                </button>
                <button className="p-4 border-2 border-gray-300 rounded-lg hover:border-primary-600 hover:text-primary-600 transition-all">
                  <Share2 className="w-6 h-6" />
                </button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-gray-200">
                <div className="text-center">
                  <Truck className="w-8 h-8 mx-auto mb-2 text-primary-600" />
                  <p className="text-sm font-medium">Miễn phí vận chuyển</p>
                </div>
                <div className="text-center">
                  <Shield className="w-8 h-8 mx-auto mb-2 text-primary-600" />
                  <p className="text-sm font-medium">Bảo hành 12 tháng</p>
                </div>
                <div className="text-center">
                  <RefreshCw className="w-8 h-8 mx-auto mb-2 text-primary-600" />
                  <p className="text-sm font-medium">Đổi trả 7 ngày</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-12">
          <div className="flex gap-6 border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveTab('description')}
              className={`pb-4 font-semibold transition-colors ${
                activeTab === 'description'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Mô tả sản phẩm
            </button>
            <button
              onClick={() => setActiveTab('specifications')}
              className={`pb-4 font-semibold transition-colors ${
                activeTab === 'specifications'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Thông số kỹ thuật
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`pb-4 font-semibold transition-colors ${
                activeTab === 'reviews'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Đánh giá (142)
            </button>
          </div>

          {activeTab === 'description' && (
            <div className="prose max-w-none">
              <p className="text-gray-700 leading-relaxed">
                {product.description || 'Sản phẩm chính hãng, chất lượng cao với thiết kế hiện đại và thoải mái.'}
              </p>
            </div>
          )}

          {activeTab === 'specifications' && (
            <table className="w-full">
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="py-3 text-gray-600 font-medium">Màu sắc</td>
                  <td className="py-3">{product.color || 'Xanh Nhớt'}</td>
                </tr>
                <tr className="border-b border-gray-200">
                  <td className="py-3 text-gray-600 font-medium">Size</td>
                  <td className="py-3">{product.sizes?.join(', ')}</td>
                </tr>
                <tr className="border-b border-gray-200">
                  <td className="py-3 text-gray-600 font-medium">Thương hiệu</td>
                  <td className="py-3">{product.brand}</td>
                </tr>
              </tbody>
            </table>
          )}

          {activeTab === 'reviews' && (
            <div className="text-gray-600">Chưa có đánh giá nào</div>
          )}
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="section-title mb-8">Sản phẩm tương tự</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.slice(0, 4).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProductDetailPage