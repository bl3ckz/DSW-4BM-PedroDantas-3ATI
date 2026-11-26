import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import { errMsg } from "../services/api.js";
export default function Auth({ mode }) {
  const reg = mode === "register";
  const { login, register } = useAuth(); const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", confirm: "" }); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault(); setErr("");
    if (reg && f.password !== f.confirm) return setErr("As senhas não coincidem.");
    setBusy(true);
    try { const u = reg ? await register(f) : await login(f.email, f.password); nav(u.role === "ADMIN" ? "/admin" : "/"); }
    catch (x) { setErr(errMsg(x)); } finally { setBusy(false); }
  }
  return <main className="min-h-screen bg-sand lg:grid lg:grid-cols-2">
    <aside className="relative isolate overflow-hidden bg-gradient-to-br from-forest to-[#10251d] px-6 py-8 text-white sm:px-10 lg:flex lg:min-h-screen lg:flex-col lg:justify-between lg:px-14 lg:py-12">
      <div className="pointer-events-none absolute -right-32 -top-32 -z-10 size-96 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute -bottom-48 -left-24 -z-10 size-96 rounded-full bg-white/5 blur-3xl" />
      <Link to="/login" className="flex w-fit items-center gap-3 font-semibold tracking-wide"><span className="grid size-11 place-items-center rounded-2xl bg-white/10 text-2xl">📚</span><span>Biblioteca Digital</span></Link>
      <div className="mx-auto max-w-xl py-12 lg:py-20">
        <p className="mb-5 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-100">Leitura que aproxima</p>
        <h2 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Um bom livro muda o jeito de ver o mundo.</h2>
        <p className="mt-5 max-w-lg text-base leading-7 text-white/75">Encontre sua próxima leitura, acompanhe seus empréstimos e descubra novas histórias no acervo da nossa biblioteca.</p>
        <div className="mt-9 grid max-w-md grid-cols-2 gap-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4"><p className="text-xl">✦</p><p className="mt-2 text-sm font-semibold">Acervo organizado</p><p className="mt-1 text-xs text-white/60">Busque por título, autor ou categoria.</p></div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4"><p className="text-xl">↗</p><p className="mt-2 text-sm font-semibold">Tudo em um só lugar</p><p className="mt-1 text-xs text-white/60">Consulte prazos e devoluções com facilidade.</p></div>
        </div>
      </div>
      <p className="hidden text-xs text-white/50 lg:block">Leia no seu ritmo. A próxima história está esperando.</p>
    </aside>
    <section className="flex items-center justify-center px-5 py-12 sm:px-10">
      <div className="w-full max-w-md">
        <div className="mb-7"><p className="text-sm font-semibold uppercase tracking-widest text-forest-light">Sua biblioteca, sempre perto</p><h1 className="mt-2 text-3xl font-bold text-forest">{reg ? "Crie sua conta" : "Boas-vindas de volta"}</h1><p className="mt-2 text-sm leading-6 text-stone-600">{reg ? "Cadastre-se para explorar o catálogo e solicitar empréstimos." : "Entre para acessar o catálogo e acompanhar seus empréstimos."}</p></div>
        <form onSubmit={submit} className="card space-y-4 p-6 sm:p-8">
          {reg && <label className="block space-y-1.5"><span className="text-sm font-semibold">Nome completo</span><input className="input" autoComplete="name" placeholder="Como podemos chamar você?" value={f.name} onChange={set("name")} required /></label>}
          <label className="block space-y-1.5"><span className="text-sm font-semibold">E-mail</span><input className="input" type="email" autoComplete="email" placeholder="voce@exemplo.com" value={f.email} onChange={set("email")} required /></label>
          <label className="block space-y-1.5"><span className="text-sm font-semibold">Senha</span><input className="input" type="password" autoComplete={reg ? "new-password" : "current-password"} placeholder={reg ? "Mínimo de 6 caracteres" : "Sua senha"} value={f.password} onChange={set("password")} required minLength={reg ? 6 : undefined} /></label>
          {reg && <label className="block space-y-1.5"><span className="text-sm font-semibold">Confirmar senha</span><input className="input" type="password" autoComplete="new-password" placeholder="Digite a senha novamente" value={f.confirm} onChange={set("confirm")} required /></label>}
          {err && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{err}</p>}
          <button className="btn w-full py-3 font-semibold" disabled={busy}>{busy ? "Aguarde..." : reg ? "Criar conta" : "Entrar na biblioteca"}</button>
          <p className="pt-1 text-center text-sm text-stone-600">{reg ? "Já tem uma conta?" : "Primeira vez por aqui?"} <Link className="font-semibold text-forest underline underline-offset-4" to={reg ? "/login" : "/register"}>{reg ? "Entrar" : "Criar conta"}</Link></p>
        </form>
        <p className="mt-6 text-center text-xs text-stone-500">Ao continuar, seus dados serão usados somente para gerenciar sua conta e seus empréstimos.</p>
      </div>
    </section>
  </main>;
}
