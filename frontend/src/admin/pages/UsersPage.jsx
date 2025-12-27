import { useState, useEffect } from 'react'
import { Search, UserPlus, Edit, Trash2, Mail, Phone } from 'lucide-react'
import Pagination from '../../shared/components/Pagination'
import { adminUsersApi } from './users.api'

const UsersPage = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
  })

  useEffect(() => {
    loadUsers()
  }, [pagination.currentPage, roleFilter, searchTerm])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const params = {
        page: pagination.currentPage,
        limit: 12,
        role: roleFilter !== 'all' ? roleFilter : undefined,
        search: searchTerm || undefined,
      }
      const response = await adminUsersApi.getAll(params)
      setUsers(response.data || [])
      setPagination({
        currentPage: response.pagination?.page || 1,
        totalPages: response.pagination?.totalPages || 1,
        totalItems: response.pagination?.total || 0,
      })
    } catch (error) {
      console.error('Error loading users:', error)
      alert('Có lỗi xảy ra khi tải người dùng')
    } finally {
      setLoading(false)
    }
  }

  const roleConfig = {
    admin: { label: 'Quản trị viên', color: 'bg-purple-100 text-purple-800' },
    customer: { label: 'Khách hàng', color: 'bg-blue-100 text-blue-800' },
  }

  const statusConfig = {
    active: { label: 'Hoạt động', color: 'bg-green-100 text-green-800' },
    inactive: { label: 'Ngừng hoạt động', color: 'bg-red-100 text-red-800' },
  }

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) {
      try {
        await adminUsersApi.delete(id)
        await loadUsers()
        alert('Xóa người dùng thành công!')
      } catch (error) {
        console.error('Error deleting user:', error)
        alert('Có lỗi xảy ra khi xóa người dùng')
      }
    }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Người dùng</h1>
          <p className="text-gray-600">Quản lý tất cả người dùng</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-colors">
          <UserPlus className="w-5 h-5" />
          Thêm người dùng
        </button>
      </div>

      {/* Stats */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Mail className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Tổng người dùng</p>
                <p className="text-2xl font-bold text-gray-900">{pagination.totalItems}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <UserPlus className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Quản trị viên</p>
                <p className="text-2xl font-bold text-gray-900">
                  {users.filter(u => u.role === 'admin').length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Phone className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Khách hàng</p>
                <p className="text-2xl font-bold text-gray-900">
                  {users.filter(u => u.role === 'customer').length}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-md p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Tìm kiếm người dùng..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setPagination({ ...pagination, currentPage: 1 })
              }}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  loadUsers()
                }
              }}
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          </div>
          
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value)
              setPagination({ ...pagination, currentPage: 1 })
            }}
            className="px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
          >
            <option value="all">Tất cả vai trò</option>
            <option value="admin">Quản trị viên</option>
            <option value="customer">Khách hàng</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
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
                    Người dùng
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                    Liên hệ
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                    Vai trò
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                    Trạng thái
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-600">
                    Ngày tham gia
                  </th>
                  <th className="text-right py-4 px-6 text-sm font-semibold text-gray-600">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-gray-500">
                      Không có người dùng nào
                    </td>
                  </tr>
                ) : (
                  users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-bold">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{user.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <div>
                      <p className="text-sm text-gray-900">{user.email}</p>
                      <p className="text-sm text-gray-500">{user.phone}</p>
                    </div>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${roleConfig[user.role]?.color || 'bg-gray-100 text-gray-800'}`}>
                      {roleConfig[user.role]?.label || user.role}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig[user.status]?.color || 'bg-gray-100 text-gray-800'}`}>
                      {statusConfig[user.status]?.label || user.status}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm text-gray-600">
                      {new Date(user.created_at || user.joinedDate).toLocaleDateString('vi-VN')}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end gap-2">
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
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

export default UsersPage