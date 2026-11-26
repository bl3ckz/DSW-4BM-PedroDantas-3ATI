import { createContext, useContext, useState } from "react";
import { api } from "../services/api.js";
const Ctx = createContext();
export const useAuth = () => useContext(Ctx);
function storedUser() {
  try { return JSON.parse(localStorage.getItem("user") || "null"); }
  catch { localStorage.removeItem("user"); localStorage.removeItem("token"); return null; }
}
export function AuthProvider({ children }) {
  const [user, setUser] = useState(storedUser);
  const save = ({ user, token }) => { localStorage.setItem("token", token); localStorage.setItem("user", JSON.stringify(user)); setUser(user); return user; };
  const login = async (email, password) => save((await api.post("/auth/login", { email, password })).data.data);
  const register = async (b) => save((await api.post("/auth/register", b)).data.data);
  const logout = () => { localStorage.removeItem("token"); localStorage.removeItem("user"); setUser(null); };
  return <Ctx.Provider value={{ user, login, register, logout }}>{children}</Ctx.Provider>;
}
