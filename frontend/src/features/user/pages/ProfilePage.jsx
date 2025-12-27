import { useState } from 'react'
import { User, Mail, Phone, MapPin, Lock, Package } from 'lucide-react'
import { useAuth } from '../../auth/useAuth'
import Input from '../../../shared/components/Input'
import Button from '../../../shared/components/Button'

const ProfilePage = () => {
  const { user, updateUser } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(false)

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
  })

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value,
    })
  }

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    })
  }

  const handleProfileSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      // await authApi.updateProfile(profileData)
      updateUser({ ...user, ...profileData })
      alert('Cập nhật thông tin thành công!')
    } catch (error) {
      alert('Có lỗi xảy ra, vui lòng thử lại')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Mật khẩu xác nhận không khớp')
      return
    }

    setLoading(true)

    try {
      // await authApi.changePassword(passwordData)
      alert('Đổi mật khẩu thành công!')
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      })
    } catch (error) {
      alert('Có lỗi xảy ra, vui lòng thử lại')
    } finally {
      setLoading(false)
    }
  }

  const tabs = [
    { id: 'profile', label: 'Thông tin cá nhân', icon: User },
    { id: 'orders', label: 'Đơn hàng', icon: Package },
    { id: 'password', label: 'Đổi mật khẩu', icon: Lock },
  ]

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container-custom">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Tài khoản của tôi</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-md p-6">
              {/* User Info */}
              <div className="text-center mb-6 pb-6 border-b border-gray-200">
                <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full mx-auto mb-3 flex items-center justify-center text-white text-2xl font-bold">
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <h3 className="font-bold text-gray-900">{user?.name}</h3>
                <p className="text-sm text-gray-600">{user?.email}</p>
              </div>

              {/* Menu */}
              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`
                        w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                        ${activeTab === tab.id
                          ? 'bg-primary-600 text-white shadow-lg'
                          : 'text-gray-700 hover:bg-gray-100'
                        }
                      `}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  )
                })}
              </nav>
            </div>
          </div>

          {/* Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl shadow-md p-8">
              {/* Profile Tab */}
              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Thông tin cá nhân</h2>
                  <form onSubmit={handleProfileSubmit} className="space-y-4">
                    <Input
                      label="Họ và tên"
                      name="name"
                      value={profileData.name}
                      onChange={handleProfileChange}
                      leftIcon={<User className="w-5 h-5 text-gray-400" />}
                    />
                    <Input
                      label="Email"
                      type="email"
                      name="email"
                      value={profileData.email}
                      onChange={handleProfileChange}
                      leftIcon={<Mail className="w-5 h-5 text-gray-400" />}
                    />
                    <Input
                      label="Số điện thoại"
                      type="tel"
                      name="phone"
                      value={profileData.phone}
                      onChange={handleProfileChange}
                      leftIcon={<Phone className="w-5 h-5 text-gray-400" />}
                    />
                    <Input
                      label="Địa chỉ"
                      name="address"
                      value={profileData.address}
                      onChange={handleProfileChange}
                      leftIcon={<MapPin className="w-5 h-5 text-gray-400" />}
                    />
                    <Button type="submit" variant="primary" loading={loading}>
                      Cập nhật thông tin
                    </Button>
                  </form>
                </div>
              )}

              {/* Orders Tab */}
              {activeTab === 'orders' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Đơn hàng của tôi</h2>
                  <div className="text-center py-12">
                    <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                    <p className="text-gray-600">Bạn chưa có đơn hàng nào</p>
                  </div>
                </div>
              )}

              {/* Password Tab */}
              {activeTab === 'password' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Đổi mật khẩu</h2>
                  <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
                    <Input
                      label="Mật khẩu hiện tại"
                      type="password"
                      name="currentPassword"
                      value={passwordData.currentPassword}
                      onChange={handlePasswordChange}
                      leftIcon={<Lock className="w-5 h-5 text-gray-400" />}
                      required
                    />
                    <Input
                      label="Mật khẩu mới"
                      type="password"
                      name="newPassword"
                      value={passwordData.newPassword}
                      onChange={handlePasswordChange}
                      leftIcon={<Lock className="w-5 h-5 text-gray-400" />}
                      required
                    />
                    <Input
                      label="Xác nhận mật khẩu mới"
                      type="password"
                      name="confirmPassword"
                      value={passwordData.confirmPassword}
                      onChange={handlePasswordChange}
                      leftIcon={<Lock className="w-5 h-5 text-gray-400" />}
                      required
                    />
                    <Button type="submit" variant="primary" loading={loading}>
                      Đổi mật khẩu
                    </Button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfilePage