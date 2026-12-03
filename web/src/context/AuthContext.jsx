import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("vigia_token"));
  const [usuario, setUsuario] = useState(() => {
    try { return JSON.parse(localStorage.getItem("vigia_usuario") || "null"); }
    catch { return null; }
  });

  async function login(email, password) {
    const response = await api.post("/auth/login", { email, password });
    const data = response.data;
    const nuevoToken = data.token || data.accessToken || data.data?.token;
    const nuevoUsuario = data.usuario || data.user || data.data?.usuario || data.data?.user;

    if (!nuevoToken) throw new Error("La API no devolvió un token. Revisa la respuesta del login.");

    const perfil = nuevoUsuario || {
      id: data.id,
      nombre: data.nombre,
      email: data.email || email,
      rol: data.rol
    };

    localStorage.setItem("vigia_token", nuevoToken);
    localStorage.setItem("vigia_usuario", JSON.stringify(perfil));
    setToken(nuevoToken);
    setUsuario(perfil);
    return perfil;
  }

  async function registro(datos) {
    return api.post("/auth/registro", datos);
  }

  function logout() {
    localStorage.removeItem("vigia_token");
    localStorage.removeItem("vigia_usuario");
    setToken(null);
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ token, usuario, login, registro, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
