import { createContext, useContext, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("vigia_token"));

  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("vigia_usuario") || "null");
    } catch {
      return null;
    }
  });

  async function login(email, password) {
    const response = await api.post("/auth/login", { email, password });

    const respuesta = response.data || {};
    const data = respuesta.datos || respuesta.data || respuesta;

    const nuevoToken = data.token || data.accessToken;
    const perfil = data.usuario || data.user;

    if (!nuevoToken || !perfil) {
      throw new Error("La API no devolvió correctamente el token y el usuario.");
    }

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
