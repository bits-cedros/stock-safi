// import { useState } from "react";
// import { useNavigate } from "react-router-dom";

// export default function ChangePassword() {
//   const [oldPassword, setOldPassword] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const token = localStorage.getItem("token");

//     const res = await fetch("http://localhost:5000/api/change-password", {
//       method: "PUT",
//       headers: {
//         "Authorization": `Bearer ${token}`,
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify({ oldPassword, newPassword })
//     });

//     const data = await res.json();

//     if (res.ok) {
//       alert("Contraseña cambiada con éxito. Inicia sesión de nuevo.");
//       localStorage.removeItem("token");
//       navigate("/login");
//     } else {
//       alert(data.error || "Error al cambiar contraseña");
//     }
//   };

//   return (
//     <div className="p-6">
//       <h2 className="text-xl font-bold mb-4">Cambiar contraseña</h2>
//       <form onSubmit={handleSubmit} className="space-y-4">
//         <input
//           type="password"
//           placeholder="Contraseña actual"
//           value={oldPassword}
//           onChange={(e) => setOldPassword(e.target.value)}
//           className="border p-2 rounded w-full"
//           required
//         />
//         <input
//           type="password"
//           placeholder="Nueva contraseña"
//           value={newPassword}
//           onChange={(e) => setNewPassword(e.target.value)}
//           className="border p-2 rounded w-full"
//           required
//         />
//         <button className="bg-blue-600 text-white px-4 py-2 rounded">
//           Cambiar
//         </button>
//       </form>
//     </div>
//   );
// }


// src/components/ChangePassword.jsx
// import { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import "../styles/login.css"; // reutiliza estilos de LoginForm

// export default function ChangePassword() {
//   const [oldPassword, setOldPassword] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const token = localStorage.getItem("token");

//     const res = await fetch("http://localhost:5000/api/change-password", {
//       method: "PUT",
//       headers: {
//         "Authorization": `Bearer ${token}`,
//         "Content-Type": "application/json"
//       },
//       body: JSON.stringify({ oldPassword, newPassword })
//     });

//     if (res.ok) {
//       alert("✅ Contraseña cambiada con éxito. Inicia sesión de nuevo.");
//       localStorage.removeItem("token");
//       navigate("/login"); // redirige a login
//     } else {
//       const data = await res.json();
//       alert(data.error || "❌ Error al cambiar contraseña");
//     }
//   };

//   return (
//     <div className="login-background">
//       <div className="bg-top">
//         <div className="login-box">
//           <h2 className="login-title">Cambiar contraseña</h2>
//           <form onSubmit={handleSubmit}>
//             <input
//               type="password"
//               placeholder="Contraseña actual"
//               value={oldPassword}
//               onChange={(e) => setOldPassword(e.target.value)}
//               className="login-input"
//               required
//             />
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
import "../styles/login.css"; // reutiliza estilos de LoginForm

export default function ChangePassword() {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      alert("❌ Las contraseñas nuevas no coinciden");
      return;
    }

    const token = localStorage.getItem("token");

    const res = await fetch("http://localhost:5000/api/change-password", {
      method: "PUT",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ oldPassword, newPassword })
    });

    if (res.ok) {
      alert("✅ Contraseña cambiada con éxito. Inicia sesión de nuevo.");
      localStorage.removeItem("token");
      navigate("/login"); // redirige a login
    } else {
      const data = await res.json();
      alert(data.error || "❌ Error al cambiar contraseña");
    }
  };

  return (
    <div className="login-background">
      <div className="bg-top">
        <div className="login-box">

         {/* Botón cerrar */}
          <button
            type="button"
            className="close-button"
            onClick={() => navigate("/dashboard")}
          >
            ✕
          </button>

          <h2 className="login-title">Cambiar contraseña</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="password"
              placeholder="Contraseña actual"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="login-input"
              required
            />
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


