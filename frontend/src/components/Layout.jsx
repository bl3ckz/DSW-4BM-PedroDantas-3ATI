import { Link, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
export function Protected({ admin }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== "ADMIN") return <Navigate to="/" replace />;
  return <Layout />;
}
function Layout() {
  const { user, logout } = useAuth();
  return (<div>
    <header className="bg-forest text-white"><nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 p-4">
      <b className="mr-auto text-lg">📚 Biblioteca Digital</b>
      <Link to="/">Catálogo</Link><Link to="/meus-emprestimos">Meus empréstimos</Link>
      {user.role === "ADMIN" && <Link to="/admin">Administração</Link>}
      <button onClick={logout} className="underline">Sair ({user.name.split(" ")[0]})</button>
    </nav></header>
    <main className="mx-auto max-w-6xl p-4"><Outlet /></main></div>);
}
