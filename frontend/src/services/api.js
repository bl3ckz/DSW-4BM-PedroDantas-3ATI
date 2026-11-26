import axios from "axios";
export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:3333/api", timeout: 15000 });
api.interceptors.request.use((c) => { const t = localStorage.getItem("token"); if (t) c.headers.Authorization = `Bearer ${t}`; return c; });
api.interceptors.response.use((r) => r, (e) => {
  const isAuthRequest = e.config?.url?.includes("/auth/login") || e.config?.url?.includes("/auth/register");
  if (e.response?.status === 401 && !isAuthRequest) {
    localStorage.removeItem("token"); localStorage.removeItem("user");
    if (window.location.pathname !== "/login") window.location.href = "/login";
  }
  return Promise.reject(e);
});
export const errMsg = (e) => e.response?.data?.message || "Erro ao comunicar com o servidor.";
