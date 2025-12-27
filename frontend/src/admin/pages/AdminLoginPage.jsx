import { useState } from "react";
import Input from "../../shared/components/Input";
import Button from "../../shared/components/Button";
import { useAuth } from "../../features/auth/useAuth";
import { useNavigate } from "react-router-dom";
import { PATHS } from "../../app/routes/paths";

export default function AdminLoginPage() {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = () => {
    login({ email, role: "admin", name: "Admin" });
    nav(PATHS.ADMIN_DASHBOARD);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-md mx-auto bg-white border p-8">
          <h1 className="text-3xl font-serif font-bold text-slate-900 mb-8 text-center">Admin Login</h1>
          <div className="space-y-4">
            <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button className="w-full py-4" onClick={submit}>Đăng nhập</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
