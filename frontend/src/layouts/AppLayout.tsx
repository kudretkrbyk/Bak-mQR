import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Car, Home, LogOut, MessageCircle, Settings, Wrench } from "lucide-react";
import { useAppDispatch } from "../hooks/useAppDispatch";
import { logout } from "../app/authSlice";

export function AppLayout() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  return (
    <div className="shell">
      <aside className="nav">
        <strong>Bakım QR</strong>
        <NavLink to="/"><Home size={18} /> Panel</NavLink>
        <NavLink to="/new"><Wrench size={18} /> Yeni Kayıt</NavLink>
        <NavLink to="/vehicles"><Car size={18} /> Araçlar</NavLink>
        <NavLink to="/reminders"><MessageCircle size={18} /> Hatırlatmalar</NavLink>
        <NavLink to="/settings"><Settings size={18} /> Ayarlar</NavLink>
        <button onClick={() => { dispatch(logout()); navigate("/login"); }}><LogOut size={18} /> Çıkış</button>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}
