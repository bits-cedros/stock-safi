import React, { createContext, useContext, useState, useEffect, useRef } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

// 🔧 Límite de inactividad (en milisegundos)
// Ej: 30 minutos → 30 * 60 * 1000
const INACTIVITY_LIMIT = 30 * 60 * 1000;

  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );
  const [token, setToken] = useState(localStorage.getItem("token") || null);

  const inactivityTimer = useRef(null); // ⏱ referencia al temporizador

  // 🔐 Login
  const login = async (username, password) => {
    try {
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        const messageFromServer = data?.message || "Credenciales incorrectas";

        const message =
          messageFromServer === "Usuario no encontrado" ||
          messageFromServer === "Contraseña incorrecta"
            ? "Usuario o contraseña incorrectos"
            : messageFromServer;

        return {
          success: false,
          message,
          mustChangePassword: false,
        };
      }

      // ✅ Login exitoso
      setUser(data.user);
      setToken(data.token);

      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);

      // Reinicia temporizador de inactividad al loguearse
      resetInactivityTimer();

      return {
        success: true,
        mustChangePassword: data.mustChangePassword || false,
      };
    } catch (err) {
      console.error("Error en login:", err.message);

      return {
        success: false,
        message: "Error de red o servidor no disponible",
        mustChangePassword: false,
      };
    }
  };

  // 🔐 Logout
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    clearTimeout(inactivityTimer.current);
  };

  // ⏱ Reiniciar temporizador de inactividad
  const resetInactivityTimer = () => {
    clearTimeout(inactivityTimer.current);
    inactivityTimer.current = setTimeout(() => {
      logout(); // 🚪 cierra sesión después de 30 min sin actividad
    }, INACTIVITY_LIMIT); // 30 min
  };

  // 🎯 Detectar actividad del usuario
  useEffect(() => {
    if (token) {
      const events = ["mousemove", "keydown", "click"];
      events.forEach((event) =>
        window.addEventListener(event, resetInactivityTimer)
      );

      resetInactivityTimer(); // arranca el timer si hay sesión activa

      return () => {
        events.forEach((event) =>
          window.removeEventListener(event, resetInactivityTimer)
        );
        clearTimeout(inactivityTimer.current);
      };
    }
  }, [token]);

  // 🔄 Sincronizar logout entre pestañas
  useEffect(() => {
    const syncLogout = (event) => {
      if (event.key === "token" && event.newValue === null) {
        setUser(null);
        setToken(null);
      }
    };

    window.addEventListener("storage", syncLogout);
    return () => {
      window.removeEventListener("storage", syncLogout);
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
