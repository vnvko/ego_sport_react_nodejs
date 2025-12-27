import { Outlet, Link, useNavigate } from "react-router-dom";
import { PATHS } from "../routes/paths";
import { useAuth } from "../../features/auth/useAuth";

export default function AdminLayout() {
  const { logout } = useAuth();
  const nav = useNavigate();

  return (
    <div className="min-h-screen grid grid-cols-[240px_1fr] bg-slate-50">
      <aside className="bg-white border-r p-4">
        <div className="font-bold text-lg mb-4">Admin Panel</div>
        <nav className="space-y-2 text-sm">
          <Link className="block hover:underline" to={PATHS.ADMIN_DASHBOARD}>Dashboard</Link>
          <Link className="block hover:underline" to={PATHS.ADMIN_PRODUCTS}>Sản phẩm</Link>
          <Link className="block hover:underline" to={PATHS.ADMIN_CATEGORIES}>Danh mục</Link>
          <Link className="block hover:underline" to={PATHS.ADMIN_ORDERS}>Đơn hàng</Link>
          <Link className="block hover:underline" to={PATHS.ADMIN_USERS}>Người dùng</Link>
          <Link className="block hover:underline" to={PATHS.ADMIN_NEWS}>Tin tức</Link>
          <Link className="block hover:underline" to={PATHS.ADMIN_PROMOTIONS}>Khuyến mãi</Link>
          <Link className="block hover:underline" to={PATHS.ADMIN_SETTINGS}>Cài đặt</Link>
        </nav>

        <button
          className="mt-6 w-full px-3 py-2 border bg-white hover:bg-slate-50 text-sm"
          onClick={() => {
            logout();
            nav(PATHS.HOME);
          }}
        >
          Đăng xuất
        </button>
        <button
          className="mt-3 w-full px-3 py-2 bg-primary-600 text-white rounded text-sm"
          onClick={() => nav(PATHS.HOME)}
        >
          Xem giao diện người dùng
        </button>
      </aside>

      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
}
