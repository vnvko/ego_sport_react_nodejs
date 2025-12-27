import { Link } from 'react-router-dom'
import { Facebook, Instagram, Youtube, Mail, Phone, MapPin } from 'lucide-react'

const Footer = () => {
  const brands = [
    { name: 'Adidas', logo: '/brands/adidas.png' },
    { name: 'Nike', logo: '/brands/nike.png' },
    { name: "Biti's Hunter", logo: '/brands/bitis.png' },
    { name: 'Converse', logo: '/brands/converse.png' },
  ]

  return (
    <footer className="bg-dark-900 text-white mt-20">
      {/* Brand Partners */}
      <div className="border-b border-dark-700">
        <div className="container-custom py-8">
          <h3 className="text-center text-xl font-bold mb-6">
            # Thương hiệu nổi tiếng - Chúng tôi luôn đem đến khách hàng những thương hiệu hàng đầu thế giới
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {['Mizuki', 'Converse', 'Azzahra', 'Hollister', 'D&G', 'Mintu Shop'].map((brand) => (
              <div key={brand} className="bg-white rounded-lg p-4 flex items-center justify-center h-20 hover:shadow-lg transition-shadow">
                <span className="text-gray-900 font-semibold">{brand}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="container-custom py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-bold mb-4">THÔNG TIN LIÊN HỆ</h3>
            <p className="text-gray-400 mb-4 leading-relaxed">
              Công ty cổ phần EGO Sport là một công ty cổ đông thuộc sở hữu của EGO Creative với vai trò là nhà cung cấp các phụ kiện thời trang thể thao đến với khách hàng khắp mọi miền tổ quốc.
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary-500 flex-shrink-0 mt-1" />
                <span className="text-gray-400">Địa chỉ: 23 TL31, Thạnh Lộc, Q12</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary-500 flex-shrink-0" />
                <span className="text-gray-400">Hotline: (+84) 967694148</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-primary-500 flex-shrink-0" />
                <span className="text-gray-400">Email: vnvko.data@gmail.com</span>
              </div>
            </div>
          </div>

          {/* Policies */}
          <div>
            <h3 className="text-xl font-bold mb-4">CHÍNH SÁCH</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/huong-dan-mua-hang" className="text-gray-400 hover:text-primary-500 transition-colors">
                  • Hướng dẫn mua hàng
                </Link>
              </li>
              <li>
                <Link to="/chinh-sach-thanh-toan" className="text-gray-400 hover:text-primary-500 transition-colors">
                  • Chính sách thanh toán
                </Link>
              </li>
              <li>
                <Link to="/chinh-sach-bao-hanh" className="text-gray-400 hover:text-primary-500 transition-colors">
                  • Chính sách bảo hành
                </Link>
              </li>
              <li>
                <Link to="/chinh-sach-van-chuyen" className="text-gray-400 hover:text-primary-500 transition-colors">
                  • Chính sách vận chuyển
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xl font-bold mb-4">THÔNG TIN</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/ve-chung-toi" className="text-gray-400 hover:text-primary-500 transition-colors">
                  • Về chúng tôi
                </Link>
              </li>
              <li>
                <Link to="/cau-hoi-thuong-gap" className="text-gray-400 hover:text-primary-500 transition-colors">
                  • Câu hỏi thường gặp
                </Link>
              </li>
              <li>
                <Link to="/tin-tuc" className="text-gray-400 hover:text-primary-500 transition-colors">
                  • Tin tức
                </Link>
              </li>
              <li>
                <Link to="/lien-he" className="text-gray-400 hover:text-primary-500 transition-colors">
                  • Liên hệ
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-xl font-bold mb-4">ĐĂNG KÍ NHẬN TIN</h3>
            <p className="text-gray-400 mb-4">
              Gửi email đăng ký để nhận thông báo mới nhất về khuyến mãi, sự kiện nổi bật dành cho khách hàng.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Nhập email"
                className="flex-1 px-4 py-2 rounded-lg bg-dark-800 border border-dark-700 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
              <button className="px-6 py-2 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors">
                ĐĂNG KÍ
              </button>
            </div>
            
            {/* Payment Methods */}
            <div className="mt-6">
              <div className="flex flex-wrap gap-2">
                {['PayPal', 'Payza', 'Visa', 'Banking', 'Western Union', 'Discover'].map((method) => (
                  <div key={method} className="bg-white rounded px-2 py-1 text-xs text-gray-900 font-medium">
                    {method}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-dark-700">
        <div className="container-custom py-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-400 text-sm">
              © 2025 EGO Sport. All rights reserved. <span className="text-primary-500">vnvko</span>
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-gray-400 hover:text-primary-500 transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary-500 transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-gray-400 hover:text-primary-500 transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer