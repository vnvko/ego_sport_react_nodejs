import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, TrendingUp, Zap, Star } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import productsApi from '../api'
import categoriesApi from '../../categories/api'
import contentApi from '../../content/api'

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [newProducts, setNewProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [featured, newArrivals, categoriesData] = await Promise.all([
        productsApi.getFeatured(),
        productsApi.getNewArrivals(),
        categoriesApi.getAll(),
      ])
      setFeaturedProducts(featured.data || [])
      setNewProducts(newArrivals.data || [])
      setCategories(categoriesData.data || [])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubscribe = async () => {
    if (!email) return alert('Vui lòng nhập email')
    try {
      setSubmitting(true)
      const resp = await contentApi.subscribe(email)
      alert(resp.message || 'Đăng ký thành công')
      setEmail('')
    } catch (err) {
      console.error(err)
      const message = err.response?.data?.message || err.message || 'Lỗi khi đăng ký'
      alert(message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[600px] bg-gradient-to-br from-primary-600 via-primary-700 to-dark-900 overflow-hidden">
        <div className="absolute inset-0 bg-[url('/patterns/dots.svg')] opacity-10"></div>
        
        <div className="container-custom h-full flex items-center relative z-10">
          <div className="max-w-2xl text-white">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-6">
              <Zap className="w-4 h-4" />
              <span className="text-sm font-medium">Bộ sưu tập mùa đông 2025</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Bứt phá sức mạnh<br />
              <span className="text-primary-300">Với giày thể thao</span>
            </h1>
            
            <p className="text-xl mb-8 text-gray-200">
              Khám phá bộ sưu tập giày thể thao chính hãng từ các thương hiệu hàng đầu thế giới
            </p>
            
            <div className="flex items-center gap-4">
              <Link to="/shop" className="px-8 py-4 bg-white text-primary-700 rounded-lg font-semibold hover:bg-gray-100 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1">
                Mua ngay
              </Link>
              <Link to="/shop" className="px-8 py-4 border-2 border-white text-white rounded-lg font-semibold hover:bg-white/10 transition-all">
                Khám phá
              </Link>
            </div>
          </div>

          {/* Hero Image */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1/2 hidden lg:block">
            <img
              src="/giay_hero.png"
              alt="Featured Shoe"
              className="w-full drop-shadow-2xl animate-float"
            />
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex items-start justify-center p-2">
            <div className="w-1 h-3 bg-white/50 rounded-full"></div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="container-custom py-16">
        <div className="text-center mb-12">
          <h2 className="section-title">Danh mục sản phẩm</h2>
          <p className="section-subtitle">Khám phá bộ sưu tập đa dạng của chúng tôi</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="aspect-square rounded-xl bg-gray-200 animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/shop?category=${category.slug || category.id}`}
                className="group relative aspect-square rounded-xl overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                  <span className="text-4xl mb-2 group-hover:scale-110 transition-transform">
                    {category.icon || '👟'}
                  </span>
                  <h3 className="text-white font-semibold text-sm">{category.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="bg-gray-50 py-16">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                <h2 className="section-title">Sản phẩm nổi bật</h2>
              </div>
              <p className="section-subtitle">Những sản phẩm được mua nhiều nhất</p>
            </div>
            <Link
              to="/shop"
              className="flex items-center gap-2 text-primary-600 font-semibold hover:gap-4 transition-all"
            >
              Xem tất cả
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl p-6 animate-pulse">
                  <div className="aspect-square bg-gray-200 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="container-custom py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-6 h-6 text-primary-600" />
              <h2 className="section-title">Tin mới nhất</h2>
            </div>
            <p className="section-subtitle">Nơi cập nhật những xu hướng thời trang mới nhất cho bạn</p>
          </div>
          <Link
            to="/tin-tuc"
            className="flex items-center gap-2 text-primary-600 font-semibold hover:gap-4 transition-all"
          >
            Xem tất cả
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <article key={i} className="group bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300">
              <div className="aspect-video bg-gradient-to-br from-gray-200 to-gray-300 overflow-hidden">
                <img
                  src={`/blog/post-${i}.jpg`}
                  alt={`Blog post ${i}`}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <div className="text-sm text-gray-500 mb-2">22 Tháng Mười, 2019</div>
                <h3 className="font-bold text-lg mb-3 line-clamp-2 group-hover:text-primary-600 transition-colors">
                  {i === 1 && 'Giới trẻ Việt rộ một đi dép cá rổ phi'}
                  {i === 2 && 'Chọn giày dép lúc nào cũng vừa in chân'}
                  {i === 3 && 'Thêm 5 đôi sneaker màu ngọt lịm'}
                </h3>
                <Link to={`/tin-tuc/${i}`} className="text-primary-600 font-medium hover:underline">
                  Đọc thêm →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-700 py-16">
        <div className="container-custom text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Đăng ký nhận tin khuyến mãi</h2>
          <p className="text-xl mb-8 text-primary-100">
            Nhận ngay ưu đãi 10% cho đơn hàng đầu tiên
          </p>
          <div className="max-w-md mx-auto flex gap-2">
            <input
              type="email"
              placeholder="Nhập email của bạn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 px-6 py-4 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
            />
            <button
              onClick={handleSubscribe}
              disabled={submitting}
              className="px-8 py-4 bg-white text-primary-700 rounded-lg font-semibold hover:bg-gray-100 transition-colors disabled:opacity-60"
            >
              {submitting ? 'Đang gửi...' : 'Đăng ký'}
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage