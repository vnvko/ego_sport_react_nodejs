import { Routes, Route } from 'react-router-dom'
import { PrivateRoute, AdminRoute, GuestRoute } from './guards'
import { PATHS } from './paths'

// Layouts
import UserLayout from '../layouts/UserLayout'
import AdminLayout from '../layouts/AdminLayout'

// User Pages
import HomePage from '../../features/products/pages/HomePage'
import ShopPage from '../../features/products/pages/ShopPage'
import ProductDetailPage from '../../features/products/pages/ProductDetailPage'
import CartPage from '../../features/cart/pages/CartPage'
import CheckoutPage from '../../features/cart/pages/CheckoutPage'
import LoginPage from '../../features/auth/pages/LoginPage'
import RegisterPage from '../../features/auth/pages/RegisterPage'
import ProfilePage from '../../features/user/pages/ProfilePage'
import OrdersPage from '../../features/user/pages/OrdersPage'
import OrderDetailPage from '../../features/user/pages/OrderDetailPage'
import WishlistPage from '../../features/wishlist/pages/WishlistPage'
import NewsPage from '../../features/content/pages/NewsPage'
import ContactPage from '../../features/content/pages/ContactPage'
import PromotionPage from '../../features/content/pages/PromotionPage'

// Admin Pages
import DashboardPage from '../../admin/pages/DashboardPage'
import ProductsPage from '../../admin/pages/ProductsPage'
import ProductFormPage from '../../admin/pages/ProductFormPage'
import CategoriesPage from '../../admin/pages/CategoriesPage'
import AdminOrdersPage from '../../admin/pages/OrdersPage'
import AdminOrderDetailPage from '../../admin/pages/OrderDetailPage'
import UsersPage from '../../admin/pages/UsersPage'
import AdminNewsPage from '../../admin/pages/NewsPage'
import NewsFormPage from '../../admin/pages/NewsFormPage'
import PromotionsPage from '../../admin/pages/PromotionsPage'
import PromotionFormPage from '../../admin/pages/PromotionFormPage'
import SettingsPage from '../../admin/pages/SettingsPage'

const AppRouter = () => {
  return (
    <Routes>
      {/* User Routes */}
      <Route element={<UserLayout />}>
        <Route path={PATHS.HOME} element={<HomePage />} />
        <Route path={PATHS.SHOP} element={<ShopPage />} />
        <Route path={PATHS.PRODUCT_DETAIL} element={<ProductDetailPage />} />
        <Route path={PATHS.CART} element={<CartPage />} />
        <Route path={PATHS.CHECKOUT} element={<CheckoutPage />} />
        <Route path={PATHS.NEWS} element={<NewsPage />} />
        <Route path={PATHS.CONTACT} element={<ContactPage />} />
        <Route path={PATHS.PROMOTION} element={<PromotionPage />} />
        
        <Route path={PATHS.PROFILE} element={
          <PrivateRoute>
            <ProfilePage />
          </PrivateRoute>
        } />
        <Route path={PATHS.ORDERS} element={
          <PrivateRoute>
            <OrdersPage />
          </PrivateRoute>
        } />
        <Route path="/orders/:id" element={
          <PrivateRoute>
            <OrderDetailPage />
          </PrivateRoute>
        } />
        <Route path="/wishlist" element={
          <PrivateRoute>
            <WishlistPage />
          </PrivateRoute>
        } />
      </Route>

      {/* Auth Routes */}
      <Route path={PATHS.LOGIN} element={
        <GuestRoute>
          <LoginPage />
        </GuestRoute>
      } />
      <Route path={PATHS.REGISTER} element={
        <GuestRoute>
          <RegisterPage />
        </GuestRoute>
      } />

      {/* Admin Routes */}
      <Route path={PATHS.ADMIN} element={
        <AdminRoute>
          <AdminLayout />
        </AdminRoute>
      }>
        <Route index element={<DashboardPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="products" element={<ProductsPage />} />
        <Route path="products/create" element={<ProductFormPage />} />
        <Route path="products/:id/edit" element={<ProductFormPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="orders/:id" element={<AdminOrderDetailPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="news" element={<AdminNewsPage />} />
        <Route path="news/create" element={<NewsFormPage />} />
        <Route path="news/:id/edit" element={<NewsFormPage />} />
        <Route path="promotions" element={<PromotionsPage />} />
        <Route path="promotions/create" element={<PromotionFormPage />} />
        <Route path="promotions/:id/edit" element={<PromotionFormPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  )
}

export default AppRouter