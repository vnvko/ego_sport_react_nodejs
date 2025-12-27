import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Calendar, User, ArrowRight } from 'lucide-react'
import contentApi from '../api'
import { getImageUrl } from '../../../shared/utils/imageHelper'

const NewsPage = () => {
  const [newsItems, setNewsItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadNews()
  }, [])

  const loadNews = async () => {
    try {
      setLoading(true)
      const response = await contentApi.getAllNews()
      setNewsItems(response.data || [])
    } catch (error) {
      console.error('Error loading news:', error)
      setNewsItems([])
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const months = ['Tháng Một', 'Tháng Hai', 'Tháng Ba', 'Tháng Tư', 'Tháng Năm', 'Tháng Sáu', 
                    'Tháng Bảy', 'Tháng Tám', 'Tháng Chín', 'Tháng Mười', 'Tháng Mười Một', 'Tháng Mười Hai']
    return `${date.getDate()} ${months[date.getMonth()]}, ${date.getFullYear()}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="container-custom py-8">
          <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
            <Link to="/" className="hover:text-primary-600">Trang chủ</Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">Tin tức</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Tin tức</h1>
          <p className="text-gray-600">Cập nhật những xu hướng thời trang và tin tức mới nhất</p>
        </div>
      </div>

      {/* News Content */}
      <div className="container-custom py-12">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden shadow-md animate-pulse">
                <div className="aspect-video bg-gray-200"></div>
                <div className="p-6 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="h-4 bg-gray-200 rounded"></div>
                  <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {newsItems.length === 0 ? (
              <div className="col-span-3 text-center py-12">
                <p className="text-gray-500">Chưa có tin tức nào</p>
              </div>
            ) : (
              newsItems.map((item) => (
            <article
              key={item.id}
              className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 group"
            >
              <div className="aspect-video bg-gradient-to-br from-gray-200 to-gray-300 overflow-hidden">
                {item.image ? (
                  <img
                    src={getImageUrl(item.image)}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => e.target.src = '/placeholder.svg'}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    No Image
                  </div>
                )}
              </div>
              <div className="p-6">
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>{formatDate(item.created_at)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="w-4 h-4" />
                    <span>{item.author || 'Admin'}</span>
                  </div>
                </div>
                {item.category && (
                  <span className="inline-block px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-xs font-medium mb-3">
                    {item.category}
                  </span>
                )}
                <h3 className="font-bold text-xl mb-3 line-clamp-2 group-hover:text-primary-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-gray-600 mb-4 line-clamp-3">
                  {item.excerpt}
                </p>
                <Link
                  to={`/tin-tuc/${item.id}`}
                  className="text-primary-600 font-medium hover:text-primary-700 inline-flex items-center gap-2 group/link"
                >
                  Đọc thêm
                  <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                </Link>
              </div>
            </article>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default NewsPage

