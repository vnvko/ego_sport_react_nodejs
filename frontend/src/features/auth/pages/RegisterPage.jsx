import { useState } from "react";
import Input from "../../../shared/components/Input";
import Button from "../../../shared/components/Button";
import { useAuth } from "../useAuth";
import { useNavigate, Link } from "react-router-dom";
import { User, Mail, Lock, ArrowRight, CheckCircle } from "lucide-react";
import authApi from "../api";

export default function RegisterPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name || !email || !password) {
      setError("Vui lòng điền đủ thông tin");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự");
      return;
    }
    setError("");
    setLoading(true);
    
    try {
      const response = await authApi.register({ name, email, password });
      if (response.success && response.data) {
        login(response.data.user, response.data.token);
        nav("/");
      } else {
        setError("Đăng ký thất bại");
      }
    } catch (error) {
      setError(error.response?.data?.message || error.message || "Đăng ký thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-8 py-10">
            <h1 className="text-4xl font-serif font-bold text-white mb-2">Đăng ký</h1>
            <p className="text-emerald-100 font-light">Tạo tài khoản SKYLINE của bạn</p>
          </div>

          {/* Form */}
          <div className="px-8 py-10 space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm font-medium">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <User size={16} className="text-emerald-600" />
                Họ tên
              </label>
              <Input 
                placeholder="nhập tên của bạn" 
                value={name} 
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Mail size={16} className="text-emerald-600" />
                Email
              </label>
              <Input 
                placeholder="nhập email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                type="email"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                <Lock size={16} className="text-emerald-600" />
                Mật khẩu
              </label>
              <Input 
                placeholder="nhập mật khẩu (tối thiểu 6 ký tự)" 
                type="password" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* Password Requirements */}
            <div className="bg-slate-50 p-4 rounded-xl space-y-2 text-xs text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle size={14} className={password.length >= 6 ? "text-emerald-500" : "text-slate-300"} />
                <span className={password.length >= 6 ? "text-emerald-600 font-medium" : ""}>Mật khẩu dài ít nhất 6 ký tự</span>
              </div>
            </div>

            <Button 
              className="w-full py-4 flex items-center justify-center gap-2" 
              onClick={submit}
              size="lg"
              loading={loading}
            >
              Tạo tài khoản <ArrowRight size={18} />
            </Button>

            <div className="pt-4 border-t border-slate-200">
              <p className="text-center text-slate-600 text-sm">
                Đã có tài khoản?{' '}
                <Link to="/login" className="text-emerald-600 font-semibold hover:text-emerald-700 transition-colors">
                  Đăng nhập ngay
                </Link>
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-slate-50 px-8 py-4 text-center text-xs text-slate-500">
            Bằng cách đăng ký, bạn đồng ý với các điều khoản của chúng tôi
          </div>
        </div>
      </div>
    </div>
  );
}
