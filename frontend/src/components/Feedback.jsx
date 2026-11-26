import { useEffect } from "react";

export function Toast({ message, type = "success", onClose }) {
  useEffect(() => { if (message) { const timer = setTimeout(onClose, 4000); return () => clearTimeout(timer); } }, [message, onClose]);
  if (!message) return null;
  return <div role="status" className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-lg px-4 py-3 text-sm text-white shadow-lg ${type === "error" ? "bg-red-700" : "bg-forest"}`}>{message}<button aria-label="Fechar" className="ml-3 font-bold" onClick={onClose}>×</button></div>;
}

export function Pagination({ page, total, perPage = 8, onPage }) {
  const pages = Math.ceil(total / perPage);
  if (pages < 2) return null;
  return <nav className="flex items-center justify-center gap-3" aria-label="Paginação"><button className="btn" disabled={page === 1} onClick={() => onPage(page - 1)}>Anterior</button><span>Página {page} de {pages}</span><button className="btn" disabled={page === pages} onClick={() => onPage(page + 1)}>Próxima</button></nav>;
}

export function Confirm({ open, title = "Confirmar exclusão", children, onCancel, onConfirm }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-40 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title"><div className="card w-full max-w-md"><h3 id="confirm-title" className="text-lg font-bold text-forest">{title}</h3><p className="my-3">{children}</p><div className="flex justify-end gap-2"><button className="btn-secondary" onClick={onCancel}>Cancelar</button><button className="btn-danger" onClick={onConfirm}>Excluir</button></div></div></div>;
}
