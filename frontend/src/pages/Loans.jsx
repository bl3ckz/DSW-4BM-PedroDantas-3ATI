import { useEffect, useState } from "react";
import { api, errMsg } from "../services/api.js";
import { Pagination, Toast } from "../components/Feedback.jsx";
export default function Loans({ all }) {
  const [loans, setLoans] = useState([]); const [msg, setMsg] = useState(""); const [type, setType] = useState("success"); const [loading, setLoading] = useState(true); const [page, setPage] = useState(1);
  const perPage = 10;
  const load = () => api.get("/loans").then((r) => setLoans(r.data.data)).catch((e) => { setMsg(errMsg(e)); setType("error"); }).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  async function giveBack(id) { try { await api.patch(`/loans/${id}/return`); setMsg("Devolução registrada."); setType("success"); load(); } catch (e) { setMsg(errMsg(e)); setType("error"); } }
  const late = (l) => l.status === "ACTIVE" && new Date(l.dueDate) < new Date();
  const d = (x) => new Date(x).toLocaleDateString("pt-BR");
  const visible = loans.slice((page - 1) * perPage, page * perPage);
  return <div className="space-y-3">
    <h2 className="text-xl font-bold text-forest">{all ? "Todos os empréstimos" : "Meus empréstimos"}</h2>
    {loading && <p role="status" className="text-sm text-stone-600">Carregando empréstimos...</p>}
    {!loading && loans.length === 0 && <p className="rounded-lg bg-sand p-5 text-center text-stone-600">Nenhum empréstimo encontrado.</p>}
    {loans.length > 0 && <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead><tr className="text-stone-500"><th className="p-2">Usuário</th><th className="p-2">Livro / exemplar</th><th className="p-2">Empréstimo</th><th className="p-2">Prazo</th><th className="p-2">Situação</th><th className="p-2"></th></tr></thead><tbody>
      {visible.map((l) => <tr key={l.id} className="border-t border-stone-200"><td className="p-2">{l.user.name}</td><td className="p-2">{l.bookCopy.book.title} ({l.bookCopy.inventoryCode})</td><td className="p-2">{d(l.loanDate)}</td><td className="p-2">{d(l.dueDate)}</td>
        <td className="p-2">{l.status === "RETURNED" ? "Devolvido" : late(l) ? "Atrasado" : "Ativo"}</td><td className="p-2">{l.status === "ACTIVE" && <button className="btn" onClick={() => giveBack(l.id)}>Devolver</button>}</td></tr>)}
    </tbody></table></div>}
    {loans.length > 0 && <Pagination page={page} total={loans.length} perPage={perPage} onPage={setPage} />}
    <Toast message={msg} type={type} onClose={() => setMsg("")} />
  </div>;
}
