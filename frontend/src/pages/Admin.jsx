import { useCallback, useEffect, useMemo, useState } from "react";
import { api, errMsg } from "../services/api.js";
import { Confirm, Pagination, Toast } from "../components/Feedback.jsx";
import Loans from "./Loans.jsx";

const labels = { books: "Livros", copies: "Exemplares", available: "Disponíveis", loaned: "Emprestados", activeLoans: "Empréstimos ativos", overdueLoans: "Atrasados" };
const blankBook = { title: "", author: "", isbn: "", publisher: "", publicationYear: "", category: "", description: "" };
const perPage = 8;

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [books, setBooks] = useState([]);
  const [copies, setCopies] = useState([]);
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState("overview");
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState("success");
  const [busy, setBusy] = useState(false);
  const [bookForm, setBookForm] = useState(blankBook);
  const [editingBook, setEditingBook] = useState(null);
  const [showBookForm, setShowBookForm] = useState(false);
  const [copyForm, setCopyForm] = useState({ bookId: "", inventoryCode: "" });
  const [editingCopy, setEditingCopy] = useState(null);
  const [editedCopyCode, setEditedCopyCode] = useState("");
  const [loanForm, setLoanForm] = useState({ userId: "", bookCopyId: "", days: 14 });
  const [confirm, setConfirm] = useState(null);
  const [page, setPage] = useState(1);

  const announce = (message, type = "success") => { setNotice(message); setNoticeType(type); };
  const loadData = useCallback(async () => {
    try {
      const [statsResponse, booksResponse, copiesResponse, usersResponse] = await Promise.all([
        api.get("/dashboard/stats"), api.get("/books"), api.get("/copies"), api.get("/users"),
      ]);
      setStats(statsResponse.data.data);
      setBooks(booksResponse.data.data);
      setCopies(copiesResponse.data.data);
      setUsers(usersResponse.data.data);
      setCopyForm((value) => ({ ...value, bookId: value.bookId || String(booksResponse.data.data[0]?.id || "") }));
      setLoanForm((value) => ({
        ...value,
        userId: value.userId || String(usersResponse.data.data.find((user) => user.role === "USER")?.id || ""),
        bookCopyId: value.bookCopyId || String(copiesResponse.data.data.find((copy) => copy.status === "AVAILABLE")?.id || ""),
      }));
    } catch (error) { announce(errMsg(error), "error"); }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);
  const visibleBooks = useMemo(() => books.slice((page - 1) * perPage, page * perPage), [books, page]);
  const visibleCopies = useMemo(() => copies.slice((page - 1) * perPage, page * perPage), [copies, page]);
  const visibleUsers = useMemo(() => users.slice((page - 1) * perPage, page * perPage), [users, page]);
  const availableCopies = copies.filter((copy) => copy.status === "AVAILABLE");
  const regularUsers = users.filter((user) => user.role === "USER");

  function startCreateBook() { setEditingBook(null); setBookForm(blankBook); setShowBookForm(true); }
  function startEditBook(book) {
    setEditingBook(book.id);
    setBookForm(Object.fromEntries(Object.keys(blankBook).map((key) => [key, book[key] ?? ""])));
    setShowBookForm(true);
  }
  async function saveBook(event) {
    event.preventDefault(); setBusy(true);
    const payload = { ...bookForm, publicationYear: bookForm.publicationYear ? Number(bookForm.publicationYear) : null };
    try {
      if (editingBook) await api.put(`/books/${editingBook}`, payload);
      else await api.post("/books", payload);
      announce(editingBook ? "Livro atualizado." : "Livro cadastrado.");
      setShowBookForm(false); setBookForm(blankBook); setEditingBook(null); await loadData();
    } catch (error) { announce(errMsg(error), "error"); }
    finally { setBusy(false); }
  }
  async function addCopy(event) {
    event.preventDefault(); setBusy(true);
    try {
      await api.post(`/books/${copyForm.bookId}/copies`, { inventoryCode: copyForm.inventoryCode });
      announce("Exemplar cadastrado."); setCopyForm((value) => ({ ...value, inventoryCode: "" })); await loadData();
    } catch (error) { announce(errMsg(error), "error"); }
    finally { setBusy(false); }
  }
  async function saveCopy(copyId) {
    setBusy(true);
    try { await api.put(`/copies/${copyId}`, { inventoryCode: editedCopyCode }); announce("Código do exemplar atualizado."); setEditingCopy(null); await loadData(); }
    catch (error) { announce(errMsg(error), "error"); }
    finally { setBusy(false); }
  }
  async function saveUser(user) {
    setBusy(true);
    try { await api.put(`/users/${user.id}`, { name: user.name, role: user.role }); announce("Usuário atualizado."); await loadData(); }
    catch (error) { announce(errMsg(error), "error"); }
    finally { setBusy(false); }
  }
  async function registerLoan(event) {
    event.preventDefault(); setBusy(true);
    try {
      await api.post("/loans", { userId: Number(loanForm.userId), bookCopyId: Number(loanForm.bookCopyId), days: Number(loanForm.days) });
      announce("Empréstimo registrado para o usuário."); await loadData();
    } catch (error) { announce(errMsg(error), "error"); }
    finally { setBusy(false); }
  }
  async function removeConfirmed() {
    if (!confirm) return;
    setBusy(true);
    try {
      if (confirm.kind === "book") await api.delete(`/books/${confirm.record.id}`);
      if (confirm.kind === "copy") await api.delete(`/copies/${confirm.record.id}`);
      if (confirm.kind === "user") await api.delete(`/users/${confirm.record.id}`);
      announce("Registro excluído."); setConfirm(null); await loadData();
    } catch (error) { announce(errMsg(error), "error"); setConfirm(null); }
    finally { setBusy(false); }
  }

  const tabs = [["overview", "Resumo"], ["books", "Livros"], ["copies", "Exemplares"], ["users", "Usuários"], ["loans", "Empréstimos"]];
  return <div className="space-y-6">
    <div><p className="text-sm font-semibold uppercase tracking-widest text-forest-light">Biblioteca Digital</p><h1 className="text-3xl font-bold text-forest">Painel administrativo</h1><p className="mt-1 text-stone-600">Gerencie o acervo, os exemplares, os usuários e os empréstimos.</p></div>
    <nav className="flex gap-2 overflow-x-auto border-b border-stone-300 pb-2" aria-label="Seções administrativas">
      {tabs.map(([key, title]) => <button key={key} className={`shrink-0 rounded-lg px-4 py-2 text-sm font-semibold ${tab === key ? "bg-forest text-white" : "text-stone-700 hover:bg-white"}`} onClick={() => { setTab(key); setPage(1); }}>{title}</button>)}
    </nav>

    {tab === "overview" && <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">{stats && Object.keys(labels).map((key) => <div key={key} className="card"><p className="text-3xl font-bold text-forest">{stats[key]}</p><p className="text-sm text-stone-600">{labels[key]}</p></div>)}</div>
      <section className="card"><h2 className="text-lg font-bold text-forest">Acesso rápido</h2><div className="mt-4 flex flex-wrap gap-2"><button className="btn" onClick={startCreateBook}>Cadastrar livro</button><button className="btn-secondary" onClick={() => setTab("copies")}>Adicionar exemplar</button><button className="btn-secondary" onClick={() => setTab("loans")}>Registrar empréstimo</button></div></section>
    </>}

    {tab === "books" && <section className="card space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold text-forest">Acervo</h2><p className="text-sm text-stone-600">Cadastre e atualize os livros disponíveis no catálogo.</p></div><button className="btn" onClick={startCreateBook}>Novo livro</button></div>
      {showBookForm && <form className="grid gap-3 rounded-xl bg-sand p-4 md:grid-cols-2" onSubmit={saveBook}>
        <h3 className="md:col-span-2 text-lg font-semibold">{editingBook ? "Editar livro" : "Cadastrar livro"}</h3>
        <input className="input" placeholder="Título *" value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} required />
        <input className="input" placeholder="Autor *" value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} required />
        <input className="input" placeholder="Categoria *" value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })} required />
        <input className="input" placeholder="ISBN" value={bookForm.isbn} onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })} />
        <input className="input" placeholder="Editora" value={bookForm.publisher} onChange={(e) => setBookForm({ ...bookForm, publisher: e.target.value })} />
        <input className="input" type="number" min="1" max={new Date().getFullYear()} placeholder="Ano de publicação" value={bookForm.publicationYear} onChange={(e) => setBookForm({ ...bookForm, publicationYear: e.target.value })} />
        <textarea className="input min-h-24 md:col-span-2" placeholder="Descrição" value={bookForm.description} onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })} />
        <div className="flex gap-2 md:col-span-2"><button className="btn" disabled={busy}>{busy ? "Salvando..." : "Salvar"}</button><button type="button" className="btn-secondary" onClick={() => setShowBookForm(false)}>Cancelar</button></div>
      </form>}
      {books.length === 0 ? <p className="py-8 text-center text-stone-600">Nenhum livro cadastrado. Crie o primeiro para iniciar o catálogo.</p> : <>
        <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead><tr className="border-b text-stone-500"><th className="p-3">Livro</th><th className="p-3">Categoria</th><th className="p-3">Exemplares</th><th className="p-3">Ações</th></tr></thead><tbody>
          {visibleBooks.map((book) => <tr key={book.id} className="border-b border-stone-100"><td className="p-3"><strong>{book.title}</strong><br /><span className="text-stone-500">{book.author}</span></td><td className="p-3">{book.category}</td><td className="p-3">{book.copies.length} total · {book.copies.filter((copy) => copy.status === "AVAILABLE").length} livres</td><td className="p-3"><div className="flex gap-2"><button className="btn-secondary" onClick={() => startEditBook(book)}>Editar</button><button className="btn-danger" onClick={() => setConfirm({ kind: "book", record: book })}>Excluir</button></div></td></tr>)}
        </tbody></table></div><Pagination page={page} total={books.length} onPage={setPage} /></>}
    </section>}

    {tab === "copies" && <section className="card space-y-4">
      <div><h2 className="text-xl font-bold text-forest">Exemplares</h2><p className="text-sm text-stone-600">Cada exemplar possui um código único e pode ter apenas um empréstimo ativo.</p></div>
      {books.length > 0 && <form className="grid gap-3 rounded-xl bg-sand p-4 sm:grid-cols-[1fr_1fr_auto]" onSubmit={addCopy}>
        <select className="input" value={copyForm.bookId} onChange={(e) => setCopyForm({ ...copyForm, bookId: e.target.value })} required><option value="">Selecione um livro</option>{books.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}</select>
        <input className="input" placeholder="Código de inventário" value={copyForm.inventoryCode} onChange={(e) => setCopyForm({ ...copyForm, inventoryCode: e.target.value })} required />
        <button className="btn" disabled={busy}>Adicionar exemplar</button>
      </form>}
      {copies.length === 0 ? <p className="py-8 text-center text-stone-600">Nenhum exemplar cadastrado.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[540px] text-left text-sm"><thead><tr className="border-b text-stone-500"><th className="p-3">Código</th><th className="p-3">Livro</th><th className="p-3">Disponibilidade</th><th className="p-3">Ação</th></tr></thead><tbody>
        {visibleCopies.map((copy) => <tr key={copy.id} className="border-b border-stone-100"><td className="p-3 font-semibold">{editingCopy === copy.id ? <input className="input max-w-56" value={editedCopyCode} onChange={(event) => setEditedCopyCode(event.target.value)} aria-label="Novo código do exemplar" /> : copy.inventoryCode}</td><td className="p-3">{copy.book.title}</td><td className="p-3">{copy.status === "AVAILABLE" ? "Disponível" : "Emprestado"}</td><td className="p-3"><div className="flex gap-2">{editingCopy === copy.id ? <><button className="btn" disabled={busy || !editedCopyCode.trim()} onClick={() => saveCopy(copy.id)}>Salvar</button><button className="btn-secondary" onClick={() => setEditingCopy(null)}>Cancelar</button></> : <><button className="btn-secondary" onClick={() => { setEditingCopy(copy.id); setEditedCopyCode(copy.inventoryCode); }}>Editar</button><button className="btn-danger" disabled={copy.status !== "AVAILABLE"} onClick={() => setConfirm({ kind: "copy", record: copy })}>Excluir</button></>}</div></td></tr>)}
        </tbody></table></div>}
        {copies.length > 0 && <Pagination page={page} total={copies.length} perPage={perPage} onPage={setPage} />}
    </section>}

    {tab === "users" && <section className="card space-y-4"><div><h2 className="text-xl font-bold text-forest">Usuários</h2><p className="text-sm text-stone-600">A senha não é exibida. A exclusão é bloqueada quando há histórico de empréstimos.</p></div>
      {users.length === 0 ? <p className="py-8 text-center text-stone-600">Nenhum usuário cadastrado.</p> : <><div className="space-y-3">{visibleUsers.map((user) => <UserRow key={user.id} user={user} busy={busy} onSave={saveUser} onDelete={() => setConfirm({ kind: "user", record: user })} />)}</div><Pagination page={page} total={users.length} perPage={perPage} onPage={setPage} /></>}
    </section>}

    {tab === "loans" && <div className="space-y-6">
      <section className="card space-y-4"><div><h2 className="text-xl font-bold text-forest">Registrar empréstimo</h2><p className="text-sm text-stone-600">O sistema impede automaticamente empréstimo de exemplar indisponível.</p></div>
        {regularUsers.length && availableCopies.length ? <form className="grid gap-3 md:grid-cols-4" onSubmit={registerLoan}>
          <select className="input" value={loanForm.userId} onChange={(e) => setLoanForm({ ...loanForm, userId: e.target.value })} required>{regularUsers.map((user) => <option key={user.id} value={user.id}>{user.name} — {user.email}</option>)}</select>
          <select className="input md:col-span-2" value={loanForm.bookCopyId} onChange={(e) => setLoanForm({ ...loanForm, bookCopyId: e.target.value })} required>{availableCopies.map((copy) => <option key={copy.id} value={copy.id}>{copy.book.title} — {copy.inventoryCode}</option>)}</select>
          <input className="input" type="number" min="1" max="60" value={loanForm.days} onChange={(e) => setLoanForm({ ...loanForm, days: e.target.value })} aria-label="Dias de empréstimo" required />
          <button className="btn md:col-span-4" disabled={busy}>Registrar para usuário</button>
        </form> : <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Para registrar um empréstimo, cadastre ao menos um usuário comum e um exemplar disponível.</p>}
      </section><div className="card"><Loans all /></div>
    </div>}

    <Confirm open={Boolean(confirm)} title="Confirmar exclusão" onCancel={() => setConfirm(null)} onConfirm={removeConfirmed}>{confirm ? `Deseja excluir ${confirm.kind === "book" ? `o livro “${confirm.record.title}”` : confirm.kind === "copy" ? `o exemplar ${confirm.record.inventoryCode}` : `o usuário ${confirm.record.name}`}? Esta ação não pode ser desfeita.` : ""}</Confirm>
    <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />
  </div>;
}

function UserRow({ user, busy, onSave, onDelete }) {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  useEffect(() => { setName(user.name); setRole(user.role); }, [user.name, user.role]);
  return <div className="grid gap-3 rounded-xl border border-stone-200 p-3 md:grid-cols-[1.4fr_1fr_auto_auto] md:items-center">
    <div className="min-w-0"><p className="truncate font-semibold">{user.email}</p><p className="text-xs text-stone-500">Usuário #{user.id}</p></div>
    <input className="input" aria-label={`Nome de ${user.email}`} value={name} onChange={(e) => setName(e.target.value)} />
    <select className="input" aria-label={`Perfil de ${user.email}`} value={role} onChange={(e) => setRole(e.target.value)}><option value="USER">Usuário</option><option value="ADMIN">Administrador</option></select>
    <div className="flex gap-2"><button className="btn" disabled={busy || !name.trim()} onClick={() => onSave({ ...user, name, role })}>Salvar</button><button className="btn-danger" disabled={busy} onClick={onDelete}>Excluir</button></div>
  </div>;
}
