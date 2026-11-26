import { Link, Route, Routes } from "react-router-dom";
import { Protected } from "./components/Layout.jsx";
import Auth from "./pages/Auth.jsx";
import Catalog from "./pages/Catalog.jsx";
import Loans from "./pages/Loans.jsx";
import Admin from "./pages/Admin.jsx";
import BookDetails from "./pages/BookDetails.jsx";
export default function App() {
  return (<Routes>
    <Route path="/login" element={<Auth mode="login" />} /><Route path="/register" element={<Auth mode="register" />} />
    <Route element={<Protected />}><Route path="/" element={<Catalog />} /><Route path="/livros/:id" element={<BookDetails />} /><Route path="/meus-emprestimos" element={<Loans />} /></Route>
    <Route element={<Protected admin />}><Route path="/admin" element={<Admin />} /></Route>
    <Route path="*" element={<main className="grid min-h-screen place-items-center p-6"><section className="card max-w-md text-center"><p className="text-sm font-bold uppercase tracking-widest text-forest-light">Erro 404</p><h1 className="mt-2 text-3xl font-bold text-forest">Página não encontrada</h1><p className="my-3 text-stone-600">O endereço pode estar incorreto ou ter sido movido.</p><Link className="btn inline-block" to="/">Voltar ao catálogo</Link></section></main>} />
  </Routes>);
}
