import { Link, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { api, errMsg } from "../services/api.js";
import { Toast } from "../components/Feedback.jsx";

export default function BookDetails() {
  const { id } = useParams(); const [book, setBook] = useState(null); const [message, setMessage] = useState(""); const [type, setType] = useState("success"); const [loading, setLoading] = useState(true); const [busy, setBusy] = useState(false);
  const load = async () => {
    setLoading(true);
    try { const response = await api.get(`/books/${id}`); setBook(response.data.data); }
    catch (error) { setMessage(errMsg(error)); setType("error"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [id]);
  async function borrow() { const copy = book?.copies.find((item) => item.status === "AVAILABLE"); if (!copy) return; setBusy(true); try { await api.post("/loans", { bookCopyId: copy.id }); setMessage("Empréstimo realizado com sucesso."); setType("success"); await load(); } catch (e) { setMessage(errMsg(e)); setType("error"); } finally { setBusy(false); } }
  if (loading) return <p role="status" className="card">Carregando detalhes do livro...</p>;
  if (!book) return <section className="card max-w-3xl"><Link className="text-sm underline" to="/">← Voltar ao catálogo</Link><p className="mt-4 text-red-700">{message || "Livro não encontrado."}</p></section>;
  const available = book.copies.filter((c) => c.status === "AVAILABLE").length;
  return <section className="card max-w-3xl"><Link className="text-sm underline" to="/">← Voltar ao catálogo</Link><h1 className="mt-3 text-2xl font-bold text-forest">{book.title}</h1><p className="mt-1 text-lg">{book.author}</p><dl className="mt-5 grid gap-3 sm:grid-cols-2"><div><dt>Categoria</dt><dd className="font-semibold">{book.category}</dd></div><div><dt>Publicação</dt><dd className="font-semibold">{book.publicationYear || "Não informada"}</dd></div><div><dt>Editora</dt><dd className="font-semibold">{book.publisher || "Não informada"}</dd></div><div><dt>ISBN</dt><dd className="font-semibold">{book.isbn || "Não informado"}</dd></div></dl>{book.description && <p className="mt-5 whitespace-pre-line">{book.description}</p>}<p className="mt-5">{available} de {book.copies.length} exemplar(es) disponível(is).</p><button className="btn mt-3" disabled={!available || busy} onClick={borrow}>{busy ? "Registrando..." : available ? "Solicitar empréstimo" : "Indisponível"}</button><Toast message={message} type={type} onClose={() => setMessage("")} /></section>;
}
