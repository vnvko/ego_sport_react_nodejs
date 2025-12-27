import { useState, useEffect } from 'react'
import { Save } from 'lucide-react'
import Button from '../../shared/components/Button'
import Input from '../../shared/components/Input'
import { adminSettingsApi } from './settings.api'

const SettingsPage = () => {
  const [settings, setSettings] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadSettings()
  }, [])

  const loadSettings = async () => {
    try {
      setLoading(true)
      const response = await adminSettingsApi.getAll()
      setSettings(response.data || {})
    } catch (error) {
      console.error('Error loading settings:', error)
      alert('Có lỗi xảy ra khi tải cài đặt')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (key, value) => {
    setSettings({
      ...settings,
      [key]: value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      await adminSettingsApi.update(settings)
      alert('Cập nhật cài đặt thành công!')
    } catch (error) {
      console.error('Error saving settings:', error)
      alert('Có lỗi xảy ra khi cập nhật cài đặt')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Cài đặt</h1>
        <p className="text-gray-600">Quản lý thông tin liên hệ và cài đặt website</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="space-y-6">
          {/* Contact Information */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Thông tin liên hệ</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Điện thoại"
                name="contact_phone"
                value={settings.contact_phone || ''}
                onChange={(e) => handleChange('contact_phone', e.target.value)}
                placeholder="0905 692 314"
              />

              <Input
                label="Hotline"
                name="contact_hotline"
                value={settings.contact_hotline || ''}
                onChange={(e) => handleChange('contact_hotline', e.target.value)}
                placeholder="1900 1234"
              />

              <Input
                label="Email hỗ trợ"
                type="email"
                name="contact_email"
                value={settings.contact_email || ''}
                onChange={(e) => handleChange('contact_email', e.target.value)}
                placeholder="support@egosport.com"
              />

              <Input
                label="Email thông tin"
                type="email"
                name="contact_email_info"
                value={settings.contact_email_info || ''}
                onChange={(e) => handleChange('contact_email_info', e.target.value)}
                placeholder="info@egosport.com"
              />

              <Input
                label="Địa chỉ dòng 1"
                name="contact_address_line1"
                value={settings.contact_address_line1 || ''}
                onChange={(e) => handleChange('contact_address_line1', e.target.value)}
                placeholder="123 Đường ABC, Phường XYZ"
              />

              <Input
                label="Địa chỉ dòng 2"
                name="contact_address_line2"
                value={settings.contact_address_line2 || ''}
                onChange={(e) => handleChange('contact_address_line2', e.target.value)}
                placeholder="Quận 1, TP. Hồ Chí Minh"
              />

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Giờ làm việc
                </label>
                <textarea
                  name="contact_working_hours"
                  value={settings.contact_working_hours || ''}
                  onChange={(e) => handleChange('contact_working_hours', e.target.value)}
                  rows="3"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
                  placeholder="Thứ 2 - Chủ nhật&#10;8:00 - 22:00"
                />
              </div>
            </div>
          </div>

          {/* Company Information */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Thông tin công ty</h2>
            
            <div className="space-y-6">
              <Input
                label="Tên công ty"
                name="company_name"
                value={settings.company_name || ''}
                onChange={(e) => handleChange('company_name', e.target.value)}
                placeholder="EGO Sport"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mô tả công ty
                </label>
                <textarea
                  name="company_description"
                  value={settings.company_description || ''}
                  onChange={(e) => handleChange('company_description', e.target.value)}
                  rows="5"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-primary-500 outline-none"
                  placeholder="Mô tả về công ty..."
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <Button type="submit" variant="primary" loading={saving}>
              <Save className="w-5 h-5 mr-2" />
              Lưu cài đặt
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default SettingsPage
