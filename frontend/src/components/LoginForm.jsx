
import { usePageTitle } from "../hooks/usePageTitle";
// export default LoginForm;
// src/components/LoginForm.jsx
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "../styles/login.css"; // estilos actualizados

function LoginForm() {

usePageTitle("Autenticacion");

  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");


const handleSubmit = async (e) => {
  e.preventDefault();
  const { success, mustChangePassword, message } = await login(username, password);

  if (success) {
    if (mustChangePassword) {
      navigate("/forcedChangePassword");
    } else {
      navigate("/dashboard");
    }
  } else {
    alert(message || "Usuario o contraseña incorrectos");
  }
};



return (

<div className="login-background">
  {/* Imagen superior y caja de login */}
  <div className="bg-top">
    <div className="login-box">
      <h2 className="login-title">Iniciar sesión</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Usuario"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="login-input"
        />
        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="login-input"
        />
        <button type="submit" className="login-button">
          Entrar
        </button>
      </form>
    </div>
  </div>

  {/* Imagen central */}
  <div className="bg-center"></div>

  {/* Imagen inferior */}
  {/* <div className="bg-bottom"></div> */}
</div>

  );
}

export default LoginForm;
