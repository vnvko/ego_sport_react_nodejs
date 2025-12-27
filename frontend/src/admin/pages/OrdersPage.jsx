import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Search, Eye, Filter } from 'lucide-react'
import { formatMoney } from '../../shared/utils/formatMoney'
import Pagination from '../../shared/components/Pagination'
import { adminOrdersApi } from './orders.api'

const OrdersPage = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  })

  useEffect(() => {
    loadOrders()
  }, [pagination.currentPage, statusFilter, searchTerm])

  const loadOrders = async () => {
    try {
      setLoading(true)
      const params = {
        page: pagination.currentPage,
        limit: 12,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: searchTerm || undefined,
      }
      const response = await adminOrdersApi.getAll(params)
      setOrders(response.data || [])
      setPagination({
        currentPage: response.pagination?.page || 1,
        totalPages: response.pagination?.totalPages || 1,
        totalItems: response.pagination?.total || 0,
      })
    } catch (error) {
      console.error('Error loading orders:', error)
      alert('Có lỗi xảy ra khi tải đơn hàng')
    } finally {
      setLoading(false)
    }
  }

  const statusConfig = {
    pending: {
      label: 'Chờ xử lý',
      color: 'bg-yellow-100 text-yellow-800',
      badge: 'bg-yellow-500',
    },
    processing: {
      label: 'Đang xử lý',
      color: 'bg-blue-100 text-blue-800',
      badge: 'bg-blue-500',
    },
    completed: {
      label: 'Hoàn thành',
      color: 'bg-green-100 text-green-800',
      badge: 'bg-green-500',
    },
    cancelled: {
      label: 'Đã hủy',
      color: 'bg-red-100 text-red-800',
      badge: 'bg-red-500',
    },
  }

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await adminOrdersApi.updateStatus(orderId, newStatus)
      await loadOrders()
      alert('Cập nhật trạng thái đơn hàng thành công!')
    } catch (error) {
      console.error('Error updating order status:', error)
      alert('Có lỗi xảy ra khi cập nhật trạng thái')
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Đơn hàng</h1>
        <p className="text-gray-600">Quản lý tất cả đơn hàng của cửa hàng</p>
      </div>

      {/* Stats */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          {Object.entries(statusConfig).map(([key, config]) => {
            const count = orders.filter(o => o.status === key).length
            return (
              <div key={key} className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600 text-sm font-medium">{config.label}</span>
                  <div className={`w-3 h-3 rounded-full ${config.badge}`}></div>
                </div>
                <p className="text-3xl font-bold text-gray-900">{count}</p>
              </div>
            )
          })}
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-md p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Tìm kiếm đơn hàng..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
          
          <div className="flex items-center gap-3">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
            >
              <option value="all">Tất cả trạng thái</option>
              {Object.entries(statusConfig).map(([key, config]) => (
                <option key={key} value={key}>{config.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {loading ? (
          <div className="p-6">
            <div className="animate-pulse space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                    Mã đơn hàng
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                    Khách hàng
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                    Ngày đặt
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                    Số lượng
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                    Tổng tiền
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                    Trạng thái
                  </th>
                  <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-gray-500">
                      Không có đơn hàng nào
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    <span className="font-semibold text-primary-600">
                      {order.order_number || order.orderNumber}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="font-medium text-gray-900">{order.customer_name || order.customer?.name}</p>
                      <p className="text-sm text-gray-500">{order.customer_email || order.customer?.email}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-600">
                      {new Date(order.created_at || order.date).toLocaleString('vi-VN')}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm font-medium text-gray-900">
                      {order.items_count || order.items || 0} sản phẩm
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="font-bold text-gray-900">
                      {formatMoney(order.total)}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig[order.status].color} border-0 focus:ring-2 focus:ring-primary-500 cursor-pointer`}
                    >
                      {Object.entries(statusConfig).map(([key, config]) => (
                        <option key={key} value={key}>{config.label}</option>
                      ))}
                    </select>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/orders/${order.id}`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Eye className="w-5 h-5" />
                      </Link>
                    </div>
                  </td>
                  </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {!loading && pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200">
            <Pagination
              currentPage={pagination.currentPage}
              totalPages={pagination.totalPages}
              onPageChange={(page) => setPagination({ ...pagination, currentPage: page })}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default OrdersPage