import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Package, Users, ShoppingCart, DollarSign } from 'lucide-react'
import { formatMoney } from '../../shared/utils/formatMoney'
import axiosClient from '../../shared/api/axiosClient'

const DashboardPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0,
  })

  const [recentOrders, setRecentOrders] = useState([])

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    setLoading(true)
    try {
      // Load dashboard stats
      const dashboardData = await axiosClient.get('/admin/dashboard')

      setStats({
        totalRevenue: dashboardData.orders?.total_revenue || 0,
        totalOrders: dashboardData.orders?.total_orders || 0,
        totalProducts: dashboardData.products || 0,
        totalUsers: dashboardData.users || 0,
      })

      // Load recent orders
      const ordersResponse = await axiosClient.get('/admin/orders', {
        params: { page: 1, limit: 5 }
      })
      setRecentOrders(ordersResponse.data || ordersResponse || [])
    } catch (error) {
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const StatCard = ({ icon: Icon, label, value, growth, color }) => (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 ${color} rounded-lg flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        {growth && (
          <span className={`text-sm font-semibold ${growth > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {growth > 0 ? '+' : ''}{growth}%
          </span>
        )}
      </div>
      <p className="text-gray-600 text-sm mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  )

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  }

  const statusLabels = {
    pending: 'Chờ xử lý',
    processing: 'Đang xử lý',
    completed: 'Hoàn thành',
    cancelled: 'Đã hủy',
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Tổng quan về hoạt động của cửa hàng</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={DollarSign}
          label="Doanh thu"
          value={formatMoney(stats.totalRevenue)}
          color="bg-gradient-to-br from-green-500 to-green-600"
        />
        <StatCard
          icon={ShoppingCart}
          label="Đơn hàng"
          value={stats.totalOrders}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
        />
        <StatCard
          icon={Package}
          label="Sản phẩm"
          value={stats.totalProducts}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
        />
        <StatCard
          icon={Users}
          label="Khách hàng"
          value={stats.totalUsers}
          color="bg-gradient-to-br from-primary-500 to-primary-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Đơn hàng gần đây</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Mã đơn</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Khách hàng</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Tổng tiền</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Trạng thái</th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Ngày</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4 text-sm font-medium">
                      <Link to={`/admin/orders/${order.id}`} className="hover:text-primary-600">
                        #{order.order_number || order.id}
                      </Link>
                    </td>
                    <td className="py-3 px-4 text-sm">{order.customer_name || order.user_name}</td>
                    <td className="py-3 px-4 text-sm font-semibold">{formatMoney(order.total)}</td>
                    <td className="py-3 px-4 text-sm">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.status] || statusColors.pending}`}>
                        {statusLabels[order.status] || 'Chờ xử lý'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600">{formatDate(order.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Thao tác nhanh</h2>
          <div className="space-y-3">
            <button 
              onClick={() => navigate('/admin/products/create')}
              className="w-full flex items-center gap-3 px-4 py-3 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors"
            >
              <Package className="w-5 h-5" />
              <span className="font-medium">Thêm sản phẩm mới</span>
            </button>
            <button 
              onClick={() => navigate('/admin/orders')}
              className="w-full flex items-center gap-3 px-4 py-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="font-medium">Xem đơn hàng</span>
            </button>
            <button 
              onClick={() => navigate('/admin/users')}
              className="w-full flex items-center gap-3 px-4 py-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 transition-colors"
            >
              <Users className="w-5 h-5" />
              <span className="font-medium">Quản lý khách hàng</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage