/*Objetivo del componente ProtectedRoute

El propósito de este componente es:

✅ Proteger rutas en tu aplicación para que solo usuarios autenticados, y opcionalmente con ciertos roles, puedan acceder a ellas.

En otras palabras:

Si el usuario no ha iniciado sesión, se lo redirige al login.

Si el usuario no tiene el rol necesario, se le muestra un mensaje de acceso denegado.

Si todo está bien, se le permite ver el contenido (los children).*/


// src/routes/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
// import { TextAlignCenter } from "lucide-react";
/*
Recibe dos props:

children: el componente que se quiere renderizar si pasa la protección.

allowedRoles: array con los roles permitidos, por ejemplo: ["admin"].
*/

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  // console.log("ProtectedRoute: user.role =", user.role, "allowedRoles =", allowedRoles);

  if (!allowedRoles.includes(user.role)) {
    return <h1>No tienes permiso para acceder 🚫</h1>;
  }

  return children;
};
