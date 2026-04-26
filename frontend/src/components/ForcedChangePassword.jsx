// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import "../styles/login.css";

// export default function ForcedChangePassword() {
//   const [newPassword, setNewPassword] = useState("");
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const token = localStorage.getItem("token");

//     const res = await fetch("http://localhost:5000/api/forced-change-password", {
//       method: "PUT",
//       headers: {
//         "Authorization": `Bearer ${token}`,
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify({ newPassword })
//     });

//     if (res.ok) {
//       alert("✅ Contraseña actualizada, inicia sesión con tu nueva contraseña.");
//       localStorage.removeItem("token");
//       navigate("/login");
//     } else {
//       const data = await res.json();
//       alert(data.error || "❌ Error al cambiar contraseña");
//     }
//   };

//   return (
//     <div className="login-background">
//       <div className="bg-top">
//         <div className="login-box">
//           <h2 className="login-title">Debes cambiar tu contraseña</h2>
//           <form onSubmit={handleSubmit}>
//             <input
//               type="password"
//               placeholder="Nueva contraseña"
//               value={newPassword}
//               onChange={(e) => setNewPassword(e.target.value)}
//               className="login-input"
//               required
//             />
//             <button type="submit" className="login-button">
//               Cambiar contraseña
//             </button>
//           </form>
//         </div>
//       </div>
//       <div className="bg-center"></div>
//     </div>
//   );
// }


import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/login.css";

export default function ForcedChangePassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      alert("❌ Las contraseñas no coinciden");
      return;
    }

    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:5000/api/forced-change-password", {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ newPassword })
    });

    if (res.ok) {
      alert("✅ Contraseña actualizada, inicia sesión con tu nueva contraseña.");
      localStorage.removeItem("token");
      navigate("/login");
    } else {
      const data = await res.json();
      alert(data.error || "❌ Error al cambiar contraseña");
    }
  };

  return (
    <div className="login-background">
      <div className="bg-top">
        <div className="login-box">
          <h2 className="login-title">Debes cambiar tu contraseña</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="password"
              placeholder="Nueva contraseña"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="login-input"
              required
            />
            <input
              type="password"
              placeholder="Repite la nueva contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="login-input"
              required
            />
            <button type="submit" className="login-button">
              Cambiar contraseña
            </button>
          </form>
        </div>
      </div>
      <div className="bg-center"></div>
    </div>
  );
}

