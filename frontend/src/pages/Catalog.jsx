import { useEffect, useMemo, useState } from "react";
import { api, errMsg } from "../services/api.js";
import { Link } from "react-router-dom";
import { Pagination, Toast } from "../components/Feedback.jsx";
export default function Catalog() {
  const [books, setBooks] = useState([]); const [search, setSearch] = useState(""); const [category, setCategory] = useState(""); const [msg, setMsg] = useState(""); const [msgType, setMsgType] = useState("success"); const [loading, setLoading] = useState(true); const [page, setPage] = useState(1);
  const load = () => { setLoading(true); return api.get("/books", { params: { search, category: category || undefined } }).then((r) => setBooks(r.data.data)).catch((e) => { setMsg(errMsg(e)); setMsgType("error"); }).finally(() => setLoading(false)); };
  useEffect(() => { load(); setPage(1); }, [search, category]);
  const categories = useMemo(() => [...new Set(books.map((b) => b.category))], [books]);
  const visible = books.slice((page - 1) * 8, page * 8);
  async function borrow(copyId) { try { await api.post("/loans", { bookCopyId: copyId }); setMsg("Empréstimo realizado!"); setMsgType("success"); load(); } catch (e) { setMsg(errMsg(e)); setMsgType("error"); } }
  return (<div className="space-y-4">
    <div className="flex flex-wrap gap-2"><input className="input max-w-sm" placeholder="Buscar por título ou autor" value={search} onChange={(e) => setSearch(e.target.value)} />
      <select className="input max-w-xs" value={category} onChange={(e) => setCategory(e.target.value)}><option value="">Todas as categorias</option>{categories.map((c) => <option key={c}>{c}</option>)}</select></div>
    {loading && <p role="status" className="rounded-lg bg-white p-5 text-center text-stone-600">Carregando catálogo...</p>}
    {!loading && books.length === 0 && <p className="rounded-lg bg-white p-5 text-center text-stone-600">Nenhum livro encontrado.</p>}
    {!loading && <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visible.map((book) => {
      const free = book.copies.find((copy) => copy.status === "AVAILABLE");
      return <div key={book.id} className="card">
        <h3 className="font-bold text-forest">{book.title}</h3>
        <p className="text-sm">{book.author} · {book.category}{book.publicationYear ? ` · ${book.publicationYear}` : ""}</p>
        <p className="my-2 text-sm">{book.copies.filter((copy) => copy.status === "AVAILABLE").length} de {book.copies.length} disponíveis</p>
        <div className="flex gap-2"><Link className="btn-secondary" to={`/livros/${book.id}`}>Detalhes</Link><button className="btn" disabled={!free} onClick={() => borrow(free.id)}>{free ? "Solicitar empréstimo" : "Indisponível"}</button></div>
      </div>;
    })}</div>}
    {!loading && <Pagination page={page} total={books.length} onPage={setPage} />}
    <Toast message={msg} type={msgType} onClose={() => setMsg("")} />
  </div>);
}
